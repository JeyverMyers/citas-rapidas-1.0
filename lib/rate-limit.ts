import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Fracción de llamadas que además purgan filas vencidas (evita un DELETE por request).
const CLEANUP_PROBABILITY = 0.01;
// El id viene de headers o input del cliente: se acota para no guardar claves gigantes.
const MAX_ID_LENGTH = 200;

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: Date;
}

/**
 * Rate limit de ventana fija sobre la tabla RateLimit (D-45).
 * Una sola sentencia atómica crea la fila, la incrementa o reinicia la ventana vencida,
 * así dos requests simultáneos no pueden leer el mismo contador.
 * Fail-open: si la DB falla se deja pasar y se loguea (no suma un punto de falla al login/reserva).
 */
export async function checkRateLimit(
  scope: string,
  id: string,
  limit: number,
  windowMs: number,
): Promise<RateLimitResult> {
  const now = new Date();
  const windowEnd = new Date(now.getTime() + windowMs);
  const key = `${scope}:${id.slice(0, MAX_ID_LENGTH)}`;

  try {
    const rows = await prisma.$queryRaw<{ count: number; resetAt: Date }[]>`
      INSERT INTO "RateLimit" ("key", "count", "resetAt")
      VALUES (${key}, 1, ${windowEnd}::timestamp)
      ON CONFLICT ("key") DO UPDATE SET
        "count" = CASE WHEN "RateLimit"."resetAt" <= ${now}::timestamp THEN 1 ELSE "RateLimit"."count" + 1 END,
        "resetAt" = CASE WHEN "RateLimit"."resetAt" <= ${now}::timestamp THEN ${windowEnd}::timestamp ELSE "RateLimit"."resetAt" END
      RETURNING "count", "resetAt"`;

    if (Math.random() < CLEANUP_PROBABILITY) {
      await prisma.rateLimit.deleteMany({ where: { resetAt: { lt: now } } });
    }

    const row = rows[0];
    return {
      allowed: row.count <= limit,
      remaining: Math.max(0, limit - row.count),
      resetAt: row.resetAt,
    };
  } catch (error) {
    console.error("[rate-limit] falló el contador; se deja pasar el request", error);
    return { allowed: true, remaining: limit, resetAt: windowEnd };
  }
}

/**
 * IP del cliente desde x-forwarded-for (primer valor). Solo es confiable detrás del proxy
 * de la plataforma, que sobrescribe el header; en local todos comparten "unknown".
 */
export function getClientIp(forwardedFor: string | null | undefined): string {
  return forwardedFor?.split(",")[0]?.trim() || "unknown";
}

export function rateLimitResponse(result: RateLimitResult): NextResponse {
  const retryAfterSec = Math.max(1, Math.ceil((result.resetAt.getTime() - Date.now()) / 1000));
  return NextResponse.json(
    { error: "Demasiadas solicitudes. Intenta de nuevo en unos minutos." },
    { status: 429, headers: { "Retry-After": String(retryAfterSec) } },
  );
}

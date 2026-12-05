import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import { authOptions, ESTADOS_SUSCRIPCION_BLOQUEADOS } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getAccesoSuscripcion } from "@/lib/suscripciones";

// El middleware borra la cookie de sesión al ver este parámetro (evita el loop /login <-> /dashboard).
export const SESION_EXPIRADA_URL = "/login?sesion=expirada";

export class TenantError extends Error {
  constructor(
    message: string,
    public status = 400,
  ) {
    super(message);
  }
}

/**
 * D-132: true si la sesión se inició antes del último cambio o reseteo de contraseña (ya no vale).
 * Una sesión sin `authAt` (anterior a D-132) solo cae si la contraseña cambió alguna vez.
 */
export function sesionAnteriorAlCambio(authAt: number | undefined, passwordChangedAt: Date | null): boolean {
  return passwordChangedAt !== null && (authAt ?? 0) < passwordChangedAt.getTime();
}

export function requireNegocioId(searchParams: URLSearchParams, body?: { negocioId?: string }) {
  const negocioId = body?.negocioId || searchParams.get("negocioId");
  if (!negocioId) {
    throw new TenantError("negocioId es obligatorio para aislamiento multi-tenant", 400);
  }
  return negocioId;
}

// D-44: el JWT solo identifica al usuario. Estado, rol y tenant se releen de la DB
// en cada request, así una cuenta o negocio desactivado deja de operar de inmediato.
export async function requireSession() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    throw new TenantError("No autenticado", 401);
  }
  const user = await prisma.usuario.findUnique({
    where: { id: session.user.id },
    select: {
      activo: true,
      rol: true,
      negocioId: true,
      passwordChangedAt: true,
      negocio: { select: { activo: true, slug: true, estadoSuscripcion: true, fechaVencimiento: true } },
    },
  });
  if (!user || !user.activo) {
    throw new TenantError("No autenticado", 401);
  }
  if (sesionAnteriorAlCambio(session.user.authAt, user.passwordChangedAt)) {
    throw new TenantError("No autenticado", 401);
  }
  if (user.negocio && !user.negocio.activo) {
    throw new TenantError("Negocio inactivo", 403);
  }
  if (user.negocio && ESTADOS_SUSCRIPCION_BLOQUEADOS.includes(user.negocio.estadoSuscripcion)) {
    throw new TenantError("Negocio suspendido", 403);
  }
  return {
    ...session.user,
    rol: user.rol,
    negocioId: user.negocioId,
    negocioSlug: user.negocio?.slug ?? null,
    // Fase 7.4: nivel de acceso según la suscripción (el super_admin no tiene negocio).
    acceso: user.negocio ? getAccesoSuscripcion(user.negocio).acceso : ("total" as const),
  };
}

/** Igual que requireSession(), pero devuelve null en vez de lanzar (para páginas que redirigen). */
export async function getSessionOrNull() {
  try {
    return await requireSession();
  } catch (error) {
    if (error instanceof TenantError) return null;
    throw error;
  }
}

export async function requireTenantAccess(negocioId: string) {
  const user = await requireSession();
  if (user.rol === "super_admin") return user;
  if (!user.negocioId || user.negocioId !== negocioId) {
    throw new TenantError("Acceso denegado a este negocio", 403);
  }
  // Fase 7.4: vencida y sin días de gracia → solo puede pagar (el checkout usa requireSession).
  if (user.acceso === "solo_pago") {
    throw new TenantError("Suscripción vencida", 402);
  }
  return user;
}

export function tenantErrorResponse(error: unknown) {
  if (error instanceof TenantError) {
    return NextResponse.json({ error: error.message }, { status: error.status });
  }
  console.error(error);
  return NextResponse.json({ error: "Error interno" }, { status: 500 });
}

export function getSearchParams(req: NextRequest) {
  return req.nextUrl.searchParams;
}

// Fase 3.2: holds persistentes en DB (el Map in-memory se perdia por worker/hot reload).
import type { Hold } from "@prisma/client";
import { prisma } from "@/lib/prisma";

const DEFAULT_TTL_MS = 5 * 60 * 1000; // 5 min

function fechaToDate(fecha: string): Date {
  // "YYYY-MM-DD" -> UTC midnight, consistente con Cita.fecha (@db.Date)
  return new Date(`${fecha}T00:00:00.000Z`);
}

/** Borra holds vencidos (limpieza oportunista; sin cron para MVP). */
export async function purgeExpiredHolds(): Promise<number> {
  const res = await prisma.hold.deleteMany({ where: { expiresAt: { lt: new Date() } } });
  return res.count;
}

export async function createHold(params: {
  profesionalId: string;
  fecha: string;
  startMin: number;
  endMin: number;
  ttlMs?: number;
}): Promise<Hold> {
  await purgeExpiredHolds();
  const fechaDate = fechaToDate(params.fecha);
  // DEUDA: upsert pisa hold de otro usuario (mismo profesional+fecha+startMin).
  // No es regresion vs Map (misma semantica). Mejorable con `creadoPor`
  // + lock optimista en Fase 3.3+.
  return prisma.hold.upsert({
    where: {
      profesionalId_fecha_startMin: {
        profesionalId: params.profesionalId,
        fecha: fechaDate,
        startMin: params.startMin,
      },
    },
    update: { expiresAt: new Date(Date.now() + (params.ttlMs ?? DEFAULT_TTL_MS)) },
    create: {
      profesionalId: params.profesionalId,
      fecha: fechaDate,
      startMin: params.startMin,
      endMin: params.endMin,
      expiresAt: new Date(Date.now() + (params.ttlMs ?? DEFAULT_TTL_MS)),
    },
  });
}

export async function releaseHold(profesionalId: string, fecha: string, startMin: number): Promise<number> {
  const res = await prisma.hold.deleteMany({
    where: { profesionalId, fecha: fechaToDate(fecha), startMin },
  });
  return res.count;
}

/** Holds activos de un profesional en una fecha. Usar UNA vez y chequear en memoria (no en loops). */
export async function getActiveHolds(profesionalId: string, fecha: string): Promise<Hold[]> {
  await purgeExpiredHolds();
  return prisma.hold.findMany({ where: { profesionalId, fecha: fechaToDate(fecha) } });
}

/** API publica puntual (NO usar dentro de loops: hace query). */
export async function hasHoldConflict(
  profesionalId: string,
  fecha: string,
  startMin: number,
  endMin: number
): Promise<boolean> {
  const holds = await getActiveHolds(profesionalId, fecha);
  return holds.some((h) => startMin < h.endMin && endMin > h.startMin);
}

/** Debug/admin: todos los holds activos de la DB. */
export async function listActiveHolds(): Promise<Hold[]> {
  await purgeExpiredHolds();
  return prisma.hold.findMany();
}

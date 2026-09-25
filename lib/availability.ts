import { EstadoCita } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { createHold, getActiveHolds } from "@/lib/holds";
import { formatTimeLabel, minutesToTimeDate, toMinutes } from "@/lib/utils";

const OPEN_MIN = 9 * 60; // (Fase 3.1) ahora es FALLBACK, no horario fijo
const CLOSE_MIN = 19 * 60;
// Fase 3.3a: paso del grid de slots (min). Fijo por ahora;
// configurable por barbería en Fase 6+ si se necesita.
const STEP_MIN = 15;
const BLOCKING: EstadoCita[] = [
  EstadoCita.pendiente,
  EstadoCita.confirmada,
  EstadoCita.en_silla,
];

function overlaps(aStart: number, aEnd: number, bStart: number, bEnd: number) {
  return aStart < bEnd && aEnd > bStart;
}

export async function getBusyIntervals(barberoId: string, fechaIso: string) {
  const fecha = new Date(`${fechaIso}T00:00:00.000Z`);
  const citas = await prisma.cita.findMany({
    where: {
      barberoId,
      fecha,
      estado: { in: BLOCKING },
    },
    select: { horaInicio: true, horaFin: true },
  });

  return citas.map((cita) => ({
    start: toMinutes(cita.horaInicio),
    end: toMinutes(cita.horaFin),
  }));
}

// Horario efectivo de un barbero para un dia de semana (0=domingo..6=sabado):
//   1) override del barbero: Horario(barberiaId, barberoId=X, diaSemana, activo)
//   2) default barberia:     Horario(barberiaId, barberoId=null, diaSemana, activo)
//   3) fallback constante 09:00-19:00 (comportamiento pre-Fase 3.1)
// NOTA: findFirst (NO findUnique) + orderBy id asc. La DB no enforza unicidad
// cuando barberoId=null (NULL != NULL en MySQL); la app enforza via upsert.
// El orderBy es solo tie-breaker determinista (Horario no tiene createdAt - deuda).
// 3.7b.1: una fila con activo=false significa "cerrado" -> retorna null
// (antes se ignoraba y caia al siguiente nivel). El override del barbero
// decide sobre el default de la barberia cuando ambos existen.
export async function getHorarioEfectivo(
  barberiaId: string,
  barberoId: string,
  diaSemana: number
): Promise<{ openMin: number; closeMin: number; source: "barbero" | "barberia" | "fallback" } | null> {
  const override = await prisma.horario.findFirst({
    where: { barberiaId, barberoId, diaSemana },
    orderBy: { id: "asc" },
  });
  // Fila propia decide: true -> dato, false -> cerrado (null).
  if (override) {
    if (!override.activo) return null;
    return { openMin: toMinutes(override.horaInicio), closeMin: toMinutes(override.horaFin), source: "barbero" };
  }
  const horarioBarberia = await prisma.horario.findFirst({
    where: { barberiaId, barberoId: null, diaSemana },
    orderBy: { id: "asc" },
  });
  // Default decide para toda la barberia: false -> cerrado (null).
  if (horarioBarberia) {
    if (!horarioBarberia.activo) return null;
    return { openMin: toMinutes(horarioBarberia.horaInicio), closeMin: toMinutes(horarioBarberia.horaFin), source: "barberia" };
  }
  return { openMin: OPEN_MIN, closeMin: CLOSE_MIN, source: "fallback" };
}

export async function computeFreeSlots(params: {
  barberoId: string;
  fecha: string;
  duracion: number;
}) {
  // Firma intacta: callers (api/disponibilidad, pickAnyBarbero) no pasan barberiaId.
  // Deuda: 1 query extra por el lookup; refactor futuro -> pasar barberiaId como param.
  // Fase 4: valida barbero.activo (resuelve la deuda anotada en Fase 3.1).
  const barbero = await prisma.barbero.findUnique({
    where: { id: params.barberoId },
    select: { barberiaId: true, activo: true },
  });
  if (!barbero || !barbero.activo) return [];
  const diaSemana = new Date(`${params.fecha}T00:00:00.000Z`).getUTCDay();
  const horario = await getHorarioEfectivo(barbero.barberiaId, params.barberoId, diaSemana);
  // 3.7b.1: dia cerrado para este barbero -> sin slots (contrato [] intacto).
  if (horario === null) return [];
  const busy = await getBusyIntervals(params.barberoId, params.fecha);
  // Fase 3.2: 1 query de holds al inicio; el bucle chequea en memoria (no N queries)
  const holds = await getActiveHolds(params.barberoId, params.fecha);
  const slots: { horaInicio: string; horaFin: string; startMin: number; endMin: number }[] = [];

  for (let start = horario.openMin; start + params.duracion <= horario.closeMin; start += STEP_MIN) {
    const end = start + params.duracion;
    const collision = busy.some((b) => overlaps(start, end, b.start, b.end));
    const held = holds.some((h) => overlaps(start, end, h.startMin, h.endMin));
    if (!collision && !held) {
      slots.push({
        horaInicio: formatTimeLabel(minutesToTimeDate(start)),
        horaFin: formatTimeLabel(minutesToTimeDate(end)),
        startMin: start,
        endMin: end,
      });
    }
  }

  return slots;
}

export async function pickAnyBarbero(params: {
  barberiaId: string;
  servicioId: string;
  fecha: string;
  duracion: number;
  horaInicio?: string;
}) {
  const barberos = await prisma.barbero.findMany({
    where: {
      barberiaId: params.barberiaId,
      activo: true,
      ...(params.servicioId
        ? { servicios: { some: { id: params.servicioId } } }
        : {}),
    },
    orderBy: { nombre: "asc" },
  });

  for (const barbero of barberos) {
    const slots = await computeFreeSlots({
      barberoId: barbero.id,
      fecha: params.fecha,
      duracion: params.duracion,
    });
    if (params.horaInicio) {
      const match = slots.find((s) => s.horaInicio === params.horaInicio);
      if (match) return { barbero, slot: match, slots };
    } else if (slots.length > 0) {
      return { barbero, slot: slots[0], slots };
    }
  }

  return null;
}

export async function holdSlot(barberoId: string, fecha: string, startMin: number, endMin: number) {
  return createHold({ barberoId, fecha, startMin, endMin });
}

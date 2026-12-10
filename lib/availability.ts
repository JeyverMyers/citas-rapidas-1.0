import { EstadoCita, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { createHold, getActiveHolds } from "@/lib/holds";
import { formatHora12, formatTimeLabel, hoyEnBogota, minutesToTimeDate, minutoMinimoReservable, toMinutes } from "@/lib/utils";

const OPEN_MIN = 9 * 60; // (Fase 3.1) ahora es FALLBACK, no horario fijo
const CLOSE_MIN = 19 * 60;
// Fase 3.3a: paso del grid de slots (min). Fijo por ahora;
// configurable por negocio en Fase 6+ si se necesita.
const STEP_MIN = 15;
const BLOCKING: EstadoCita[] = [
  EstadoCita.pendiente,
  EstadoCita.confirmada,
  EstadoCita.en_silla,
];

function overlaps(aStart: number, aEnd: number, bStart: number, bEnd: number) {
  return aStart < bEnd && aEnd > bStart;
}

// `db` permite leer dentro de una transacción (D-01: la reserva relee con el candado tomado).
export async function getBusyIntervals(
  profesionalId: string,
  fechaIso: string,
  db: Prisma.TransactionClient = prisma,
) {
  const fecha = new Date(`${fechaIso}T00:00:00.000Z`);
  const citas = await db.cita.findMany({
    where: {
      profesionalId,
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

// Horario efectivo de un profesional para un dia de semana (0=domingo..6=sabado):
//   1) override del profesional: Horario(negocioId, profesionalId=X, diaSemana, activo)
//   2) default del negocio:      Horario(negocioId, profesionalId=null, diaSemana, activo)
//   3) fallback constante 09:00-19:00 (comportamiento pre-Fase 3.1)
// NOTA: findFirst (NO findUnique) + orderBy id asc. La DB no enforza unicidad
// cuando profesionalId=null (NULL != NULL en MySQL); la app enforza via upsert.
// El orderBy es solo tie-breaker determinista (Horario no tiene createdAt - deuda).
// 3.7b.1: una fila con activo=false significa "cerrado" -> retorna null
// (antes se ignoraba y caia al siguiente nivel). El override del profesional
// decide sobre el default del negocio cuando ambos existen.
export async function getHorarioEfectivo(
  negocioId: string,
  profesionalId: string,
  diaSemana: number
): Promise<{ openMin: number; closeMin: number; source: "profesional" | "negocio" | "fallback" } | null> {
  const override = await prisma.horario.findFirst({
    where: { negocioId, profesionalId, diaSemana },
    orderBy: { id: "asc" },
  });
  // Fila propia decide: true -> dato, false -> cerrado (null).
  if (override) {
    if (!override.activo) return null;
    return { openMin: toMinutes(override.horaInicio), closeMin: toMinutes(override.horaFin), source: "profesional" };
  }
  return getHorarioNegocioDia(negocioId, diaSemana);
}

/** Horario general del negocio para un día (sin overrides de profesional); null = cerrado. */
export async function getHorarioNegocioDia(
  negocioId: string,
  diaSemana: number
): Promise<{ openMin: number; closeMin: number; source: "negocio" | "fallback" } | null> {
  const horarioNegocio = await prisma.horario.findFirst({
    where: { negocioId, profesionalId: null, diaSemana },
    orderBy: { id: "asc" },
  });
  // Default decide para todo el negocio: false -> cerrado (null).
  if (horarioNegocio) {
    if (!horarioNegocio.activo) return null;
    return { openMin: toMinutes(horarioNegocio.horaInicio), closeMin: toMinutes(horarioNegocio.horaFin), source: "negocio" };
  }
  return { openMin: OPEN_MIN, closeMin: CLOSE_MIN, source: "fallback" };
}

/** Horas de atención de hoy (hora de Bogotá) como "9:00 a. m. – 7:00 p. m."; null si hoy cierra. */
export async function getHorarioHoyNegocio(negocioId: string): Promise<string | null> {
  const diaSemana = new Date(`${hoyEnBogota()}T00:00:00.000Z`).getUTCDay();
  const horario = await getHorarioNegocioDia(negocioId, diaSemana);
  if (!horario) return null;
  const etiqueta = (min: number) => formatHora12(formatTimeLabel(minutesToTimeDate(min)));
  return `${etiqueta(horario.openMin)} – ${etiqueta(horario.closeMin)}`;
}

const DIAS_CORTOS = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
const ORDEN_SEMANA = [1, 2, 3, 4, 5, 6, 0]; // la semana se muestra de lunes a domingo

/**
 * Horario default del negocio agrupado en tramos de días consecutivos con las mismas horas
 * (para la landing pública, D-12). Misma semántica que getHorarioEfectivo: fila inactiva =
 * cerrado (se omite); día sin fila = fallback 09:00-19:00.
 */
export async function getResumenHorarioNegocio(negocioId: string): Promise<{ dias: string; horas: string }[]> {
  const filas = await prisma.horario.findMany({
    where: { negocioId, profesionalId: null },
    orderBy: { id: "asc" },
  });
  const horasPorDia = ORDEN_SEMANA.map((dia) => {
    const fila = filas.find((f) => f.diaSemana === dia);
    if (fila && !fila.activo) return null;
    const open = fila ? toMinutes(fila.horaInicio) : OPEN_MIN;
    const close = fila ? toMinutes(fila.horaFin) : CLOSE_MIN;
    return `${formatHora12(formatTimeLabel(minutesToTimeDate(open)))} – ${formatHora12(formatTimeLabel(minutesToTimeDate(close)))}`;
  });
  const nombreDia = (idx: number) => DIAS_CORTOS[ORDEN_SEMANA[idx]];
  return horasPorDia
    .reduce<{ desde: number; hasta: number; horas: string }[]>((tramos, horas, idx) => {
      if (!horas) return tramos;
      const ultimo = tramos[tramos.length - 1];
      if (ultimo && ultimo.horas === horas && ultimo.hasta === idx - 1) {
        return [...tramos.slice(0, -1), { ...ultimo, hasta: idx }];
      }
      return [...tramos, { desde: idx, hasta: idx, horas }];
    }, [])
    .map((t) => ({
      dias: t.desde === t.hasta ? nombreDia(t.desde) : `${nombreDia(t.desde)} – ${nombreDia(t.hasta)}`,
      horas: t.horas,
    }));
}

export async function computeFreeSlots(params: {
  profesionalId: string;
  fecha: string;
  duracion: number;
}) {
  // Firma intacta: callers (api/disponibilidad, pickAnyProfesional) no pasan negocioId.
  // Deuda: 1 query extra por el lookup; refactor futuro -> pasar negocioId como param.
  // Fase 4: valida profesional.activo (resuelve la deuda anotada en Fase 3.1).
  const profesional = await prisma.profesional.findUnique({
    where: { id: params.profesionalId },
    select: { negocioId: true, activo: true },
  });
  if (!profesional || !profesional.activo) return [];
  const diaSemana = new Date(`${params.fecha}T00:00:00.000Z`).getUTCDay();
  const horario = await getHorarioEfectivo(profesional.negocioId, params.profesionalId, diaSemana);
  // 3.7b.1: dia cerrado para este profesional -> sin slots (contrato [] intacto).
  if (horario === null) return [];
  const busy = await getBusyIntervals(params.profesionalId, params.fecha);
  // Fase 3.2: 1 query de holds al inicio; el bucle chequea en memoria (no N queries)
  const holds = await getActiveHolds(params.profesionalId, params.fecha);
  const slots: { horaInicio: string; horaFin: string; startMin: number; endMin: number }[] = [];

  // Hoy no se ofrecen horas que ya pasaron; días pasados quedan sin horas.
  const minimo = minutoMinimoReservable(params.fecha);
  for (let start = horario.openMin; start + params.duracion <= horario.closeMin; start += STEP_MIN) {
    if (start < minimo) continue;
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

export async function pickAnyProfesional(params: {
  negocioId: string;
  servicioId: string;
  fecha: string;
  duracion: number;
  horaInicio?: string;
}) {
  const profesionales = await prisma.profesional.findMany({
    where: {
      negocioId: params.negocioId,
      activo: true,
      // Sin servicios asignados = hace todos: el panel aún no permite asignarlos, y sin
      // esto "Cualquier profesional" no encontraba a nadie en negocios creados desde el panel.
      ...(params.servicioId
        ? { OR: [{ servicios: { some: { id: params.servicioId } } }, { servicios: { none: {} } }] }
        : {}),
    },
    orderBy: { nombre: "asc" },
  });

  for (const profesional of profesionales) {
    const slots = await computeFreeSlots({
      profesionalId: profesional.id,
      fecha: params.fecha,
      duracion: params.duracion,
    });
    if (params.horaInicio) {
      const match = slots.find((s) => s.horaInicio === params.horaInicio);
      if (match) return { profesional, slot: match, slots };
    } else if (slots.length > 0) {
      return { profesional, slot: slots[0], slots };
    }
  }

  return null;
}

export async function holdSlot(profesionalId: string, fecha: string, startMin: number, endMin: number) {
  return createHold({ profesionalId, fecha, startMin, endMin });
}

import { EstadoCita } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { createHold, hasHoldConflict } from "@/lib/holds";
import { formatTimeLabel, minutesToTimeDate, toMinutes } from "@/lib/utils";

const OPEN_MIN = 9 * 60;
const CLOSE_MIN = 19 * 60;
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

export async function computeFreeSlots(params: {
  barberoId: string;
  fecha: string;
  duracion: number;
}) {
  const busy = await getBusyIntervals(params.barberoId, params.fecha);
  const slots: { horaInicio: string; horaFin: string; startMin: number; endMin: number }[] = [];

  for (let start = OPEN_MIN; start + params.duracion <= CLOSE_MIN; start += params.duracion) {
    const end = start + params.duracion;
    const collision = busy.some((b) => overlaps(start, end, b.start, b.end));
    const held = hasHoldConflict(params.barberoId, params.fecha, start, end);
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

export function holdSlot(barberoId: string, fecha: string, startMin: number, endMin: number) {
  return createHold({ barberoId, fecha, startMin, endMin });
}

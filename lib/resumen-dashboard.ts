import { EstadoCita } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getHorarioEfectivo } from "@/lib/availability";
import { hoyEnBogota, formatTimeLabel, toMinutes } from "@/lib/utils";
import {
  ESTADOS_POR_ATENDER,
  ESTADOS_RESERVADOS,
  esAtendida,
  fechaDB,
  horaCorta,
  horasPico,
  isoDeFechaDB,
  ocupacion,
  participacion,
  sumarDias,
  totalesPorDia,
} from "@/lib/metricas";
import type { ProximaCitaDatos } from "@/components/dashboard/proxima-cita";

// Datos del Dashboard del dueño. Todo filtra por negocioId (multi-tenant, CLAUDE.md regla 1).

const DIAS_GRAFICO = 7;
const DIAS_TENDENCIAS = 30; // servicios y horas pico: con una semana hay muy pocas citas para ver patrón

function minutosAhoraBogota(ahora = new Date()): number {
  const [h, m] = new Intl.DateTimeFormat("en-GB", { timeZone: "America/Bogota", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
    .format(ahora)
    .split(":")
    .map(Number);
  return h * 60 + m;
}

const diaSemanaCorto = new Intl.DateTimeFormat("es-CO", { weekday: "short", day: "numeric", timeZone: "UTC" });

export function etiquetaDia(fecha: string, hoy: string): string {
  if (fecha === hoy) return "Hoy";
  if (fecha === sumarDias(hoy, 1)) return "Mañana";
  const t = diaSemanaCorto.format(fechaDB(fecha)).replace(".", "");
  return t.charAt(0).toUpperCase() + t.slice(1);
}

/** Minutos de agenda abiertos ese día: horario efectivo de cada profesional activo menos sus bloqueos. */
async function minutosDisponibles(negocioId: string, fecha: string, profesionales: { id: string }[]) {
  const bloqueos = await prisma.bloqueo.findMany({
    where: { fecha: fechaDB(fecha), profesional: { negocioId } },
    select: { profesionalId: true, horaInicio: true, horaFin: true },
  });
  const dia = fechaDB(fecha).getUTCDay();
  let total = 0;
  for (const p of profesionales) {
    const horario = await getHorarioEfectivo(negocioId, p.id, dia);
    if (!horario) continue;
    const propios = bloqueos.filter((b) => b.profesionalId === p.id);
    if (propios.some((b) => !b.horaInicio || !b.horaFin)) continue; // bloqueo de día completo
    const bloqueado = propios.reduce((acc, b) => {
      const ini = Math.max(horario.openMin, toMinutes(b.horaInicio!));
      const fin = Math.min(horario.closeMin, toMinutes(b.horaFin!));
      return acc + Math.max(0, fin - ini);
    }, 0);
    total += Math.max(0, horario.closeMin - horario.openMin - bloqueado);
  }
  return total;
}

type CitaResumen = {
  fecha: Date;
  horaInicio: Date;
  horaFin: Date;
  estado: EstadoCita;
  precioFinal: unknown;
  profesionalId: string;
  servicioId: string;
  profesional: { nombre: string };
  servicio: { nombre: string };
};

function indicadoresDelDia(citas: CitaResumen[], fecha: string, disponibles: number) {
  const delDia = citas.filter((c) => isoDeFechaDB(c.fecha) === fecha);
  const reservados = delDia
    .filter((c) => ESTADOS_RESERVADOS.includes(c.estado))
    .reduce((acc, c) => acc + toMinutes(c.horaFin) - toMinutes(c.horaInicio), 0);
  return {
    citas: delDia.filter((c) => c.estado !== EstadoCita.cancelada).length,
    ingresos: delDia.filter((c) => esAtendida(c.estado)).reduce((acc, c) => acc + Number(c.precioFinal), 0),
    noShows: delDia.filter((c) => c.estado === EstadoCita.no_show).length,
    ocupacion: ocupacion(reservados, disponibles),
  };
}

export async function cargarResumenDashboard(negocioId: string) {
  const hoy = hoyEnBogota();
  const ayer = sumarDias(hoy, -1);
  const inicioSemana = sumarDias(hoy, -(DIAS_GRAFICO - 1));
  const inicioTendencias = sumarDias(hoy, -(DIAS_TENDENCIAS - 1));

  const [citas, proximas, pendientes, primeras, profesionales] = await Promise.all([
    prisma.cita.findMany({
      where: { negocioId, fecha: { gte: fechaDB(inicioTendencias), lte: fechaDB(hoy) } },
      select: {
        fecha: true, horaInicio: true, horaFin: true, estado: true, precioFinal: true, profesionalId: true, servicioId: true,
        profesional: { select: { nombre: true } },
        servicio: { select: { nombre: true } },
      },
    }),
    prisma.cita.findMany({
      where: { negocioId, fecha: { gte: fechaDB(hoy) }, estado: { in: ESTADOS_POR_ATENDER } },
      orderBy: [{ fecha: "asc" }, { horaInicio: "asc" }],
      take: 40,
      select: {
        id: true, fecha: true, horaInicio: true, estado: true,
        cliente: { select: { nombre: true } }, servicio: { select: { nombre: true } }, profesional: { select: { nombre: true } },
      },
    }),
    prisma.cita.count({ where: { negocioId, fecha: { gte: fechaDB(hoy) }, estado: EstadoCita.pendiente } }),
    // Cliente no guarda fecha de alta: es nuevo si su primera cita cae en la ventana.
    prisma.cita.groupBy({
      by: ["clienteId"],
      where: { negocioId, estado: { not: EstadoCita.cancelada } },
      _min: { fecha: true },
      having: { fecha: { _min: { gte: fechaDB(sumarDias(inicioSemana, -DIAS_GRAFICO)) } } },
    }),
    prisma.profesional.findMany({ where: { negocioId, activo: true }, select: { id: true } }),
  ]);

  const [dispHoy, dispAyer] = await Promise.all([
    minutosDisponibles(negocioId, hoy, profesionales),
    minutosDisponibles(negocioId, ayer, profesionales),
  ]);

  const ahora = minutosAhoraBogota();
  const siguiente = proximas.find((c) => isoDeFechaDB(c.fecha) > hoy || toMinutes(c.horaInicio) >= ahora);
  const proxima: ProximaCitaDatos | null = siguiente
    ? {
        id: siguiente.id,
        hora: formatTimeLabel(siguiente.horaInicio),
        dia: etiquetaDia(isoDeFechaDB(siguiente.fecha), hoy),
        cliente: siguiente.cliente.nombre,
        servicio: siguiente.servicio.nombre,
        profesional: siguiente.profesional.nombre,
        confirmada: siguiente.estado === EstadoCita.confirmada,
      }
    : null;

  const semana = citas.filter((c) => isoDeFechaDB(c.fecha) >= inicioSemana);
  const atendidasSemana = semana.filter((c) => esAtendida(c.estado));
  const activas30 = citas.filter((c) => c.estado !== EstadoCita.cancelada);
  const primerasIso = primeras.map((p) => (p._min.fecha ? isoDeFechaDB(p._min.fecha) : ""));

  return {
    hoy: indicadoresDelDia(citas, hoy, dispHoy),
    ayer: indicadoresDelDia(citas, ayer, dispAyer),
    proxima,
    ingresosDias: totalesPorDia(atendidasSemana.map((c) => ({ fecha: isoDeFechaDB(c.fecha), valor: Number(c.precioFinal) })), hoy, DIAS_GRAFICO),
    porProfesional: participacion(atendidasSemana.map((c) => ({ clave: c.profesionalId, nombre: c.profesional.nombre, valor: Number(c.precioFinal) }))),
    servicios: participacion(activas30.map((c) => ({ clave: c.servicioId, nombre: c.servicio.nombre, valor: 1 }))),
    horasPico: horasPico(activas30.map((c) => toMinutes(c.horaInicio))).map((t) => ({
      clave: String(t.desde),
      nombre: `${horaCorta(t.desde)} – ${horaCorta(t.hasta)}`,
      total: t.citas,
      porcentaje: 0,
    })),
    pendientes,
    clientesNuevos: {
      semana: primerasIso.filter((f) => f >= inicioSemana).length,
      anterior: primerasIso.filter((f) => f && f < inicioSemana).length,
    },
  };
}

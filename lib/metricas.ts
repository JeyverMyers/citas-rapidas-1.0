import { EstadoCita } from "@prisma/client";

// Cálculos del Dashboard y Finanzas. Funciones puras sobre fechas "YYYY-MM-DD" (calendario de Bogotá,
// igual que Cita.fecha): no tocan la DB, así se prueban con scripts/check-metricas.mts.

/** Ingreso = plata que ya entró: citas atendidas (decisión del dueño, 2026-12-09). */
export const ESTADOS_ATENDIDA: EstadoCita[] = [EstadoCita.completada, EstadoCita.en_silla];
/** Por cobrar = saldo de las citas que aún se van a atender. */
export const ESTADOS_POR_ATENDER: EstadoCita[] = [EstadoCita.pendiente, EstadoCita.confirmada];
/** Ocupan tiempo de agenda (para la ocupación). */
export const ESTADOS_RESERVADOS: EstadoCita[] = [...ESTADOS_POR_ATENDER, ...ESTADOS_ATENDIDA];

export const esAtendida = (estado: EstadoCita) => ESTADOS_ATENDIDA.includes(estado);

const DIA_MS = 86_400_000;
const aFecha = (iso: string) => new Date(`${iso}T00:00:00.000Z`);
const aIso = (fecha: Date) => fecha.toISOString().slice(0, 10);

export function sumarDias(iso: string, dias: number): string {
  return aIso(new Date(aFecha(iso).getTime() + dias * DIA_MS));
}

export const isoDeFechaDB = (fecha: Date) => aIso(fecha);
export const fechaDB = aFecha;

export type Variacion = { tipo: "sube" | "baja" | "igual"; porcentaje: number | null };

/** Cambio de `actual` frente a `anterior`. Sin base (anterior 0) no hay porcentaje. */
export function variacion(actual: number, anterior: number): Variacion {
  const tipo = actual > anterior ? "sube" : actual < anterior ? "baja" : "igual";
  const porcentaje = anterior === 0 ? null : Math.round(((actual - anterior) / anterior) * 100);
  return { tipo, porcentaje };
}

const diaCorto = new Intl.DateTimeFormat("es-CO", { weekday: "short", day: "numeric", timeZone: "UTC" });
const mesCorto = new Intl.DateTimeFormat("es-CO", { month: "short", timeZone: "UTC" });
const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).replace(".", "");

/** Total por día de los `dias` días que terminan en `hasta` (inclusive), en orden. */
export function totalesPorDia(filas: { fecha: string; valor: number }[], hasta: string, dias: number) {
  return Array.from({ length: dias }, (_, i) => {
    const fecha = sumarDias(hasta, i - dias + 1);
    const total = filas.filter((f) => f.fecha === fecha).reduce((acc, f) => acc + f.valor, 0);
    return { fecha, etiqueta: capital(diaCorto.format(aFecha(fecha))), total };
  });
}

export type Participacion = { clave: string; nombre: string; total: number; porcentaje: number };

/** Agrupa y ordena de mayor a menor, con el porcentaje de cada grupo sobre el total. */
export function participacion(filas: { clave: string; nombre: string; valor: number }[]): Participacion[] {
  const grupos = new Map<string, { nombre: string; total: number }>();
  for (const f of filas) {
    const g = grupos.get(f.clave);
    grupos.set(f.clave, { nombre: f.nombre, total: (g?.total ?? 0) + f.valor });
  }
  const suma = [...grupos.values()].reduce((acc, g) => acc + g.total, 0);
  return [...grupos.entries()]
    .map(([clave, g]) => ({ clave, ...g, porcentaje: suma > 0 ? Math.round((g.total / suma) * 100) : 0 }))
    .sort((a, b) => b.total - a.total);
}

const TRAMO_MIN = 120;

/** Los tramos de 2 horas con más citas (por hora de inicio), de mayor a menor. */
export function horasPico(minutosInicio: number[], cuantos = 3) {
  const conteo = new Map<number, number>();
  for (const m of minutosInicio) {
    const tramo = Math.floor(m / TRAMO_MIN) * TRAMO_MIN;
    conteo.set(tramo, (conteo.get(tramo) ?? 0) + 1);
  }
  return [...conteo.entries()]
    .sort((a, b) => b[1] - a[1] || a[0] - b[0])
    .slice(0, cuantos)
    .map(([desde, citas]) => ({ desde, hasta: desde + TRAMO_MIN, citas }));
}

/** % del tiempo de agenda ocupado. Sin horario disponible no hay ocupación que medir. */
export function ocupacion(minutosReservados: number, minutosDisponibles: number): number | null {
  if (minutosDisponibles <= 0) return null;
  return Math.min(100, Math.round((minutosReservados / minutosDisponibles) * 100));
}

export type Periodo = "mes" | "semana" | "dia";
export const PERIODOS: Periodo[] = ["mes", "semana", "dia"];

export type Rango = { desde: string; hasta: string; anteriorDesde: string; anteriorHasta: string };

function finDeMes(iso: string): string {
  const d = aFecha(iso);
  return aIso(new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)));
}

/**
 * Período completo que contiene `hoy` (mes calendario, semana lunes-domingo o el día) y, para comparar
 * ingresos, el tramo equivalente del período anterior: mismos días transcurridos, no el período entero.
 */
export function rangoPeriodo(periodo: Periodo, hoy: string): Rango {
  if (periodo === "dia") return { desde: hoy, hasta: hoy, anteriorDesde: sumarDias(hoy, -1), anteriorHasta: sumarDias(hoy, -1) };
  if (periodo === "semana") {
    const desde = sumarDias(hoy, -((aFecha(hoy).getUTCDay() + 6) % 7));
    const transcurridos = (aFecha(hoy).getTime() - aFecha(desde).getTime()) / DIA_MS;
    const anteriorDesde = sumarDias(desde, -7);
    return { desde, hasta: sumarDias(desde, 6), anteriorDesde, anteriorHasta: sumarDias(anteriorDesde, transcurridos) };
  }
  const desde = `${hoy.slice(0, 7)}-01`;
  const anteriorDesde = `${sumarDias(desde, -1).slice(0, 7)}-01`;
  const mismoDia = sumarDias(anteriorDesde, Number(hoy.slice(8)) - 1);
  const anteriorHasta = mismoDia < finDeMes(anteriorDesde) ? mismoDia : finDeMes(anteriorDesde);
  return { desde, hasta: finDeMes(desde), anteriorDesde, anteriorHasta };
}

/** Los últimos `n` meses hasta el de `hoy`: clave "YYYY-MM" y etiqueta corta ("Jun"). */
export function ultimosMeses(hoy: string, n: number) {
  const d = aFecha(hoy);
  return Array.from({ length: n }, (_, i) => {
    const mes = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() - (n - 1 - i), 1));
    return { clave: aIso(mes).slice(0, 7), etiqueta: capital(mesCorto.format(mes)) };
  });
}

/** "10 a. m." a partir de minutos desde las 00:00. */
export function horaCorta(minutos: number): string {
  const h = Math.floor(minutos / 60) % 24;
  return `${h % 12 || 12} ${h >= 12 ? "p. m." : "a. m."}`;
}

// Recordatorios automáticos de citas por WhatsApp Cloud API: cada cita activa recibe la plantilla una
// sola vez, cuando falta 1 hora o menos para que empiece. Lo llama el cron (Supabase pg_cron, cada 5 min).
import { EstadoCita, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { negocioAtiendePublico } from "@/lib/suscripciones";
import { instanteCita, numeroWhatsapp, toMinutes } from "@/lib/utils";
import { configWhatsapp, enviarPlantilla, type ConfigWhatsapp, type ResultadoEnvio } from "@/lib/whatsapp-cloud";

const ZONA = "America/Bogota";
const ESTADOS_A_RECORDAR: EstadoCita[] = [EstadoCita.pendiente, EstadoCita.confirmada];
/** Minutos antes de la cita en que sale el recordatorio. */
export const ANTICIPACION_MIN = 60;
/** Tope por ejecución: cada envío tarda ~0,5 s y la función de Vercel tiene tiempo limitado. */
export const MAX_POR_EJECUCION = 40;
// Colombia no tiene horario de verano: Bogotá es siempre UTC-5.
const DESFASE_MS = 5 * 60 * 60 * 1000;

export interface ResumenRecordatorios {
  configurado: boolean;
  total: number;
  enviados: number;
  fallidos: number;
  errores: string[];
}

/** Fecha (DATE, medianoche UTC) y hora (TIME, 1970-01-01) de Bogotá para un instante, como las guarda Cita. */
function fechaYHora(instante: Date): { fecha: Date; hora: Date } {
  const local = new Date(instante.getTime() - DESFASE_MS);
  const fecha = new Date(Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate()));
  const hora = new Date(Date.UTC(1970, 0, 1, local.getUTCHours(), local.getUTCMinutes()));
  return { fecha, hora };
}

/** Citas que empiezan en (desde, hasta]; si la ventana cruza la medianoche, dos tramos. */
export function filtroVentana(desde: Date, hasta: Date): Prisma.CitaWhereInput[] {
  const a = fechaYHora(desde);
  const b = fechaYHora(hasta);
  if (a.fecha.getTime() === b.fecha.getTime()) {
    return [{ fecha: a.fecha, horaInicio: { gt: a.hora, lte: b.hora } }];
  }
  return [
    { fecha: a.fecha, horaInicio: { gt: a.hora } },
    { fecha: b.fecha, horaInicio: { lte: b.hora } },
  ];
}

const formatoFecha = new Intl.DateTimeFormat("es-CO", { timeZone: ZONA, weekday: "long", day: "numeric", month: "long" });
const formatoHora = new Intl.DateTimeFormat("es-CO", { timeZone: ZONA, hour: "numeric", minute: "2-digit", hour12: true });

/** Variables de la plantilla: {{1}} cliente … {{6}} negocio. Meta no acepta variables vacías. */
export function parametrosRecordatorio(cita: {
  cliente: string;
  servicio: string;
  profesional: string;
  negocio: string;
  fecha: Date;
  horaInicio: Date;
}): string[] {
  const instante = instanteCita(cita.fecha, toMinutes(cita.horaInicio));
  const limpiar = (texto: string, porDefecto: string) => texto.replace(/\s+/g, " ").trim() || porDefecto;
  return [
    limpiar(cita.cliente, "cliente"),
    limpiar(cita.servicio, "tu servicio"),
    limpiar(cita.profesional, "nuestro equipo"),
    limpiar(formatoFecha.format(instante).replace(",", ""), "hoy"),
    limpiar(formatoHora.format(instante), "la hora acordada"),
    limpiar(cita.negocio, "el negocio"),
  ];
}

type Enviar = (config: ConfigWhatsapp, para: string, parametros: string[]) => Promise<ResultadoEnvio>;

/** Envía el recordatorio a todas las citas activas (de todos los negocios) que empiezan en la próxima hora. */
export async function enviarRecordatorios(opciones: {
  ahora?: Date;
  config?: ConfigWhatsapp | null;
  enviar?: Enviar;
} = {}): Promise<ResumenRecordatorios> {
  const ahora = opciones.ahora ?? new Date();
  const config = opciones.config === undefined ? configWhatsapp() : opciones.config;
  const resumen: ResumenRecordatorios = { configurado: config !== null, total: 0, enviados: 0, fallidos: 0, errores: [] };
  if (!config) return resumen;
  const enviar = opciones.enviar ?? enviarPlantilla;

  const citas = await prisma.cita.findMany({
    where: {
      OR: filtroVentana(ahora, new Date(ahora.getTime() + ANTICIPACION_MIN * 60_000)),
      estado: { in: ESTADOS_A_RECORDAR },
      recordatorioEnviadoAt: null,
    },
    include: {
      cliente: { select: { nombre: true, telefono: true } },
      servicio: { select: { nombre: true } },
      profesional: { select: { nombre: true } },
      negocio: { select: { nombre: true, activo: true, estadoSuscripcion: true, fechaVencimiento: true } },
    },
    orderBy: [{ fecha: "asc" }, { horaInicio: "asc" }],
    take: MAX_POR_EJECUCION,
  });

  for (const cita of citas.filter((c) => negocioAtiendePublico(c.negocio))) {
    // Se marca antes de enviar: si dos ejecuciones coinciden, solo una gana la cita.
    const tomada = await prisma.cita.updateMany({
      where: { id: cita.id, recordatorioEnviadoAt: null },
      data: { recordatorioEnviadoAt: new Date() },
    });
    if (tomada.count === 0) continue;
    resumen.total++;

    const resultado = await enviar(
      config,
      numeroWhatsapp(cita.cliente.telefono),
      parametrosRecordatorio({
        cliente: cita.cliente.nombre,
        servicio: cita.servicio.nombre,
        profesional: cita.profesional.nombre,
        negocio: cita.negocio.nombre,
        fecha: cita.fecha,
        horaInicio: cita.horaInicio,
      }),
    );
    if (resultado.ok) {
      resumen.enviados++;
      continue;
    }
    resumen.fallidos++;
    if (!resumen.errores.includes(resultado.error)) resumen.errores.push(resultado.error);
    // Falló: se libera para reintentar en la próxima ejecución (cada 5 min) mientras siga en la ventana.
    await prisma.cita.update({ where: { id: cita.id }, data: { recordatorioEnviadoAt: null } });
  }
  return resumen;
}

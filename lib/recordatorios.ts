// Recordatorios automáticos de citas por WhatsApp Cloud API: las citas de mañana (hora de Bogotá)
// que siguen activas reciben la plantilla una sola vez. Lo usan el cron diario y el botón del panel.
import { EstadoCita } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { negocioAtiendePublico } from "@/lib/suscripciones";
import { hoyEnBogota, instanteCita, numeroWhatsapp, toMinutes } from "@/lib/utils";
import { configWhatsapp, enviarPlantilla, type ConfigWhatsapp, type ResultadoEnvio } from "@/lib/whatsapp-cloud";

const ZONA = "America/Bogota";
const ESTADOS_A_RECORDAR: EstadoCita[] = [EstadoCita.pendiente, EstadoCita.confirmada];
/** Tope por ejecución: cada envío tarda ~0,5 s y la función de Vercel tiene tiempo limitado. */
export const MAX_POR_EJECUCION = 40;

/** Un negocio (botón del panel) o todos (cron). Explícito para no caer en un filtro de tenant opcional. */
export type AlcanceRecordatorios = { negocioId: string } | { todos: true };

export interface ResumenRecordatorios {
  fecha: string;
  configurado: boolean;
  total: number;
  enviados: number;
  fallidos: number;
  errores: string[];
}

/** Fecha de mañana en Bogotá (YYYY-MM-DD). */
export function mananaEnBogota(ahora: Date = new Date()): string {
  const dia = new Date(`${hoyEnBogota(ahora)}T00:00:00.000Z`);
  dia.setUTCDate(dia.getUTCDate() + 1);
  return dia.toISOString().slice(0, 10);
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
    limpiar(formatoFecha.format(instante).replace(",", ""), "mañana"),
    limpiar(formatoHora.format(instante), "la hora acordada"),
    limpiar(cita.negocio, "el negocio"),
  ];
}

type Enviar = (config: ConfigWhatsapp, para: string, parametros: string[]) => Promise<ResultadoEnvio>;

export async function enviarRecordatorios(opciones: {
  alcance: AlcanceRecordatorios;
  fecha?: string;
  config?: ConfigWhatsapp | null;
  enviar?: Enviar;
}): Promise<ResumenRecordatorios> {
  const fecha = opciones.fecha ?? mananaEnBogota();
  const config = opciones.config === undefined ? configWhatsapp() : opciones.config;
  const resumen: ResumenRecordatorios = { fecha, configurado: config !== null, total: 0, enviados: 0, fallidos: 0, errores: [] };
  if (!config) return resumen;
  const enviar = opciones.enviar ?? enviarPlantilla;

  const citas = await prisma.cita.findMany({
    where: {
      ...("negocioId" in opciones.alcance ? { negocioId: opciones.alcance.negocioId } : {}),
      fecha: new Date(`${fecha}T00:00:00.000Z`),
      estado: { in: ESTADOS_A_RECORDAR },
      recordatorioEnviadoAt: null,
    },
    include: {
      cliente: { select: { nombre: true, telefono: true } },
      servicio: { select: { nombre: true } },
      profesional: { select: { nombre: true } },
      negocio: { select: { nombre: true, activo: true, estadoSuscripcion: true, fechaVencimiento: true } },
    },
    orderBy: [{ horaInicio: "asc" }],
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
    // Falló: se libera para reintentar en la próxima ejecución.
    await prisma.cita.update({ where: { id: cita.id }, data: { recordatorioEnviadoAt: null } });
  }
  return resumen;
}

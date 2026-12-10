import { randomBytes } from "crypto";
import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCOP(value: number | string): string {
  const amount = typeof value === "string" ? Number(value) : value;
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  }).format(amount);
}

// D-106: las fechas de citas se resuelven en hora de Bogotá, nunca con la zona del servidor
// (en Vercel el servidor está en UTC). Colombia no tiene horario de verano: el desfase es fijo.
const ZONA_NEGOCIO = "America/Bogota";
const DESFASE_BOGOTA = "-05:00";

/** Fecha calendario de hoy en Bogotá (YYYY-MM-DD). */
export function hoyEnBogota(ahora: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: ZONA_NEGOCIO }).format(ahora);
}

/**
 * Primer minuto del día (desde las 00:00, hora de Bogotá) en que todavía se puede empezar una cita
 * en `fecha` (YYYY-MM-DD): 0 en días futuros, la hora actual hoy, Infinity en días pasados.
 */
export function minutoMinimoReservable(fecha: string, ahora: Date = new Date()): number {
  const hoy = hoyEnBogota(ahora);
  if (fecha > hoy) return 0;
  if (fecha < hoy) return Number.POSITIVE_INFINITY;
  // Bogotá es siempre UTC-5 (sin horario de verano).
  return (ahora.getUTCHours() * 60 + ahora.getUTCMinutes() - 5 * 60 + 24 * 60) % (24 * 60);
}

/** Instante de una cita: su `fecha` (DATE, medianoche UTC) + minutos desde las 00:00, en hora de Bogotá. */
export function instanteCita(fecha: Date, minutos: number): Date {
  const dia = fecha.toISOString().slice(0, 10);
  const hh = String(Math.floor(minutos / 60)).padStart(2, "0");
  const mm = String(minutos % 60).padStart(2, "0");
  return new Date(`${dia}T${hh}:${mm}:00${DESFASE_BOGOTA}`);
}

/**
 * Formatea una columna DATE (`@db.Date`, p. ej. `Cita.fecha`) como fecha es-CO, sin desfase horario.
 * Prisma la entrega como medianoche UTC; formatearla en hora de Bogotá la correría al día anterior,
 * por eso se usa `timeZone: "UTC"`. Para instantes reales usar `formatInstanteBogota`.
 */
export function formatFechaDB(fecha: Date | string): string {
  return new Date(fecha).toLocaleDateString("es-CO", { timeZone: "UTC" });
}

/**
 * Formatea un instante real como fecha es-CO en el calendario de Bogotá. Para columnas `DateTime` sin
 * `@db.Date` (en Postgres, `TIMESTAMP(3)` sin zona; Prisma guarda la hora UTC), p. ej.
 * `Cliente.ultimaVisita`. Para columnas DATE usar `formatFechaDB`.
 */
export function formatInstanteBogota(instante: Date | string): string {
  return new Date(instante).toLocaleDateString("es-CO", { timeZone: ZONA_NEGOCIO });
}

export function toMinutes(date: Date): number {
  return date.getUTCHours() * 60 + date.getUTCMinutes();
}

export function minutesToTimeDate(totalMinutes: number): Date {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return new Date(Date.UTC(1970, 0, 1, hours, minutes, 0));
}

export function formatTimeLabel(date: Date): string {
  const h = date.getUTCHours().toString().padStart(2, "0");
  const m = date.getUTCMinutes().toString().padStart(2, "0");
  return `${h}:${m}`;
}

// "HH:MM" (24h, formato wire) -> "h:MM a. m./p. m." (SOLO display; el wire sigue en 24h). Igual que Intl es-CO.
export function formatHora12(hhmm: string): string {
  const [h, m] = hhmm.split(":").map(Number);
  const period = h >= 12 ? "p. m." : "a. m.";
  const h12 = h % 12 || 12;
  return `${h12}:${String(m).padStart(2, "0")} ${period}`;
}

export function parseTimeToDate(hhmm: string): Date {
  const [h, m] = hhmm.split(":").map(Number);
  return minutesToTimeDate(h * 60 + m);
}

// Sin 0/O/1/l/I ni +/= : seguros para copiar/pegar a mano (D-40).
const PASSWORD_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";

/** Password aleatoria de alta entropía (~95 bits a 16 chars). Longitud exacta garantizada. */
export function generarPassword(length = 16): string {
  const max = Math.floor(256 / PASSWORD_ALPHABET.length) * PASSWORD_ALPHABET.length;
  let out = "";
  while (out.length < length) {
    const bytes = randomBytes(length - out.length);
    for (const b of bytes) {
      if (b >= max) continue; // descarta el resto: evita sesgo de módulo
      out += PASSWORD_ALPHABET[b % PASSWORD_ALPHABET.length];
      if (out.length === length) break;
    }
  }
  return out;
}

/**
 * Número internacional sin "+" que piden wa.me y la Cloud API. Los teléfonos se guardan como la
 * gente los escribe: un celular colombiano de 10 dígitos (3001234567) recibe el indicativo 57.
 */
export function numeroWhatsapp(phone: string): string {
  const digits = phone.replace(/\D/g, "").replace(/^00/, "");
  return /^3\d{9}$/.test(digits) ? `57${digits}` : digits;
}

export function whatsappLink(phone: string, message: string): string {
  return `https://wa.me/${numeroWhatsapp(phone)}?text=${encodeURIComponent(message)}`;
}

/** Mensaje precargado para dueños de negocio que llegan desde la landing (pre-venta). */
export const MENSAJE_WHATSAPP_PROSPECTO = "Hola, vi Citas Rápidas y me interesa saber más sobre el servicio para mi negocio.";

/**
 * Enlace de WhatsApp de la plataforma (`NEXT_PUBLIC_WHATSAPP_PLATFORM`). Sin número válido devuelve
 * `null` y la landing no muestra el enlace. D-112: el Centro de Ayuda (D-59) lo reutilizará con otro mensaje.
 */
export function enlaceWhatsappPlataforma(
  numero: string | undefined = process.env.NEXT_PUBLIC_WHATSAPP_PLATFORM,
  mensaje: string = MENSAJE_WHATSAPP_PROSPECTO,
): string | null {
  if (!numero || numero.replace(/\D/g, "") === "") return null;
  return whatsappLink(numero, mensaje);
}

// Fase 3.4c (D-02): el backend puede devolver error string o el objeto de Zod
// ({formErrors, fieldErrors}); React crashea si se renderiza el objeto crudo.
export function extractErrorMessage(data: unknown, fallback: string): string {
  const err = (data as { error?: unknown } | null)?.error;
  if (typeof err === "string" && err.trim()) return err;
  if (err && typeof err === "object") {
    const { formErrors, fieldErrors } = err as { formErrors?: unknown; fieldErrors?: unknown };
    if (Array.isArray(formErrors) && typeof formErrors[0] === "string") return formErrors[0];
    if (fieldErrors && typeof fieldErrors === "object") {
      for (const value of Object.values(fieldErrors as Record<string, unknown>)) {
        if (Array.isArray(value) && typeof value[0] === "string") return value[0];
      }
    }
  }
  return fallback;
}

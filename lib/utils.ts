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

// "HH:MM" (24h, formato wire) -> "h:MM AM/PM" (SOLO display; el wire sigue en 24h)
export function formatHora12(hhmm: string): string {
  const [h, m] = hhmm.split(":").map(Number);
  const period = h >= 12 ? "PM" : "AM";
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

export function whatsappLink(phone: string, message: string): string {
  const digits = phone.replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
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

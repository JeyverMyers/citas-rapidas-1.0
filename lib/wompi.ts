import { createHash, timingSafeEqual } from "crypto";
import { z } from "zod";

// Referencia: docs.wompi.co (Widget & Checkout Web, Eventos, Ambientes y llaves), leído el 2026-10-13.

export type WompiEnv = "test" | "prod";

const API_BASE: Record<WompiEnv, string> = {
  test: "https://sandbox.wompi.co/v1",
  prod: "https://production.wompi.co/v1",
};
export const WOMPI_CHECKOUT_URL = "https://checkout.wompi.co/p/";
export const WOMPI_CURRENCY = "COP";

const sha256Hex = (text: string) => createHash("sha256").update(text, "utf8").digest("hex");

/**
 * Firma de integridad del checkout: SHA-256 de referencia + monto en centavos + moneda
 * (+ fecha de expiración si se usa) + secreto de integridad. Se calcula SOLO en el servidor.
 */
export function buildIntegritySignature(params: {
  reference: string;
  amountInCents: number;
  currency: string;
  integritySecret: string;
  expirationTime?: string;
}): string {
  const { reference, amountInCents, currency, integritySecret, expirationTime = "" } = params;
  return sha256Hex(`${reference}${amountInCents}${currency}${expirationTime}${integritySecret}`);
}

export const wompiEventSchema = z.object({
  event: z.string().min(1),
  data: z.record(z.unknown()),
  environment: z.string(),
  signature: z.object({
    properties: z.array(z.string().min(1)).min(1),
    checksum: z.string().min(1),
  }),
  timestamp: z.number().int(),
});
export type WompiEvent = z.infer<typeof wompiEventSchema>;

export const wompiTransactionSchema = z.object({
  id: z.string().min(1),
  reference: z.string().min(1),
  status: z.enum(["PENDING", "APPROVED", "DECLINED", "VOIDED", "ERROR"]),
  amount_in_cents: z.number().int().nonnegative(),
  currency: z.string().min(1),
  payment_method_type: z.string().nullish(),
});
export type WompiTransaction = z.infer<typeof wompiTransactionSchema>;

/** Lee "transaction.id" dentro de `data`. Solo acepta valores escalares; cualquier otra cosa invalida la firma. */
function readScalarPath(data: Record<string, unknown>, path: string): string | null {
  const value = path.split(".").reduce<unknown>((current, key) => {
    if (current === null || typeof current !== "object") return undefined;
    return (current as Record<string, unknown>)[key];
  }, data);
  return typeof value === "string" || typeof value === "number" || typeof value === "boolean" ? String(value) : null;
}

/**
 * Valida el checksum de un evento: SHA-256 de los valores que lista `signature.properties`
 * (se leen del evento, Wompi puede cambiarlos) + timestamp + secreto de eventos.
 * Debe llamarse ANTES de leer o escribir en la DB.
 */
export function isValidEventChecksum(event: WompiEvent, eventsSecret: string): boolean {
  const values = event.signature.properties.map((path) => readScalarPath(event.data, path));
  if (values.some((value) => value === null)) return false;

  const expected = Buffer.from(sha256Hex(`${values.join("")}${event.timestamp}${eventsSecret}`), "utf8");
  const received = Buffer.from(event.signature.checksum.toLowerCase(), "utf8");
  return expected.length === received.length && timingSafeEqual(expected, received);
}

function normalizeEnv(raw: string | undefined): WompiEnv | null {
  const value = raw?.trim().toLowerCase();
  if (value === "test" || value === "sandbox") return "test";
  if (value === "prod" || value === "production") return "prod";
  return null;
}

export interface WompiConfig {
  env: WompiEnv;
  apiBase: string;
  publicKey: string;
  privateKey: string;
  integritySecret: string;
  eventsSecret: string;
}

/**
 * Lee la configuración y falla si falta algo o si alguna llave no es del ambiente declarado
 * en WOMPI_ENV: evita cobrar dinero real creyendo estar en sandbox (o al revés).
 */
export function getWompiConfig(source: Record<string, string | undefined> = process.env): WompiConfig {
  const env = normalizeEnv(source.WOMPI_ENV);
  if (!env) throw new Error("WOMPI_ENV debe ser 'sandbox' o 'production'");

  const expectedPrefix: Record<string, string> = {
    WOMPI_PUBLIC_KEY: `pub_${env}_`,
    WOMPI_PRIVATE_KEY: `prv_${env}_`,
    WOMPI_INTEGRITY_SECRET: `${env}_integrity_`,
    WOMPI_EVENTS_SECRET: `${env}_events_`,
  };
  const read = (name: string): string => {
    const value = source[name]?.trim();
    if (!value) throw new Error(`Falta la variable ${name}`);
    if (!value.startsWith(expectedPrefix[name])) {
      throw new Error(`${name} no corresponde al ambiente WOMPI_ENV=${source.WOMPI_ENV} (se esperaba el prefijo ${expectedPrefix[name]})`);
    }
    return value;
  };

  return {
    env,
    apiBase: API_BASE[env],
    publicKey: read("WOMPI_PUBLIC_KEY"),
    privateKey: read("WOMPI_PRIVATE_KEY"),
    integritySecret: read("WOMPI_INTEGRITY_SECRET"),
    eventsSecret: read("WOMPI_EVENTS_SECRET"),
  };
}

const HOSTS_LOCALES = ["localhost", "127.0.0.1", "[::1]"];

/**
 * Origen público de la app para la `redirect-url` del checkout. Falla con un mensaje claro si
 * falta, no es una URL o es local: el firewall de Wompi responde 403 a cualquier checkout cuya
 * dirección de retorno contenga `localhost` (verificado el 2026-10-13), y Wompi rechaza como
 * "url inválida" una dirección con espacios.
 */
export function getAppUrl(source: Record<string, string | undefined> = process.env): string {
  const raw = source.NEXT_PUBLIC_APP_URL?.trim();
  if (!raw) throw new Error("Falta la variable NEXT_PUBLIC_APP_URL");

  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new Error("NEXT_PUBLIC_APP_URL no es una URL válida");
  }
  if (url.protocol !== "https:" || HOSTS_LOCALES.includes(url.hostname)) {
    throw new Error("NEXT_PUBLIC_APP_URL debe ser una URL pública https (Wompi bloquea localhost); usar el túnel o el dominio");
  }
  return url.origin;
}

/**
 * Consulta una transacción en Wompi con la llave privada (única forma soportada).
 * Se usa para no confiar solo en el cuerpo del webhook antes de activar una suscripción.
 */
export async function fetchWompiTransaction(transactionId: string, config: WompiConfig): Promise<WompiTransaction> {
  const res = await fetch(`${config.apiBase}/transactions/${encodeURIComponent(transactionId)}`, {
    headers: { Authorization: `Bearer ${config.privateKey}` },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Wompi respondió ${res.status} al consultar la transacción`);
  const body: unknown = await res.json();
  return z.object({ data: wompiTransactionSchema }).parse(body).data;
}

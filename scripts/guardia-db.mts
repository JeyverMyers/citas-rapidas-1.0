// guardia-db.mts — Impide que los scripts con base de datos corran fuera de desarrollo (D-118).
// Las pruebas y el demo crean y borran datos (`test-*`, `demo-*`): contra producción no deben correr.
// Se llama al empezar cada script, antes de cualquier consulta. Nunca imprime la URL ni la contraseña.
import { existsSync, readFileSync } from "node:fs";

/** Project-ref de Supabase de los proyectos de desarrollo (identificador público, no un secreto). */
export const PROYECTOS_DE_DESARROLLO = ["fkxvfwlkvzixecddqiue"];
const HOSTS_LOCALES = new Set(["localhost", "127.0.0.1", "::1", "[::1]"]);

export type MotivoBloqueo = "sin_url" | "url_invalida" | "proyecto_no_permitido";

/** Project-ref de una URL de Supabase: en el pooler va en el usuario (`postgres.<ref>`), en la directa en el host. */
function proyectoDe(url: URL): string | null {
  const usuario = decodeURIComponent(url.username);
  if (usuario.startsWith("postgres.")) return usuario.slice("postgres.".length);
  const directo = url.hostname.match(/^db\.([a-z0-9]+)\.supabase\.co$/);
  return directo ? directo[1] : null;
}

/** Por qué no se permite correr contra esa base, o `null` si se permite. Función pura. */
export function motivoBloqueo(databaseUrl: string | undefined, permitir?: string): MotivoBloqueo | null {
  if (!databaseUrl) return "sin_url";
  let url: URL;
  try {
    url = new URL(databaseUrl);
  } catch {
    return "url_invalida";
  }
  if (permitir === "1") return null;
  if (HOSTS_LOCALES.has(url.hostname)) return null;
  const proyecto = proyectoDe(url);
  return proyecto && PROYECTOS_DE_DESARROLLO.includes(proyecto) ? null : "proyecto_no_permitido";
}

/** `DATABASE_URL` del entorno o, si no está, del `.env` de la raíz (lo que usará Prisma). */
function leerDatabaseUrl(): string | undefined {
  if (process.env.DATABASE_URL) return process.env.DATABASE_URL;
  if (!existsSync(".env")) return undefined;
  const linea = readFileSync(".env", "utf8")
    .split(/\r?\n/)
    .find((l) => /^\s*DATABASE_URL\s*=/.test(l));
  return linea?.replace(/^\s*DATABASE_URL\s*=\s*/, "").trim().replace(/^["']|["']$/g, "");
}

const EXPLICACION: Record<MotivoBloqueo, string> = {
  sin_url: "no hay DATABASE_URL (ni en el entorno ni en .env)",
  url_invalida: "DATABASE_URL no es una URL válida",
  proyecto_no_permitido: "DATABASE_URL no apunta a un proyecto de desarrollo (scripts/guardia-db.mts)",
};

/** Aborta el script si la base no es de desarrollo. Para forzarlo a sabiendas: PERMITIR_PRUEBAS_DB=1. */
export function exigirBaseDeDesarrollo(): void {
  const motivo = motivoBloqueo(leerDatabaseUrl(), process.env.PERMITIR_PRUEBAS_DB);
  if (!motivo) return;
  console.error(`❌ D-118: este script crea y borra datos y no corre aquí: ${EXPLICACION[motivo]}.`);
  console.error("   Si es a propósito y la base es de pruebas, repetir con PERMITIR_PRUEBAS_DB=1.");
  process.exit(1);
}

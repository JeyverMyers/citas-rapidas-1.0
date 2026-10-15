// test-storage.mts — Guardado de imágenes subidas (D-15). Prueba pura: fetch y disco simulados.
// Uso: npx tsx --tsconfig tsconfig.json scripts/test-storage.mts
import { configStorage, guardarImagen, urlPublica } from "@/lib/storage";

const casos: { caso: string; esperado: unknown; obtenido: unknown }[] = [];
const check = (caso: string, esperado: unknown, obtenido: unknown) => casos.push({ caso, esperado, obtenido });

const SUPA = "https://abcdefghijklmnop.supabase.co";
const contenido = Buffer.from("imagen-de-prueba");
const ruta = "negocio-1/logo-uuid.png";

// Configuración.
check("Sin variables → sin storage", null, configStorage({}));
check("Solo SUPABASE_URL → sin storage", null, configStorage({ SUPABASE_URL: SUPA }));
check("Con las dos → storage", SUPA, configStorage({ SUPABASE_URL: `${SUPA}/`, SUPABASE_SERVICE_ROLE_KEY: "k" })?.url);
check("URL pública del bucket", `${SUPA}/storage/v1/object/public/media/${ruta}`, urlPublica(SUPA, ruta));

// Con Supabase: sube con fetch y devuelve la URL pública.
let pedido: { url: string; init: RequestInit } | null = null;
const fetchOk = (async (url: string, init: RequestInit) => {
  pedido = { url, init };
  return new Response("{}", { status: 200 });
}) as unknown as typeof fetch;
const env = { SUPABASE_URL: SUPA, SUPABASE_SERVICE_ROLE_KEY: "llave-servicio" };
const subida = await guardarImagen(contenido, "image/png", ruta, { env, fetch: fetchOk });
check("Supabase: devuelve la URL pública", `${SUPA}/storage/v1/object/public/media/${ruta}`, subida);
check("Supabase: POST al endpoint del objeto", `POST ${SUPA}/storage/v1/object/media/${ruta}`, `${pedido?.init.method} ${pedido?.url}`);
const headers = new Headers(pedido?.init.headers);
check("Supabase: autoriza con la llave de servicio", "Bearer llave-servicio", headers.get("authorization"));
check("Supabase: content-type de la imagen", "image/png", headers.get("content-type"));
check("Supabase: no pisa archivos existentes", "false", headers.get("x-upsert"));

const fetchFalla = (async () => new Response("bucket not found", { status: 404 })) as unknown as typeof fetch;
const error = await guardarImagen(contenido, "image/png", ruta, { env, fetch: fetchFalla }).then(() => "sin error", (e: Error) => e.message);
check("Supabase: error si la subida falla (sin filtrar la respuesta)", true, error.startsWith("No se pudo guardar la imagen") && !error.includes("bucket not found"));

// Sin Supabase.
let escrito: string | null = null;
const escribirLocal = async (nombre: string) => { escrito = nombre; };
const local = await guardarImagen(contenido, "image/png", ruta, { env: { NODE_ENV: "development" }, escribirLocal });
check("Desarrollo sin Supabase: guarda en public/uploads", "/uploads/negocio-1-logo-uuid.png", local);
check("Desarrollo sin Supabase: nombre de archivo sin carpetas", "negocio-1-logo-uuid.png", escrito);
const enProd = await guardarImagen(contenido, "image/png", ruta, { env: { NODE_ENV: "production" }, escribirLocal }).then(() => "sin error", (e: Error) => e.message);
check("Producción sin Supabase: error (no escribe en disco efímero)", true, enProd.includes("SUPABASE_URL"));

const fallos = casos.filter((c) => JSON.stringify(c.esperado) !== JSON.stringify(c.obtenido));
console.table(casos.map((c) => ({ ...c, ok: !fallos.includes(c) })));
if (fallos.length > 0) {
  console.error(`PRUEBA FALLIDA — ${fallos.length} de ${casos.length}`);
  process.exitCode = 1;
} else {
  console.log(`PRUEBA OK — ${casos.length} casos`);
}

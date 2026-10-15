// Guardado de imágenes subidas (D-15). Con SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY, en el bucket
// público `media` de Supabase Storage (API REST con fetch, sin dependencias). Sin ellas, solo en
// desarrollo, en public/uploads/. En producción el disco del contenedor se borra en cada deploy
// (Railway): ahí guardar en local perdería las imágenes, así que falla con un error claro.
import { mkdir, writeFile } from "fs/promises";
import path from "path";

export const BUCKET_MEDIA = "media";

type Entorno = Record<string, string | undefined>;

/** URL del proyecto y llave de servicio, o `null` si falta alguna. Solo servidor. */
export function configStorage(env: Entorno = process.env): { url: string; key: string } | null {
  const url = env.SUPABASE_URL?.trim().replace(/\/+$/, "");
  const key = env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  return url && key ? { url, key } : null;
}

/** URL pública de un archivo del bucket `media`. */
export function urlPublica(supabaseUrl: string, ruta: string): string {
  return `${supabaseUrl}/storage/v1/object/public/${BUCKET_MEDIA}/${ruta}`;
}

async function escribirEnUploads(nombre: string, contenido: Buffer): Promise<void> {
  const dir = path.join(process.cwd(), "public", "uploads");
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, nombre), contenido);
}

type Dependencias = {
  env?: Entorno;
  fetch?: typeof fetch;
  escribirLocal?: (nombre: string, contenido: Buffer) => Promise<void>;
};

/**
 * Guarda la imagen y devuelve su URL. `ruta` es `<negocioId>/<tipo>-<uuid>.<ext>`. Lanza un error
 * genérico si la subida falla (el detalle queda en el log del servidor, no en la respuesta).
 */
export async function guardarImagen(contenido: Buffer, tipo: string, ruta: string, deps: Dependencias = {}): Promise<string> {
  const env = deps.env ?? process.env;
  const config = configStorage(env);

  if (config) {
    const res = await (deps.fetch ?? fetch)(`${config.url}/storage/v1/object/${BUCKET_MEDIA}/${ruta}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.key}`,
        apikey: config.key,
        "Content-Type": tipo,
        "x-upsert": "false",
      },
      body: new Uint8Array(contenido),
    });
    if (!res.ok) {
      console.error(`[storage] subida rechazada: ${res.status} ${await res.text().catch(() => "")}`);
      throw new Error("No se pudo guardar la imagen. Intenta de nuevo.");
    }
    return urlPublica(config.url, ruta);
  }

  if (env.NODE_ENV === "production") {
    throw new Error("Storage sin configurar: faltan SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY (D-15).");
  }
  const nombre = ruta.replace(/\//g, "-");
  await (deps.escribirLocal ?? escribirEnUploads)(nombre, contenido);
  return `/uploads/${nombre}`;
}

import { randomUUID } from "crypto";
import { NextResponse } from "next/server";
import { guardarImagen } from "@/lib/storage";
import { requireSession, requireTenantAccess, tenantErrorResponse } from "@/lib/tenant";

const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};
const MAX_SIZE = 2 * 1024 * 1024; // 2MB
// D-94: tope del cuerpo completo (archivo + campos del formulario) antes de leerlo.
const MAX_BODY = MAX_SIZE + 64 * 1024;

// D-94: el tipo se decide por los primeros bytes del archivo, no por lo que declara el navegador.
function detectarTipo(bytes: Buffer): string | null {
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  const png = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (png.every((b, i) => bytes[i] === b)) return "image/png";
  if (bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP") return "image/webp";
  return null;
}

export async function POST(req: Request) {
  try {
    const session = await requireSession();
    if (!session.negocioId) {
      return NextResponse.json({ error: "Sin negocio asignado" }, { status: 403 });
    }
    await requireTenantAccess(session.negocioId);
    const negocioId = session.negocioId;

    if (Number(req.headers.get("content-length") ?? 0) > MAX_BODY) {
      return NextResponse.json({ error: "Máximo 2MB" }, { status: 413 });
    }
    const formData = await req.formData();
    const type = formData.get("type");
    const file = formData.get("file");

    if (type !== "logo" && type !== "profesional") {
      return NextResponse.json({ error: "Tipo de archivo inválido" }, { status: 400 });
    }
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Archivo requerido" }, { status: 400 });
    }
    if (!(file.type in ALLOWED_TYPES)) {
      return NextResponse.json({ error: "Formato no permitido (JPG, PNG o WebP)" }, { status: 400 });
    }
    if (file.size > MAX_SIZE) {
      return NextResponse.json({ error: "Máximo 2MB" }, { status: 400 });
    }

    const contenido = Buffer.from(await file.arrayBuffer());
    const tipoReal = detectarTipo(contenido);
    if (!tipoReal) {
      return NextResponse.json({ error: "El archivo no es una imagen JPG, PNG o WebP válida" }, { status: 400 });
    }
    const ext = ALLOWED_TYPES[tipoReal];
    // D-15: Supabase Storage (o public/uploads/ solo en desarrollo); carpeta por negocio.
    const ruta = `${negocioId}/${type}-${randomUUID()}.${ext}`;
    try {
      return NextResponse.json({ url: await guardarImagen(contenido, tipoReal, ruta) });
    } catch (error) {
      console.error("[upload]", error);
      return NextResponse.json({ error: "No se pudo guardar la imagen. Intenta de nuevo." }, { status: 502 });
    }
  } catch (error) {
    return tenantErrorResponse(error);
  }
}

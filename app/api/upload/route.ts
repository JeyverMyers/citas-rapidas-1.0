import { randomUUID } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import { requireSession, requireTenantAccess, tenantErrorResponse } from "@/lib/tenant";

const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};
const MAX_SIZE = 2 * 1024 * 1024; // 2MB

export async function POST(req: Request) {
  try {
    const session = await requireSession();
    if (!session.barberiaId) {
      return NextResponse.json({ error: "Sin barbería asignada" }, { status: 403 });
    }
    await requireTenantAccess(session.barberiaId);
    const barberiaId = session.barberiaId;

    const formData = await req.formData();
    const type = formData.get("type");
    const file = formData.get("file");

    if (type !== "logo" && type !== "barbero") {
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

    const ext = ALLOWED_TYPES[file.type];
    const filename = `${type}-${barberiaId}-${randomUUID()}.${ext}`;
    const dir = path.join(process.cwd(), "public", "uploads");
    await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, filename), Buffer.from(await file.arrayBuffer()));

    return NextResponse.json({ url: `/uploads/${filename}` });
  } catch (error) {
    return tenantErrorResponse(error);
  }
}

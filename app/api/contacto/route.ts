import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp, rateLimitResponse } from "@/lib/rate-limit";
import { solicitudContactoSchema } from "@/lib/validations";

// Endpoint público: guarda datos personales, así que va acotado por IP.
const CONTACTO_MAX_PER_WINDOW = 5;
const CONTACTO_WINDOW_MS = 60 * 60 * 1000;

// Recibe el formulario "Quiero mi página" de la landing (D-56).
export async function POST(req: NextRequest) {
  const ip = getClientIp(req.headers.get("x-forwarded-for"));
  const limit = await checkRateLimit("contacto", ip, CONTACTO_MAX_PER_WINDOW, CONTACTO_WINDOW_MS);
  if (!limit.allowed) return rateLimitResponse(limit);

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Datos inválidos" }, { status: 400 });
  }
  const parsed = solicitudContactoSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.errors[0]?.message ?? "Datos inválidos" }, { status: 400 });
  }
  const { sitioWeb, mensaje, ...datos } = parsed.data;
  // Señuelo lleno = bot. Se responde igual que a un envío real para no darle pistas.
  if (sitioWeb) return NextResponse.json({ ok: true });

  try {
    await prisma.solicitudContacto.create({ data: { ...datos, mensaje: mensaje || null } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[contacto] no se pudo guardar la solicitud", error);
    return NextResponse.json({ error: "No pudimos guardar tus datos. Intenta de nuevo en unos minutos." }, { status: 500 });
  }
}

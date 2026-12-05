import { timingSafeEqual } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { enviarRecordatorios } from "@/lib/recordatorios";

// Cron diario de Vercel (vercel.json): recordatorio por WhatsApp a las citas de mañana de todos los negocios.
// Vercel envía "Authorization: Bearer <CRON_SECRET>"; sin ese secreto la ruta no hace nada.
export const dynamic = "force-dynamic";
export const maxDuration = 60;

function autorizado(cabecera: string | null): boolean {
  const secreto = process.env.CRON_SECRET?.trim();
  if (!secreto || !cabecera) return false;
  const esperado = Buffer.from(`Bearer ${secreto}`);
  const recibido = Buffer.from(cabecera.trim());
  return esperado.length === recibido.length && timingSafeEqual(esperado, recibido);
}

export async function GET(req: NextRequest) {
  if (!autorizado(req.headers.get("authorization"))) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  try {
    const resumen = await enviarRecordatorios({ alcance: { todos: true } });
    return NextResponse.json(resumen, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("[cron recordatorios]", error);
    return NextResponse.json({ error: "Error interno" }, { status: 500 });
  }
}

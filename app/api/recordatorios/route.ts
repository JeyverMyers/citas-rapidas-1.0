import { NextResponse } from "next/server";
import { enviarRecordatorios } from "@/lib/recordatorios";
import { checkRateLimit, rateLimitResponse } from "@/lib/rate-limit";
import { requireSession, tenantErrorResponse } from "@/lib/tenant";

// Botón del panel "Enviar recordatorios de mañana": mismo envío que el cron, solo para el negocio del admin.
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const MAX_POR_VENTANA = 5;
const VENTANA_MS = 10 * 60 * 1000;

export async function POST() {
  try {
    const session = await requireSession();
    if (session.rol !== "admin_negocio" || !session.negocioId) {
      return NextResponse.json({ error: "Solo el administrador del negocio puede enviar recordatorios" }, { status: 403 });
    }
    if (session.acceso === "solo_pago") {
      return NextResponse.json({ error: "Suscripción vencida" }, { status: 402 });
    }
    const limite = await checkRateLimit("recordatorios", session.negocioId, MAX_POR_VENTANA, VENTANA_MS);
    if (!limite.allowed) return rateLimitResponse(limite);

    const resumen = await enviarRecordatorios({ alcance: { negocioId: session.negocioId } });
    if (!resumen.configurado) {
      return NextResponse.json({ error: "WhatsApp automático no está configurado en el servidor" }, { status: 503 });
    }
    return NextResponse.json(resumen, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return tenantErrorResponse(error);
  }
}

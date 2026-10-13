import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { aplicarTransaccionWompi } from "@/lib/suscripciones";
import {
  fetchWompiTransaction,
  getWompiConfig,
  isValidEventChecksum,
  wompiEventSchema,
  wompiTransactionSchema,
  type WompiConfig,
} from "@/lib/wompi";

// Webhook de eventos de Wompi. Orden obligatorio: checksum ANTES de tocar la DB.
// 200 = evento recibido (aunque se ignore); 5xx = Wompi reintenta (hasta 3 veces en 24 h).
export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "JSON inválido" }, { status: 400 });
  }
  const parsedEvent = wompiEventSchema.safeParse(body);
  if (!parsedEvent.success) {
    return NextResponse.json({ error: "Evento inválido" }, { status: 400 });
  }
  const event = parsedEvent.data;

  let config: WompiConfig;
  try {
    config = getWompiConfig();
  } catch (error) {
    console.error("[wompi] configuración inválida", error);
    return NextResponse.json({ error: "Error interno" }, { status: 500 });
  }

  if (!isValidEventChecksum(event, config.eventsSecret)) {
    return NextResponse.json({ error: "Firma inválida" }, { status: 401 });
  }

  // A partir de acá el evento es auténtico.
  if (event.event !== "transaction.updated" || event.environment !== config.env) {
    return NextResponse.json({ ok: true, resultado: "ignorado" });
  }
  const parsedTx = wompiTransactionSchema.safeParse(event.data.transaction);
  if (!parsedTx.success) {
    return NextResponse.json({ ok: true, resultado: "ignorado" });
  }

  try {
    // No se confía en el cuerpo del evento para activar: se re-consulta la transacción.
    const verified = await fetchWompiTransaction(parsedTx.data.id, config);
    const resultado = await aplicarTransaccionWompi(verified, event as Prisma.InputJsonValue);
    if (resultado === "monto_invalido" || resultado === "referencia_desconocida") {
      console.error(`[wompi] transacción ${verified.id} no aplicada: ${resultado}`);
    }
    return NextResponse.json({ ok: true, resultado });
  } catch (error) {
    console.error("[wompi] falló el procesamiento del evento", error);
    return NextResponse.json({ error: "Error interno" }, { status: 500 });
  }
}

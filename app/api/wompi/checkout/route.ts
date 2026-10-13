import { randomUUID } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, rateLimitResponse } from "@/lib/rate-limit";
import { precioEnCentavos } from "@/lib/suscripciones";
import { requireSession, tenantErrorResponse } from "@/lib/tenant";
import { wompiCheckoutSchema } from "@/lib/validations";
import { buildIntegritySignature, getWompiConfig, WOMPI_CHECKOUT_URL, WOMPI_CURRENCY } from "@/lib/wompi";

// Cada intento crea una Suscripcion pendiente: se acota por negocio.
const CHECKOUT_MAX_PER_WINDOW = 10;
const CHECKOUT_WINDOW_MS = 60 * 60 * 1000;
const RESULT_PATH = "/configuracion/suscripcion/resultado";

// Crea una suscripción pendiente y devuelve la URL del checkout de Wompi firmada.
// Monto, moneda y referencia salen del servidor; el cliente solo elige el plan.
export async function POST(req: NextRequest) {
  try {
    const session = await requireSession();
    if (!session.negocioId) {
      return NextResponse.json({ error: "Sin negocio asignado" }, { status: 403 });
    }
    const negocioId = session.negocioId;

    const parsed = wompiCheckoutSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: "Datos inválidos" }, { status: 400 });
    }

    const limit = await checkRateLimit("checkout", negocioId, CHECKOUT_MAX_PER_WINDOW, CHECKOUT_WINDOW_MS);
    if (!limit.allowed) return rateLimitResponse(limit);

    const plan = await prisma.planSuscripcion.findFirst({ where: { id: parsed.data.planId, activo: true } });
    if (!plan) {
      return NextResponse.json({ error: "Plan no encontrado" }, { status: 404 });
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "");
    if (!appUrl) throw new Error("Falta la variable NEXT_PUBLIC_APP_URL");
    // Antes de crear nada: falla si las llaves no son del ambiente declarado en WOMPI_ENV.
    const config = getWompiConfig();

    const reference = `sub_${randomUUID().replace(/-/g, "")}`;
    const amountInCents = precioEnCentavos(plan.precio);
    await prisma.suscripcion.create({
      data: { negocioId, planId: plan.id, wompiReference: reference },
    });

    const params = new URLSearchParams({
      "public-key": config.publicKey,
      currency: WOMPI_CURRENCY,
      "amount-in-cents": String(amountInCents),
      reference,
      "signature:integrity": buildIntegritySignature({
        reference,
        amountInCents,
        currency: WOMPI_CURRENCY,
        integritySecret: config.integritySecret,
      }),
      "redirect-url": `${appUrl}${RESULT_PATH}`,
    });
    return NextResponse.json({ checkoutUrl: `${WOMPI_CHECKOUT_URL}?${params.toString()}`, reference });
  } catch (error) {
    return tenantErrorResponse(error);
  }
}

import Link from "next/link";
import { AutoRefresh } from "@/components/dashboard/suscripcion/auto-refresh";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getDashboardContext } from "@/lib/dashboard";
import { prisma } from "@/lib/prisma";
import { aplicarTransaccionWompi } from "@/lib/suscripciones";
import { fetchWompiTransaction, getWompiConfig } from "@/lib/wompi";

const FECHA_BOGOTA = new Intl.DateTimeFormat("es-CO", { dateStyle: "long", timeZone: "America/Bogota" });
const REFRESH_INTERVAL_MS = 4000;
const REFRESH_MAX_ATTEMPTS = 15;
const SUSCRIPCION_PATH = "/configuracion/suscripcion";

function findPago(negocioId: string, transactionId: string) {
  return prisma.pago.findFirst({
    where: { negocioId, referencia: transactionId },
    orderBy: { createdAt: "desc" },
    select: { estado: true },
  });
}

/**
 * Si el webhook todavía no llegó, confirma la transacción directamente con Wompi.
 * Es idempotente (mismo `wompiEventId` que usaría el webhook) y solo aplica transacciones
 * cuya referencia pertenece a una suscripción de ESTE negocio.
 */
async function confirmarConWompi(negocioId: string, transactionId: string): Promise<void> {
  try {
    const tx = await fetchWompiTransaction(transactionId, getWompiConfig());
    const propia = await prisma.suscripcion.findFirst({
      where: { wompiReference: tx.reference, negocioId },
      select: { id: true },
    });
    if (!propia) return;
    await aplicarTransaccionWompi(tx, { origen: "pagina_resultado", transaccion: tx });
  } catch (error) {
    console.error("[wompi] no se pudo confirmar la transacción desde la página de resultado", error);
  }
}

export default async function ResultadoSuscripcionPage({ searchParams }: { searchParams: { id?: string } }) {
  const { negocio } = await getDashboardContext({ permitirSoloPago: true });
  const transactionId = searchParams.id?.trim();

  let estadoPago: string | null = null;
  if (transactionId) {
    let pago = await findPago(negocio.id, transactionId);
    if (!pago) {
      await confirmarConWompi(negocio.id, transactionId);
      pago = await findPago(negocio.id, transactionId);
    }
    estadoPago = pago?.estado ?? null;
  }

  const aprobado = estadoPago === "APPROVED";
  const actual = aprobado
    ? await prisma.negocio.findUnique({ where: { id: negocio.id }, select: { fechaVencimiento: true } })
    : null;
  const venceEl = actual?.fechaVencimiento ? FECHA_BOGOTA.format(actual.fechaVencimiento) : null;

  return (
    <div className="max-w-xl space-y-6">
      <h1 className="font-display text-4xl">Resultado del pago</h1>
      <Card className="border-white/10 bg-[#161616]">
        <CardHeader>
          <CardTitle>
            {!transactionId && "No encontramos el pago"}
            {transactionId && aprobado && "Pago aprobado"}
            {transactionId && estadoPago !== null && !aprobado && "El pago no se aprobó"}
            {transactionId && estadoPago === null && "Estamos confirmando tu pago"}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm text-white/60">
          {!transactionId && <p>Esta página se abre al volver de Wompi. Revisa el estado en tu suscripción.</p>}
          {transactionId && aprobado && (
            <p>{venceEl ? `Tu suscripción está activa hasta el ${venceEl}.` : "Tu suscripción está activa."}</p>
          )}
          {transactionId && estadoPago !== null && !aprobado && (
            <p>Wompi no aprobó la transacción y no se hizo ningún cobro. Puedes intentarlo de nuevo.</p>
          )}
          {transactionId && estadoPago === null && (
            <>
              <p>Esto suele tardar unos segundos. No cierres esta página.</p>
              <AutoRefresh intervalMs={REFRESH_INTERVAL_MS} maxAttempts={REFRESH_MAX_ATTEMPTS} />
            </>
          )}
          <Link href={SUSCRIPCION_PATH} className="inline-block text-gold underline-offset-4 hover:underline">
            Volver a Suscripción
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}

import Link from "next/link";
import { Loader2 } from "lucide-react";
import { AutoRefresh } from "@/components/dashboard/suscripcion/auto-refresh";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { getDashboardContext } from "@/lib/dashboard";
import { prisma } from "@/lib/prisma";
import { aplicarTransaccionWompi } from "@/lib/suscripciones";
import { fetchWompiTransaction, getWompiConfig } from "@/lib/wompi";

const FECHA_BOGOTA = new Intl.DateTimeFormat("es-CO", { dateStyle: "long", timeZone: "America/Bogota" });
const REFRESH_INTERVAL_MS = 4000;
const REFRESH_MAX_ATTEMPTS = 15;
const SUSCRIPCION_PATH = "/configuracion/suscripcion";
const PANEL_PATH = "/dashboard";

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

export default async function ResultadoSuscripcionPage({ searchParams: sp }: { searchParams: Promise<{ id?: string }> }) {
  const searchParams = await sp;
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
  const rechazado = estadoPago !== null && !aprobado;
  const confirmando = Boolean(transactionId) && estadoPago === null;
  const titulo = !transactionId
    ? "No encontramos el pago"
    : aprobado
      ? "Pago aprobado"
      : rechazado
        ? "El pago no se aprobó"
        : "Estamos confirmando tu pago";

  return (
    <div className="max-w-xl space-y-6">
      <h1 className="font-display text-4xl">Resultado del pago</h1>
      <Card className="border-border bg-surface-2">
        {/* D-85: el estado cambia solo (AutoRefresh); el lector de pantalla lo anuncia. */}
        <div role="status" aria-live="polite">
          <CardHeader>
            <h2 className="flex items-center gap-2 font-display text-2xl font-semibold leading-none tracking-tight">
              {confirmando && <Loader2 className="h-5 w-5 animate-spin motion-reduce:animate-none" aria-hidden="true" />}
              {titulo}
            </h2>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-muted-foreground">
            {!transactionId && <p>Esta página se abre al volver de Wompi. Revisa el estado en tu suscripción.</p>}
            {aprobado && (
              <p>{venceEl ? `Tu suscripción está activa hasta el ${venceEl}.` : "Tu suscripción está activa."}</p>
            )}
            {rechazado && <p>Wompi no aprobó la transacción y no se hizo ningún cobro. Puedes intentarlo de nuevo.</p>}
            {confirmando && (
              <>
                <p>Esto suele tardar unos segundos. No cierres esta página.</p>
                <AutoRefresh intervalMs={REFRESH_INTERVAL_MS} maxAttempts={REFRESH_MAX_ATTEMPTS} />
              </>
            )}
          </CardContent>
        </div>
        <CardContent className="flex flex-wrap items-center gap-4 text-sm">
          {aprobado && <Link href={PANEL_PATH} className={buttonVariants({ variant: "gold" })}>Ir al panel</Link>}
          {rechazado && (
            <Link href={SUSCRIPCION_PATH} className={buttonVariants({ variant: "gold" })}>Intentar de nuevo</Link>
          )}
          {!rechazado && (
            <Link href={SUSCRIPCION_PATH} className="text-brand underline underline-offset-4">Volver a Suscripción</Link>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

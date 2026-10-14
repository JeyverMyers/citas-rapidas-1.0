import { PagarSuscripcionButton } from "@/components/dashboard/suscripcion/pagar-button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { getDashboardContext } from "@/lib/dashboard";
import { prisma } from "@/lib/prisma";
import {
  calcularPeriodoRenovacion,
  ESTADO_PAGO_MONTO_INVALIDO,
  getAccesoSuscripcion,
  type EstadoAcceso,
} from "@/lib/suscripciones";
import { cn, formatCOP } from "@/lib/utils";

const FECHA_BOGOTA = new Intl.DateTimeFormat("es-CO", { dateStyle: "long", timeZone: "America/Bogota" });
// En la tabla, fecha corta: a 393 px la larga partía en dos líneas y se pegaba al monto.
const FECHA_CORTA = new Intl.DateTimeFormat("es-CO", { dateStyle: "medium", timeZone: "America/Bogota" });
const PAGOS_VISIBLES = 5;
const ESTADO_PAGO_LABEL: Record<string, string> = {
  APPROVED: "Aprobado",
  // D-85: "Error" asustaba a quien no se le cobró nada.
  DECLINED: "Rechazado · no se cobró",
  VOIDED: "Anulado",
  ERROR: "No se cobró",
  // D-78: cobrado, pero el monto no coincide con el plan; se concilia a mano.
  [ESTADO_PAGO_MONTO_INVALIDO]: "En revisión",
};
const TITULO_TARJETA = "font-display text-2xl font-semibold leading-none tracking-tight";

type Tono = "success" | "warning" | "danger";
// D-85: color semántico de DESIGN.md §3.4; el estado siempre lleva además su texto.
const TONO_ETIQUETA: Record<Tono, string> = {
  success: "border-success/30 bg-success/10 text-success-foreground",
  warning: "border-warning/30 bg-warning/10 text-warning-foreground",
  danger: "border-danger/30 bg-danger/10 text-danger-foreground",
};

interface DescripcionEstado {
  etiqueta: string;
  tono: Tono;
  /** Frase corta que acompaña a la fecha protagonista ("Vence el", "Venció el"). */
  prefijoFecha: string;
  detalle: string;
}

function describirEstado(estado: EstadoAcceso): DescripcionEstado {
  if (estado.acceso === "total") {
    return { etiqueta: "Activa", tono: "success", prefijoFecha: "Vence el", detalle: "Tienes acceso completo al panel." };
  }
  if (estado.acceso === "total_con_aviso") {
    const dias = estado.diasDeGraciaRestantes ?? 0;
    return {
      etiqueta: "En días de gracia",
      tono: "warning",
      prefijoFecha: "Venció el",
      detalle: `Te ${dias === 1 ? "queda 1 día" : `quedan ${dias} días`} de gracia con acceso completo. Renueva para no perderlo.`,
    };
  }
  return {
    etiqueta: "Sin acceso",
    tono: "danger",
    prefijoFecha: "Venció el",
    detalle: "Paga para recuperar el acceso al panel.",
  };
}

export default async function SuscripcionPage() {
  const { negocio } = await getDashboardContext({ permitirSoloPago: true });
  const [planes, pagos] = await Promise.all([
    prisma.planSuscripcion.findMany({ where: { activo: true }, orderBy: { precio: "asc" } }),
    prisma.pago.findMany({
      where: { negocioId: negocio.id, suscripcionId: { not: null } },
      orderBy: { createdAt: "desc" },
      take: PAGOS_VISIBLES,
      select: { id: true, createdAt: true, monto: true, estado: true },
    }),
  ]);

  const estado = getAccesoSuscripcion(negocio);
  const { etiqueta, tono, prefijoFecha, detalle } = describirEstado(estado);
  const alDia = estado.acceso === "total";
  const vence = negocio.fechaVencimiento ? FECHA_BOGOTA.format(negocio.fechaVencimiento) : null;

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="font-display text-4xl">Suscripción</h1>

      <Card className="border-border bg-surface-2">
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <h2 className={TITULO_TARJETA}>Estado</h2>
          <span className={cn("rounded-full border px-3 py-1 text-xs font-medium", TONO_ETIQUETA[tono])}>{etiqueta}</span>
        </CardHeader>
        <CardContent className="space-y-2">
          {vence ? (
            <p>
              <span className="block text-sm text-muted-foreground">{prefijoFecha}</span>
              <span className="font-display text-3xl leading-tight md:text-4xl">{vence}</span>
            </p>
          ) : (
            <p className="font-display text-2xl">Sin fecha de vencimiento</p>
          )}
          <p className="text-sm text-muted-foreground">{detalle}</p>
        </CardContent>
      </Card>

      {planes.length === 0 ? (
        <p className="text-sm text-muted-foreground">No hay planes disponibles en este momento.</p>
      ) : (
        planes.map((plan) => (
          <Card key={plan.id} className="border-border bg-surface-2">
            <CardHeader>
              <h2 className={TITULO_TARJETA}>{plan.nombre}</h2>
            </CardHeader>
            <CardContent className="space-y-4">
              <p>
                <span className="font-display text-2xl tabular-nums">{formatCOP(Number(plan.precio))}</span>
                <span className="text-sm text-muted-foreground"> · cada {plan.duracionDias} días · acceso completo</span>
              </p>
              {/* D-85: la misma regla que aplica el pago (calcularPeriodoRenovacion). */}
              <p className="text-sm text-foreground">
                Si pagas hoy, tu suscripción vence el{" "}
                {FECHA_BOGOTA.format(calcularPeriodoRenovacion(negocio.fechaVencimiento, plan.duracionDias).fin)}.
              </p>
              <PagarSuscripcionButton planId={plan.id} label={alDia ? "Renovar por adelantado" : "Pagar suscripción"} />
              <p className="text-xs text-subtle-foreground">
                El pago se hace en Wompi. Si renuevas antes de vencer, los días se suman a tu fecha actual.
              </p>
            </CardContent>
          </Card>
        ))
      )}

      <Card className="border-border bg-surface-2">
        <CardHeader>
          <h2 className={TITULO_TARJETA}>Pagos recientes</h2>
        </CardHeader>
        <CardContent className="text-sm">
          {pagos.length === 0 ? (
            <p className="text-muted-foreground">Todavía no hay pagos registrados.</p>
          ) : (
            <table className="w-full">
              <thead className="text-left text-xs text-muted-foreground">
                <tr>
                  <th scope="col" className="pb-2 font-medium">Fecha</th>
                  <th scope="col" className="pb-2 text-right font-medium">Monto</th>
                  <th scope="col" className="pb-2 pl-4 text-right font-medium">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {pagos.map((pago) => (
                  <tr key={pago.id}>
                    <td className="whitespace-nowrap py-2 pr-4">{FECHA_CORTA.format(pago.createdAt)}</td>
                    <td className="whitespace-nowrap py-2 text-right tabular-nums">{formatCOP(Number(pago.monto))}</td>
                    <td
                      className={cn(
                        "py-2 pl-4 text-right",
                        pago.estado === "APPROVED" ? "text-success-foreground" : "text-muted-foreground",
                      )}
                    >
                      {ESTADO_PAGO_LABEL[pago.estado ?? ""] ?? pago.estado ?? "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

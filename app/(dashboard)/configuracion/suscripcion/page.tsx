import { PagarSuscripcionButton } from "@/components/dashboard/suscripcion/pagar-button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getDashboardContext } from "@/lib/dashboard";
import { prisma } from "@/lib/prisma";
import { calcularPeriodoRenovacion, getAccesoSuscripcion, type EstadoAcceso } from "@/lib/suscripciones";
import { formatCOP } from "@/lib/utils";

const FECHA_BOGOTA = new Intl.DateTimeFormat("es-CO", { dateStyle: "long", timeZone: "America/Bogota" });
const PAGOS_VISIBLES = 5;
const ESTADO_PAGO_LABEL: Record<string, string> = {
  APPROVED: "Aprobado",
  // D-85: "Error" asustaba a quien no se le cobró nada.
  DECLINED: "Rechazado · no se cobró",
  VOIDED: "Anulado",
  ERROR: "No se cobró",
};

function describirEstado(estado: EstadoAcceso, fechaVencimiento: Date | null): { titulo: string; detalle: string } {
  const fecha = fechaVencimiento ? FECHA_BOGOTA.format(fechaVencimiento) : null;
  if (estado.acceso === "total") {
    return { titulo: "Activa", detalle: fecha ? `Vence el ${fecha}.` : "Sin fecha de vencimiento." };
  }
  if (estado.acceso === "total_con_aviso") {
    const dias = estado.diasDeGraciaRestantes ?? 0;
    return {
      titulo: "Vencida",
      detalle: `Venció el ${fecha}. Te ${dias === 1 ? "queda 1 día" : `quedan ${dias} días`} de gracia con acceso completo.`,
    };
  }
  return {
    titulo: "Sin acceso",
    detalle: fecha
      ? `Venció el ${fecha}. Paga para recuperar el acceso al panel.`
      : "Tu suscripción no está activa. Paga para acceder al panel.",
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
  const { titulo, detalle } = describirEstado(estado, negocio.fechaVencimiento);
  const alDia = estado.acceso === "total";

  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="font-display text-4xl">Suscripción</h1>

      <Card className="border-white/10 bg-[#161616]">
        <CardHeader>
          <CardTitle>Estado</CardTitle>
        </CardHeader>
        <CardContent className="space-y-1">
          <p className={`font-display text-3xl ${alDia ? "text-gold" : "text-red-400"}`}>{titulo}</p>
          <p className="text-sm text-white/60">{detalle}</p>
        </CardContent>
      </Card>

      {planes.length === 0 ? (
        <p className="text-sm text-white/60">No hay planes disponibles en este momento.</p>
      ) : (
        planes.map((plan) => (
          <Card key={plan.id} className="border-white/10 bg-[#161616]">
            <CardHeader>
              <CardTitle>{plan.nombre}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="font-display text-3xl text-gold">{formatCOP(Number(plan.precio))}</p>
                <p className="text-sm text-white/60">Cada {plan.duracionDias} días · Acceso completo</p>
              </div>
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

      <Card className="border-white/10 bg-[#161616]">
        <CardHeader>
          <CardTitle>Pagos recientes</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          {pagos.length === 0 ? (
            <p className="text-white/60">Todavía no hay pagos registrados.</p>
          ) : (
            pagos.map((pago) => (
              <p key={pago.id} className="flex justify-between gap-4">
                <span>{FECHA_BOGOTA.format(pago.createdAt)}</span>
                <span>
                  {formatCOP(Number(pago.monto))} · {ESTADO_PAGO_LABEL[pago.estado ?? ""] ?? pago.estado ?? "—"}
                </span>
              </p>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}

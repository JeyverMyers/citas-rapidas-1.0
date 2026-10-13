import { EstadoSuscripcion, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { WOMPI_CURRENCY, type WompiTransaction } from "@/lib/wompi";

/** Días después del vencimiento en que el negocio conserva acceso total (decisión del 2026-10-13). */
export const DIAS_DE_GRACIA = 5;
const MS_POR_DIA = 24 * 60 * 60 * 1000;

// Un pago aprobado solo reactiva estados que dependen del pago. Los que fija el super-admin
// a mano (pausada, suspendida, cancelada) no se revierten por pagar.
const ESTADOS_QUE_EL_PAGO_ACTIVA: EstadoSuscripcion[] = ["pendiente", "activa", "vencida"];

export type ResultadoPago =
  | "activada" // pago aprobado: suscripción activa y vencimiento extendido
  | "registrado" // evento guardado sin activar (rechazado, anulado, error o ya activa)
  | "duplicado" // el mismo evento ya se había procesado
  | "referencia_desconocida" // la referencia no es de una suscripción nuestra
  | "monto_invalido"; // aprobado, pero el monto o la moneda no coinciden con el plan

export function precioEnCentavos(precio: Prisma.Decimal | number | string): number {
  return Math.round(Number(precio) * 100);
}

/**
 * Aplica una transacción de Wompi YA VERIFICADA (checksum del evento + re-consulta al API).
 * Idempotente: `Pago.wompiEventId` es único, así que el mismo evento no extiende dos veces.
 * La renovación se suma al vencimiento vigente; si ya venció, cuenta desde `ahora`.
 */
export async function aplicarTransaccionWompi(
  tx: WompiTransaction,
  payload: Prisma.InputJsonValue,
  ahora: Date = new Date(),
): Promise<ResultadoPago> {
  if (tx.status === "PENDING") return "registrado";

  const suscripcion = await prisma.suscripcion.findUnique({
    where: { wompiReference: tx.reference },
    include: { plan: true, negocio: { select: { estadoSuscripcion: true, fechaVencimiento: true } } },
  });
  if (!suscripcion) return "referencia_desconocida";

  const montoCorrecto =
    tx.currency === WOMPI_CURRENCY && tx.amount_in_cents === precioEnCentavos(suscripcion.plan.precio);
  if (tx.status === "APPROVED" && !montoCorrecto) return "monto_invalido";

  try {
    return await prisma.$transaction(async (db) => {
      // Primero el Pago: si el evento es repetido, el unique corta toda la transacción.
      await db.pago.create({
        data: {
          negocioId: suscripcion.negocioId,
          suscripcionId: suscripcion.id,
          wompiEventId: `${tx.id}:${tx.status}`,
          monto: tx.amount_in_cents / 100,
          metodo: "wompi",
          estado: tx.status,
          referencia: tx.id,
          payload,
        },
      });

      if (tx.status !== "APPROVED") {
        if (suscripcion.estado === "pendiente") {
          await db.suscripcion.update({
            where: { id: suscripcion.id },
            data: { estado: "cancelada", wompiTransactionId: tx.id },
          });
        }
        return "registrado";
      }
      if (suscripcion.estado === "activa") return "registrado";

      const vigenteHasta = suscripcion.negocio.fechaVencimiento;
      const inicio = vigenteHasta && vigenteHasta > ahora ? vigenteHasta : ahora;
      const fin = new Date(inicio.getTime() + suscripcion.plan.duracionDias * MS_POR_DIA);
      const estadoActual = suscripcion.negocio.estadoSuscripcion;

      await db.suscripcion.update({
        where: { id: suscripcion.id },
        data: {
          estado: "activa",
          wompiTransactionId: tx.id,
          fechaInicio: inicio,
          fechaFin: fin,
          montoPagado: tx.amount_in_cents / 100,
          metodoPago: tx.payment_method_type ?? null,
        },
      });
      await db.negocio.update({
        where: { id: suscripcion.negocioId },
        data: {
          suscripcionActivaId: suscripcion.id,
          fechaVencimiento: fin,
          estadoSuscripcion: ESTADOS_QUE_EL_PAGO_ACTIVA.includes(estadoActual) ? "activa" : estadoActual,
        },
      });
      return "activada";
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") return "duplicado";
    throw error;
  }
}

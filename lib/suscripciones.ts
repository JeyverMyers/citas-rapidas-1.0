import { EstadoSuscripcion, Prisma } from "@prisma/client";
import { ESTADOS_SUSCRIPCION_BLOQUEADOS } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { WOMPI_CURRENCY, type WompiTransaction } from "@/lib/wompi";

/** Días después del vencimiento en que el negocio conserva acceso total (decisión del 2026-10-13). */
export const DIAS_DE_GRACIA = 5;
const MS_POR_DIA = 24 * 60 * 60 * 1000;

// Un pago aprobado solo reactiva estados que dependen del pago. Los que fija el super-admin
// a mano (pausada, suspendida, cancelada) no se revierten por pagar.
const ESTADOS_QUE_EL_PAGO_ACTIVA: EstadoSuscripcion[] = ["pendiente", "activa", "vencida"];

/** D-78: estado de un `Pago` aprobado por Wompi cuyo monto o moneda no coinciden con el plan. */
export const ESTADO_PAGO_MONTO_INVALIDO = "MONTO_INVALIDO";

export type ResultadoPago =
  | "activada" // pago aprobado: suscripción activa y vencimiento extendido
  | "registrado" // evento guardado sin activar (rechazado, anulado, error o ya activa)
  | "duplicado" // el mismo evento ya se había procesado
  | "referencia_desconocida" // la referencia no es de una suscripción nuestra
  | "monto_invalido"; // aprobado, pero el monto o la moneda no coinciden con el plan

export type AccesoSuscripcion =
  | "total" // suscripción al día
  | "total_con_aviso" // vencida, dentro de los días de gracia: todo funciona + banner "renovar"
  | "solo_pago" // vencida y sin gracia: solo la pantalla de suscripción
  | "bloqueado"; // pausada, suspendida o cancelada por el super-admin

export interface EstadoAcceso {
  acceso: AccesoSuscripcion;
  /** Días de gracia que quedan; solo tiene valor en "total_con_aviso". */
  diasDeGraciaRestantes: number | null;
}

/**
 * Qué puede hacer un negocio según su suscripción (Fase 7.4). Función pura.
 * Vencida = estado "vencida" o fecha de vencimiento pasada (hasta que exista el job de 7.5,
 * la fecha es la fuente de verdad). Día 1 a 5 después del vencimiento: gracia; día 6+: solo pago.
 * Sin fecha de vencimiento no hay desde cuándo contar la gracia: una "vencida" sin fecha va a solo pago.
 */
export function getAccesoSuscripcion(
  negocio: { estadoSuscripcion: EstadoSuscripcion; fechaVencimiento: Date | null },
  ahora: Date = new Date(),
): EstadoAcceso {
  const { estadoSuscripcion, fechaVencimiento } = negocio;
  if (ESTADOS_SUSCRIPCION_BLOQUEADOS.includes(estadoSuscripcion)) {
    return { acceso: "bloqueado", diasDeGraciaRestantes: null };
  }
  if (estadoSuscripcion === "pendiente") {
    return { acceso: "solo_pago", diasDeGraciaRestantes: null };
  }

  const fechaPasada = fechaVencimiento !== null && ahora > fechaVencimiento;
  if (estadoSuscripcion !== "vencida" && !fechaPasada) {
    return { acceso: "total", diasDeGraciaRestantes: null };
  }
  if (fechaVencimiento === null) {
    return { acceso: "solo_pago", diasDeGraciaRestantes: null };
  }

  const diasVencido = Math.max(0, Math.floor((ahora.getTime() - fechaVencimiento.getTime()) / MS_POR_DIA));
  return diasVencido < DIAS_DE_GRACIA
    ? { acceso: "total_con_aviso", diasDeGraciaRestantes: DIAS_DE_GRACIA - diasVencido }
    : { acceso: "solo_pago", diasDeGraciaRestantes: null };
}

/** ¿El negocio puede mostrar su página pública y recibir reservas? (Fase 7.4) */
export function negocioAtiendePublico(
  negocio: { activo: boolean; estadoSuscripcion: EstadoSuscripcion; fechaVencimiento: Date | null },
  ahora: Date = new Date(),
): boolean {
  if (!negocio.activo) return false;
  const { acceso } = getAccesoSuscripcion(negocio, ahora);
  return acceso === "total" || acceso === "total_con_aviso";
}

/**
 * Periodo que cubre una renovación (D-85): se suma al vencimiento vigente; si ya venció (o no
 * hay fecha), cuenta desde `ahora`. Función pura: la usan el pago y la pantalla de suscripción.
 */
export function calcularPeriodoRenovacion(
  vigenteHasta: Date | null,
  duracionDias: number,
  ahora: Date = new Date(),
): { inicio: Date; fin: Date } {
  const inicio = vigenteHasta && vigenteHasta > ahora ? vigenteHasta : ahora;
  return { inicio, fin: new Date(inicio.getTime() + duracionDias * MS_POR_DIA) };
}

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
    include: { plan: true },
  });
  if (!suscripcion) return "referencia_desconocida";

  const montoCorrecto =
    tx.currency === WOMPI_CURRENCY && tx.amount_in_cents === precioEnCentavos(suscripcion.plan.precio);
  if (tx.status === "APPROVED" && !montoCorrecto) {
    // D-78: el dinero se cobró pero no coincide con el plan: queda registrado para conciliar,
    // sin activar nada. Un evento repetido choca con el wompiEventId único y se ignora.
    try {
      await prisma.pago.create({
        data: {
          negocioId: suscripcion.negocioId,
          suscripcionId: suscripcion.id,
          wompiEventId: `${tx.id}:${tx.status}`,
          monto: tx.amount_in_cents / 100,
          metodo: "wompi",
          estado: ESTADO_PAGO_MONTO_INVALIDO,
          referencia: tx.id,
          payload,
        },
      });
    } catch (error) {
      if (!(error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002")) throw error;
    }
    return "monto_invalido";
  }

  try {
    return await prisma.$transaction(async (db) => {
      // D-77: dos pagos del mismo negocio aplicados a la vez leerían el mismo vencimiento y uno
      // pisaría al otro. El candado serializa los pagos del negocio; va antes de cualquier
      // escritura (el INSERT del Pago ya bloquea la fila del Negocio) para no causar deadlocks.
      await db.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`renovacion:${suscripcion.negocioId}`}))`;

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

      // Se lee adentro, con el candado tomado: el valor de afuera puede estar viejo.
      const negocio = await db.negocio.findUniqueOrThrow({
        where: { id: suscripcion.negocioId },
        select: { estadoSuscripcion: true, fechaVencimiento: true },
      });

      const { inicio, fin } = calcularPeriodoRenovacion(negocio.fechaVencimiento, suscripcion.plan.duracionDias, ahora);
      const estadoActual = negocio.estadoSuscripcion;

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
    }, { timeout: 15_000 });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") return "duplicado";
    throw error;
  }
}

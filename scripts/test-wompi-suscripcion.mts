// test-wompi-suscripcion.mts — Lógica de activación de suscripciones (Fase 7.2)
// Llama a aplicarTransaccionWompi() con transacciones simuladas sobre un negocio temporal.
// No llama a Wompi ni usa las llaves. Crea datos con prefijo test-wompi- y los borra.
//
// Uso:  npx tsx --tsconfig tsconfig.json scripts/test-wompi-suscripcion.mts
import { randomBytes } from "node:crypto";
import { PrismaClient } from "@prisma/client";
import { exigirBaseDeDesarrollo } from "./guardia-db.mts";

// D-118: abortar antes de cualquier consulta si la base no es de desarrollo.
exigirBaseDeDesarrollo();
const mod = await import("../lib/suscripciones.ts");
const { aplicarTransaccionWompi, precioEnCentavos } = (mod.default ?? mod) as typeof import("../lib/suscripciones");

const PREFIX = "test-wompi-";
const DIA_MS = 24 * 60 * 60 * 1000;
const T0 = new Date("2030-01-01T00:00:00.000Z");
const prisma = new PrismaClient();

async function cleanup() {
  const negocios = await prisma.negocio.findMany({ where: { slug: { startsWith: PREFIX } }, select: { id: true } });
  const ids = negocios.map((n) => n.id);
  if (ids.length > 0) {
    await prisma.pago.deleteMany({ where: { negocioId: { in: ids } } });
    await prisma.suscripcion.deleteMany({ where: { negocioId: { in: ids } } });
    await prisma.negocio.deleteMany({ where: { id: { in: ids } } });
  }
  await prisma.planSuscripcion.deleteMany({ where: { nombre: { startsWith: PREFIX } } });
  return ids.length;
}

const results: { caso: string; esperado: string | number; obtenido: string | number; ok: boolean }[] = [];
const record = (caso: string, esperado: string | number, obtenido: string | number) =>
  results.push({ caso, esperado, obtenido, ok: esperado === obtenido });

let exitCode = 1;
try {
  await cleanup();
  const suffix = randomBytes(4).toString("hex");
  const plan = await prisma.planSuscripcion.create({ data: { nombre: `${PREFIX}plan-${suffix}`, precio: 34900, duracionDias: 30 } });
  const negocio = await prisma.negocio.create({
    data: { slug: `${PREFIX}${suffix}`, nombre: "Negocio wompi", estadoSuscripcion: "vencida" },
  });
  const monto = precioEnCentavos(plan.precio);

  let seq = 0;
  const nuevaSuscripcion = () =>
    prisma.suscripcion.create({
      data: { negocioId: negocio.id, planId: plan.id, wompiReference: `test_${suffix}_${(seq += 1)}` },
    });
  const tx = (reference: string, status: "PENDING" | "APPROVED" | "DECLINED", amount = monto) => ({
    // El monto va en el id: en Wompi, un pago con otro monto es otra transacción (D-78).
    id: `tx-${suffix}-${reference}-${status}-${amount}`,
    reference,
    status,
    amount_in_cents: amount,
    currency: "COP",
    payment_method_type: "CARD",
  });
  const estadoNegocio = () => prisma.negocio.findUniqueOrThrow({ where: { id: negocio.id } });
  const iso = (d: Date | null) => d?.toISOString() ?? "null";
  const payload = { simulado: true };

  record("Referencia desconocida", "referencia_desconocida", await aplicarTransaccionWompi(tx("no-existe", "APPROVED"), payload, T0));

  const s1 = await nuevaSuscripcion();
  record("Aprobado con monto alterado", "monto_invalido", await aplicarTransaccionWompi(tx(s1.wompiReference, "APPROVED", 100), payload, T0));
  // D-78: el cobro queda registrado para conciliar, sin activar nada.
  const enRevision = await prisma.pago.findMany({ where: { negocioId: negocio.id }, select: { estado: true } });
  record("  → queda 1 pago registrado", 1, enRevision.length);
  record("  → con estado MONTO_INVALIDO", "MONTO_INVALIDO", enRevision[0]?.estado ?? "null");
  record("  → la suscripción no se activó", "pendiente", (await prisma.suscripcion.findUniqueOrThrow({ where: { id: s1.id } })).estado);
  record("  → mismo evento otra vez", "monto_invalido", await aplicarTransaccionWompi(tx(s1.wompiReference, "APPROVED", 100), payload, T0));
  record("  → sigue habiendo 1 solo pago", 1, await prisma.pago.count({ where: { negocioId: negocio.id } }));
  record("  → el negocio sigue vencido", "vencida", (await estadoNegocio()).estadoSuscripcion);

  record("Pendiente: no activa", "registrado", await aplicarTransaccionWompi(tx(s1.wompiReference, "PENDING"), payload, T0));

  record("Aprobado con monto correcto", "activada", await aplicarTransaccionWompi(tx(s1.wompiReference, "APPROVED"), payload, T0));
  let n = await estadoNegocio();
  record("  → negocio activo", "activa", n.estadoSuscripcion);
  record("  → vence a los 30 días", iso(new Date(T0.getTime() + 30 * DIA_MS)), iso(n.fechaVencimiento));
  record("  → suscripción activa enlazada", s1.id, n.suscripcionActivaId ?? "null");

  record("Mismo evento otra vez", "duplicado", await aplicarTransaccionWompi(tx(s1.wompiReference, "APPROVED"), payload, T0));
  n = await estadoNegocio();
  record("  → el vencimiento no se extendió dos veces", iso(new Date(T0.getTime() + 30 * DIA_MS)), iso(n.fechaVencimiento));
  record("  → un solo pago aprobado registrado", 1, await prisma.pago.count({ where: { negocioId: negocio.id, estado: "APPROVED" } }));

  const s2 = await nuevaSuscripcion();
  record("Rechazado", "registrado", await aplicarTransaccionWompi(tx(s2.wompiReference, "DECLINED"), payload, T0));
  record("  → ese intento queda cancelado", "cancelada", (await prisma.suscripcion.findUniqueOrThrow({ where: { id: s2.id } })).estado);
  record("  → el negocio sigue activo", "activa", (await estadoNegocio()).estadoSuscripcion);

  const s3 = await nuevaSuscripcion();
  const unDiaDespues = new Date(T0.getTime() + DIA_MS);
  record("Renovación anticipada", "activada", await aplicarTransaccionWompi(tx(s3.wompiReference, "APPROVED"), payload, unDiaDespues));
  record("  → se suma al vencimiento vigente (60 días)", iso(new Date(T0.getTime() + 60 * DIA_MS)), iso((await estadoNegocio()).fechaVencimiento));

  // D-77: dos pagos distintos del mismo negocio aplicados a la vez deben sumar los dos periodos.
  const [s5, s6] = [await nuevaSuscripcion(), await nuevaSuscripcion()];
  const simultaneos = await Promise.all([
    aplicarTransaccionWompi(tx(s5.wompiReference, "APPROVED"), payload, unDiaDespues),
    aplicarTransaccionWompi(tx(s6.wompiReference, "APPROVED"), payload, unDiaDespues),
  ]);
  record("Dos pagos aprobados a la vez", "activada,activada", simultaneos.join(","));
  record("  → se suman los dos periodos (120 días)", iso(new Date(T0.getTime() + 120 * DIA_MS)), iso((await estadoNegocio()).fechaVencimiento));

  // D-119: con la base lenta, el pago espera adentro de su transacción. Otra transacción retiene el
  // candado de renovación del negocio 7 s: con el timeout por defecto de Prisma (5 s) el pago fallaba.
  const s7 = await nuevaSuscripcion();
  const retencion = prisma.$transaction(
    async (t) => {
      await t.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`renovacion:${negocio.id}`}))`;
      await t.$executeRaw`SELECT pg_sleep(7)`;
    },
    { timeout: 20_000 },
  );
  await new Promise((r) => setTimeout(r, 1000)); // que la retención tome el candado primero
  const conEspera = await aplicarTransaccionWompi(tx(s7.wompiReference, "APPROVED"), payload, unDiaDespues).catch(
    (error: unknown) => `error: ${error instanceof Error ? error.message.slice(0, 60) : String(error)}`,
  );
  await retencion;
  record("Pago que espera 7 s el candado (D-119)", "activada", conEspera);
  record("  → suma su periodo (150 días)", iso(new Date(T0.getTime() + 150 * DIA_MS)), iso((await estadoNegocio()).fechaVencimiento));

  await prisma.negocio.update({ where: { id: negocio.id }, data: { estadoSuscripcion: "pausada" } });
  const s4 = await nuevaSuscripcion();
  record("Pago de un negocio pausado por el super-admin", "activada", await aplicarTransaccionWompi(tx(s4.wompiReference, "APPROVED"), payload, unDiaDespues));
  record("  → sigue pausado (pagar no levanta la pausa)", "pausada", (await estadoNegocio()).estadoSuscripcion);

  console.table(results);
  const fallidos = results.filter((r) => !r.ok);
  console.log(fallidos.length === 0 ? `PRUEBA OK — ${results.length} casos` : `PRUEBA FALLIDA — ${fallidos.length} de ${results.length} casos`);
  exitCode = fallidos.length === 0 ? 0 : 1;
} catch (error) {
  console.error("❌ Error:", error instanceof Error ? error.message : error);
} finally {
  const borrados = await cleanup().catch((error) => {
    console.error("❌ Falló la limpieza; revisar datos test-wompi-* a mano:", error);
    return 0;
  });
  console.log(`Limpieza final: ${borrados} negocio(s) de prueba borrado(s).`);
  await prisma.$disconnect();
  process.exitCode = exitCode;
}

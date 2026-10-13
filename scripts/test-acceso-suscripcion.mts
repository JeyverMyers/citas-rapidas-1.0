// test-acceso-suscripcion.mts — Regla de acceso según la suscripción (Fase 7.4)
// Función pura: no lee ni escribe en la DB y no necesita "npm run dev".
//
// Uso:  npx tsx --tsconfig tsconfig.json scripts/test-acceso-suscripcion.mts
const mod = await import("../lib/suscripciones.ts");
const { getAccesoSuscripcion, DIAS_DE_GRACIA } = (mod.default ?? mod) as typeof import("../lib/suscripciones");

const DIA_MS = 24 * 60 * 60 * 1000;
const VENCE = new Date("2030-01-10T00:00:00.000Z");
const dias = (n: number) => new Date(VENCE.getTime() + n * DIA_MS);

const results: { caso: string; esperado: string; obtenido: string; ok: boolean }[] = [];
const check = (
  caso: string,
  esperado: string,
  estadoSuscripcion: Parameters<typeof getAccesoSuscripcion>[0]["estadoSuscripcion"],
  fechaVencimiento: Date | null,
  ahora: Date,
) => {
  const r = getAccesoSuscripcion({ estadoSuscripcion, fechaVencimiento }, ahora);
  const obtenido = r.diasDeGraciaRestantes === null ? r.acceso : `${r.acceso} (${r.diasDeGraciaRestantes})`;
  results.push({ caso, esperado, obtenido, ok: esperado === obtenido });
};

check("Activa, vence en 10 días", "total", "activa", VENCE, dias(-10));
check("Activa, sin fecha de vencimiento", "total", "activa", null, dias(0));
check("Activa, justo en el instante de vencer", "total", "activa", VENCE, dias(0));
check("Activa con fecha pasada hace 1 hora (día 1)", "total_con_aviso (5)", "activa", VENCE, new Date(VENCE.getTime() + 60 * 60 * 1000));
check("Vencida, día 1", "total_con_aviso (5)", "vencida", VENCE, dias(0.5));
check("Vencida, día 3", "total_con_aviso (3)", "vencida", VENCE, dias(2.5));
check("Vencida, día 5 (último de gracia)", "total_con_aviso (1)", "vencida", VENCE, dias(4.9));
check("Vencida, día 6", "solo_pago", "vencida", VENCE, dias(5));
check("Vencida, día 30", "solo_pago", "vencida", VENCE, dias(29));
check("Vencida sin fecha de vencimiento", "solo_pago", "vencida", null, dias(0));
check("Marcada vencida a mano con fecha futura", `total_con_aviso (${DIAS_DE_GRACIA})`, "vencida", VENCE, dias(-3));
check("Pendiente (nunca pagó)", "solo_pago", "pendiente", null, dias(0));
check("Pausada", "bloqueado", "pausada", VENCE, dias(-10));
check("Suspendida", "bloqueado", "suspendida", VENCE, dias(-10));
check("Cancelada", "bloqueado", "cancelada", null, dias(0));
check("Pausada y además vencida hace 30 días", "bloqueado", "pausada", VENCE, dias(30));

console.table(results);
const fallidos = results.filter((r) => !r.ok);
console.log(fallidos.length === 0 ? `PRUEBA OK — ${results.length} casos` : `PRUEBA FALLIDA — ${fallidos.length} de ${results.length} casos`);
process.exitCode = fallidos.length === 0 ? 0 : 1;

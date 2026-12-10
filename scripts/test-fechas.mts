// test-fechas.mts — Fechas de citas sin depender de la zona horaria del servidor (D-106).
// Función pura: no usa DB ni red. Correrla con el servidor en UTC y en Bogotá; debe dar lo mismo:
//   TZ=UTC npx tsx --tsconfig tsconfig.json scripts/test-fechas.mts
//   TZ=America/Bogota npx tsx --tsconfig tsconfig.json scripts/test-fechas.mts
const mod = await import("../lib/utils.ts");
const { formatFechaDB, formatInstanteBogota, hoyEnBogota, instanteCita, minutoMinimoReservable } = (mod.default ?? mod) as typeof import("../lib/utils");

const results: { caso: string; esperado: string; obtenido: string; ok: boolean }[] = [];
const record = (caso: string, esperado: string, obtenido: string) =>
  results.push({ caso, esperado, obtenido, ok: esperado === obtenido });

// Una cita del 14/10/2026 se guarda como DATE = medianoche UTC (igual que POST /api/citas).
const fecha = new Date("2026-10-14T00:00:00.000Z");

record("Cita 09:00 → instante 09:00 de Bogotá", "2026-10-14T14:00:00.000Z", instanteCita(fecha, 9 * 60).toISOString());
record("Cita 18:30 → instante 18:30 de Bogotá", "2026-10-14T23:30:00.000Z", instanteCita(fecha, 18 * 60 + 30).toISOString());
record("Cita 19:15 → sigue siendo el 14 en Bogotá", "2026-10-15T00:15:00.000Z", instanteCita(fecha, 19 * 60 + 15).toISOString());
record("Fecha DATE se muestra el mismo día", "14/10/2026", formatFechaDB(fecha));
record("Fecha DATE como texto ISO también", "14/10/2026", formatFechaDB("2026-10-14T00:00:00.000Z"));
record("Hoy: 23:00 de Bogotá sigue siendo hoy", "2026-10-14", hoyEnBogota(new Date("2026-10-15T04:00:00.000Z")));
// Hora mínima reservable: hoy desde la hora actual de Bogotá, días futuros desde 0, pasados nunca.
const a14h = new Date("2026-10-14T19:00:00.000Z"); // 14:00 en Bogotá
record("Hoy a las 2 p. m.: se reserva desde las 14:00", "840", String(minutoMinimoReservable("2026-10-14", a14h)));
record("Mañana: se reserva desde las 00:00", "0", String(minutoMinimoReservable("2026-10-15", a14h)));
record("Ayer: no se reserva", "Infinity", String(minutoMinimoReservable("2026-10-13", a14h)));
record("23:30 de Bogotá (04:30 UTC del día siguiente) sigue siendo hoy", "1410", String(minutoMinimoReservable("2026-10-14", new Date("2026-10-15T04:30:00.000Z"))));
record("Hoy: 00:30 de Bogotá ya es el día nuevo", "2026-10-15", hoyEnBogota(new Date("2026-10-15T05:30:00.000Z")));
record("Instante (última visita) a las 21:00 de Bogotá", "14/10/2026", formatInstanteBogota(new Date("2026-10-15T02:00:00.000Z")));

console.log(`Zona del proceso: ${Intl.DateTimeFormat().resolvedOptions().timeZone}`);
console.table(results);
const fallidos = results.filter((r) => !r.ok);
console.log(fallidos.length === 0 ? `PRUEBA OK — ${results.length} casos` : `PRUEBA FALLIDA — ${fallidos.length} de ${results.length} casos`);
process.exitCode = fallidos.length === 0 ? 0 : 1;

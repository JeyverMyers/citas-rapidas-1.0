// test-sesion-password.mts — D-132: una sesión iniciada antes del último cambio de contraseña ya no vale.
// Prueba pura, no toca la base.
// Uso: npx tsx --tsconfig tsconfig.json scripts/test-sesion-password.mts
import { sesionAnteriorAlCambio } from "@/lib/tenant";

const T = 1_800_000_000_000;
const casos: [string, boolean, boolean][] = [
  ["Nunca cambió la contraseña: la sesión vale", sesionAnteriorAlCambio(T, null), false],
  ["Sesión vieja sin authAt y nunca cambió: vale", sesionAnteriorAlCambio(undefined, null), false],
  ["Sesión iniciada antes del cambio: cae", sesionAnteriorAlCambio(T - 1, new Date(T)), true],
  ["Sesión iniciada después del cambio: vale", sesionAnteriorAlCambio(T + 1, new Date(T)), false],
  ["Sesión iniciada en el mismo milisegundo del cambio: vale", sesionAnteriorAlCambio(T, new Date(T)), false],
  ["Sesión vieja sin authAt y la contraseña cambió: cae", sesionAnteriorAlCambio(undefined, new Date(T)), true],
];

console.table(casos.map(([caso, obtenido, esperado]) => ({ caso, esperado, obtenido, ok: obtenido === esperado })));
const fallos = casos.filter(([, obtenido, esperado]) => obtenido !== esperado).length;
if (fallos > 0) {
  console.error(`PRUEBA FALLIDA — ${fallos} de ${casos.length}`);
  process.exit(1);
}
console.log(`PRUEBA OK — ${casos.length} casos`);

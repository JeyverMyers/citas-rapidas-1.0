// test-numero-whatsapp.mts — Los teléfonos se guardan como los escribe la gente (3001234567, +57 300…).
// WhatsApp (wa.me y la Cloud API) necesita el número internacional sin "+": 573001234567. No toca la base.
// Uso: npx tsx --tsconfig tsconfig.json scripts/test-numero-whatsapp.mts
import { numeroWhatsapp, whatsappLink } from "@/lib/utils";

const casos: [string, unknown, unknown][] = [
  ["Celular colombiano de 10 dígitos → con 57", numeroWhatsapp("3001234567"), "573001234567"],
  ["Con espacios y guiones", numeroWhatsapp("300 123-4567"), "573001234567"],
  ["Ya trae +57", numeroWhatsapp("+57 300 123 4567"), "573001234567"],
  ["Ya trae 57 sin +", numeroWhatsapp("573001234567"), "573001234567"],
  ["Prefijo internacional 0057", numeroWhatsapp("0057 3001234567"), "573001234567"],
  ["Otro país con + se respeta", numeroWhatsapp("+1 415 555 0100"), "14155550100"],
  ["Fijo de 7 dígitos se deja igual", numeroWhatsapp("6041234"), "6041234"],
  ["Vacío → vacío", numeroWhatsapp(""), ""],
  ["wa.me usa el número internacional", whatsappLink("3001234567", "Hola"), "https://wa.me/573001234567?text=Hola"],
];

console.table(casos.map(([caso, obtenido, esperado]) => ({ caso, esperado, obtenido, ok: obtenido === esperado })));
const fallos = casos.filter(([, obtenido, esperado]) => obtenido !== esperado).length;
if (fallos > 0) {
  console.error(`PRUEBA FALLIDA — ${fallos} de ${casos.length}`);
  process.exit(1);
}
console.log(`PRUEBA OK — ${casos.length} casos`);

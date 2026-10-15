// test-client-ip.mts — IP del cliente para los límites por IP (D-91). Prueba pura, no toca la base.
// Uso: npx tsx --tsconfig tsconfig.json scripts/test-client-ip.mts
import { getClientIp, ipDelRequest } from "@/lib/rate-limit";

const casos: { caso: string; esperado: unknown; obtenido: unknown }[] = [];
const check = (caso: string, esperado: unknown, obtenido: unknown) => casos.push({ caso, esperado, obtenido });

check("Sin header (local) → unknown", "unknown", getClientIp(null));
check("Header vacío → unknown", "unknown", getClientIp(""));
check("Una IP (la que pone el proxy)", "190.1.2.3", getClientIp("190.1.2.3"));
// El proxy agrega la IP real al final: lo que el cliente mande queda a la izquierda.
check("Cliente falsifica: 8.8.8.8 + IP real → la real", "190.1.2.3", getClientIp("8.8.8.8, 190.1.2.3"));
check("Cliente falsifica varias → la real", "190.1.2.3", getClientIp("1.1.1.1, 2.2.2.2,190.1.2.3"));
check("Espacios y comas sobrantes", "190.1.2.3", getClientIp(" 8.8.8.8 ,  190.1.2.3 , "));
// Con un CDN delante (2 saltos), la IP real es la penúltima.
check("2 saltos: real + CDN → la real", "190.1.2.3", getClientIp("8.8.8.8, 190.1.2.3, 151.101.0.1", 2));
check("Menos valores que saltos → el primero", "190.1.2.3", getClientIp("190.1.2.3", 2));
// D-121: en Railway el último valor de x-forwarded-for es un salto interno; la IP real va en x-real-ip.
const railway = new Headers({ "x-forwarded-for": "8.8.8.8, 190.1.2.3, 152.233.23.194", "x-real-ip": "190.1.2.3" });
check("Railway: confía en x-real-ip", "190.1.2.3", ipDelRequest(railway, true));
check("Fuera de Railway: ignora x-real-ip (falsificable)", "152.233.23.194", ipDelRequest(railway, false));
check("Railway sin x-real-ip → x-forwarded-for", "190.1.2.3", ipDelRequest(new Headers({ "x-forwarded-for": "190.1.2.3" }), true));
check("Sin headers → unknown", "unknown", ipDelRequest(new Headers(), true));

const fallos = casos.filter((c) => JSON.stringify(c.esperado) !== JSON.stringify(c.obtenido));
console.table(casos.map((c) => ({ ...c, ok: !fallos.includes(c) })));
if (fallos.length > 0) {
  console.error(`PRUEBA FALLIDA — ${fallos.length} de ${casos.length}`);
  process.exitCode = 1;
} else {
  console.log(`PRUEBA OK — ${casos.length} casos`);
}

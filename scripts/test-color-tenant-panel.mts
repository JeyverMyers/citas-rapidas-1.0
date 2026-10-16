// test-color-tenant-panel.mts — D-57 Sesión 1: color del negocio en el panel "Dovetail".
// Regla (opción B, decisión del usuario 2026-10-16): el color del negocio se usa tal cual si contrasta
// ≥ 3:1 con la tarjeta (#1e1e1e); si no, se aclara con blanco hasta llegar (conserva su tono). Solo si es
// nulo o inválido se usa el acento cornflower. Prueba pura, no toca la base.
// Uso: npx tsx --tsconfig tsconfig.json scripts/test-color-tenant-panel.mts
import { contraste } from "@/lib/color";
import { colorTenantPanel, colorTenantTextoSobre } from "@/lib/panel-tenant";

const CORNFLOWER = "#6798ff";
const TARJETA = "#1e1e1e";
const casos: { caso: string; esperado: unknown; obtenido: unknown }[] = [];
const check = (caso: string, esperado: unknown, obtenido: unknown) => casos.push({ caso, esperado, obtenido });

check("Nulo → cornflower", CORNFLOWER, colorTenantPanel(null));
check("Inválido (\"rojo\") → cornflower", CORNFLOWER, colorTenantPanel("rojo"));
check("Formato corto #abc → cornflower", CORNFLOWER, colorTenantPanel("#abc"));
// Colores que no llegan a 3:1: se aclaran (no se reemplazan por cornflower).
const tono = (hex: string) => [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16));
const zebulum = colorTenantPanel("#a80000"); // #a80000 da 2,11:1 contra la tarjeta
const [zr, zg, zb] = tono(zebulum);
check(`Rojo #a80000 → aclarado (${zebulum}), no cornflower`, true, zebulum !== CORNFLOWER && zebulum !== "#a80000");
check(`Rojo aclarado llega a 3:1 (${contraste(zebulum, TARJETA).toFixed(2)}:1)`, true, contraste(zebulum, TARJETA) >= 3);
check("Rojo aclarado sigue siendo rojo (R domina y G = B)", true, zr > zg && zg === zb);
const casiNegro = colorTenantPanel("#0a0a0a");
check(`Muy oscuro #0a0a0a → gris aclarado (${casiNegro}) ≥ 3:1`, true, casiNegro !== CORNFLOWER && contraste(casiNegro, TARJETA) >= 3);
const negro = colorTenantPanel("#000000");
check(`Negro #000000 → gris aclarado (${negro}) ≥ 3:1`, true, negro !== CORNFLOWER && contraste(negro, TARJETA) >= 3);
const azulOscuro = colorTenantPanel("#1d3a63");
const [ar, ag, ab] = tono(azulOscuro);
check(`Azul oscuro #1d3a63 → aclarado (${azulOscuro}), sigue azul`, true, ab > ag && ag > ar && contraste(azulOscuro, TARJETA) >= 3);
check("Dorado #C5A880 (7,4:1) → se conserva", "#C5A880", colorTenantPanel("#C5A880"));
check("Gris #808080 (4,2:1) → se conserva", "#808080", colorTenantPanel("#808080"));
check("Blanco #ffffff → se conserva", "#ffffff", colorTenantPanel("#ffffff"));

// Texto sobre el color (avatar, insignia): blanco o negro, el de más contraste; siempre ≥ 4,5:1.
check("Texto sobre dorado → negro", "#000000", colorTenantTextoSobre("#C5A880"));
check("Texto sobre #a80000 → blanco", "#ffffff", colorTenantTextoSobre("#a80000"));
check("Texto sobre cornflower → negro", "#000000", colorTenantTextoSobre(CORNFLOWER));
check("Texto sobre valor inválido → el de cornflower", "#000000", colorTenantTextoSobre("rojo"));

let peorTexto = 21;
let regla = true;
for (let r = 0; r < 16; r++) for (let g = 0; g < 16; g++) for (let b = 0; b < 16; b++) {
  const hex = `#${[r, g, b].map((v) => (v * 17).toString(16).padStart(2, "0")).join("")}`;
  const usado = colorTenantPanel(hex);
  if (contraste(usado, TARJETA) < 3) regla = false;
  peorTexto = Math.min(peorTexto, contraste(usado, colorTenantTextoSobre(usado)));
}
check("Barrido 4.096: el color usado siempre ≥ 3:1 con la tarjeta", true, regla);
check("Barrido 4.096: el texto encima siempre ≥ 4,5:1", true, peorTexto >= 4.5);

const fallos = casos.filter((c) => JSON.stringify(c.esperado) !== JSON.stringify(c.obtenido));
console.table(casos.map((c) => ({ ...c, ok: !fallos.includes(c) })));
if (fallos.length > 0) {
  console.error(`PRUEBA FALLIDA — ${fallos.length} de ${casos.length}`);
  process.exitCode = 1;
} else {
  console.log(`PRUEBA OK — ${casos.length} casos`);
}

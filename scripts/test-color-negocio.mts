// test-color-negocio.mts — Fase 1.5 (opción A): en el mundo claro el color del negocio es superficie,
// nunca texto; el texto encima se elige por luminancia. Prueba pura, no toca la base.
// Uso: npx tsx --tsconfig tsconfig.json scripts/test-color-negocio.mts
import { colorNegocio } from "@/components/booking/color-negocio";
import { contraste } from "@/lib/color";

const casos: { caso: string; esperado: unknown; obtenido: unknown }[] = [];
const check = (caso: string, esperado: unknown, obtenido: unknown) => casos.push({ caso, esperado, obtenido });

const dorado = colorNegocio("#C5A880");
check("Dorado por defecto → texto tinta", "#121722", dorado.texto);
check("Dorado: texto encima ≥ 4,5:1", true, contraste(dorado.fondo, dorado.texto) >= 4.5);
const rojo = colorNegocio("#a80000");
check("Rojo de Zebulum → texto blanco", "#ffffff", rojo.texto);
check("Rojo: texto encima ≥ 4,5:1", true, contraste(rojo.fondo, rojo.texto) >= 4.5);
check("Valor inválido → dorado por defecto", "#C5A880", colorNegocio("rojo").fondo);
check("Vacío → dorado por defecto", "#C5A880", colorNegocio("").fondo);
check("Contraste blanco/negro = 21", 21, Math.round(contraste("#ffffff", "#000000")));

// Barrido de 4.096 colores (#RGB con pasos de 17): ninguno deja el texto por debajo de AA.
let peor = 21;
for (let r = 0; r < 16; r++) for (let g = 0; g < 16; g++) for (let b = 0; b < 16; b++) {
  const hex = `#${[r, g, b].map((v) => (v * 17).toString(16).padStart(2, "0")).join("")}`;
  const c = colorNegocio(hex);
  peor = Math.min(peor, contraste(c.fondo, c.texto));
}
check("Barrido 4.096 colores: el peor caso ≥ 4,5:1", true, peor >= 4.5);

const fallos = casos.filter((c) => JSON.stringify(c.esperado) !== JSON.stringify(c.obtenido));
console.table(casos.map((c) => ({ ...c, ok: !fallos.includes(c) })));
console.log(`Peor contraste del barrido: ${peor.toFixed(2)}:1`);
if (fallos.length > 0) {
  console.error(`PRUEBA FALLIDA — ${fallos.length} de ${casos.length}`);
  process.exitCode = 1;
} else {
  console.log(`PRUEBA OK — ${casos.length} casos`);
}

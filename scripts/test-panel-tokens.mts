// test-panel-tokens.mts — D-57 Sesión 1: contrastes WCAG de los tokens del panel "Dovetail".
// Lee los --pd-* de app/globals.css (fuente única) y mide lo que usan los componentes base.
// Prueba pura, no toca la base. Uso: npx tsx --tsconfig tsconfig.json scripts/test-panel-tokens.mts
import { readFileSync } from "node:fs";

function luminancia(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = Number.parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contraste(a: string, b: string): number {
  const [claro, oscuro] = [luminancia(a), luminancia(b)].sort((x, y) => y - x);
  return (claro + 0.05) / (oscuro + 0.05);
}

const css = readFileSync("app/globals.css", "utf8");
const bloque = css.match(/\.panel-dovetail\s*\{([\s\S]*?)\n\}/)?.[1] ?? "";
const token = (nombre: string) => bloque.match(new RegExp(`--pd-${nombre}:\\s*(#[0-9a-fA-F]{6})`))?.[1] ?? "#??????";

const casos: { caso: string; esperado: unknown; obtenido: unknown }[] = [];
const check = (caso: string, minimo: number, a: string, b: string) => {
  const valido = /^#[0-9a-f]{6}$/i.test(a) && /^#[0-9a-f]{6}$/i.test(b);
  const r = valido ? contraste(a, b) : 0;
  casos.push({ caso: `${caso} (${a} / ${b}: ${r.toFixed(2)}:1)`, esperado: `≥ ${minimo}`, obtenido: r >= minimo ? `≥ ${minimo}` : r.toFixed(2) });
};

const canvas = token("canvas");
const card = token("surface-2");
const seccion = token("surface-1");

// Texto (AA 4,5:1)
check("Texto principal sobre canvas", 4.5, token("text-primary"), canvas);
check("Texto secundario sobre canvas", 4.5, token("text-secondary"), canvas);
check("Texto secundario sobre sección", 4.5, token("text-secondary"), seccion);
check("Texto secundario sobre tarjeta", 4.5, token("text-secondary"), card);
check("Texto del botón primario (canvas sobre blanco)", 4.5, canvas, "#ffffff");
check("Texto blanco sobre botón de peligro", 4.5, "#ffffff", token("danger-fill"));
check("Texto de error sobre canvas", 4.5, token("danger"), canvas);
check("Texto de error sobre tarjeta", 4.5, token("danger"), card);
// Componentes no textuales (WCAG 1.4.11, 3:1)
check("D-73: borde de input sobre canvas", 3, token("border-input"), canvas);
check("D-73: borde de input sobre tarjeta", 3, token("border-input"), card);
check("Anillo de foco (acento) sobre canvas", 3, token("accent"), canvas);
check("Anillo de foco (acento) sobre tarjeta", 3, token("accent"), card);
// El borde del botón secundario (#454545) no necesita 3:1: el botón se identifica por su texto.

const fallos = casos.filter((c) => c.esperado !== c.obtenido);
console.table(casos.map((c) => ({ ...c, ok: !fallos.includes(c) })));
if (fallos.length > 0) {
  console.error(`PRUEBA FALLIDA — ${fallos.length} de ${casos.length}`);
  process.exitCode = 1;
} else {
  console.log(`PRUEBA OK — ${casos.length} casos`);
}

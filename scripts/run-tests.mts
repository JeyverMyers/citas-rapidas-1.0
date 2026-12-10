// run-tests.mts — Corre todas las pruebas `scripts/test-*.mts` en orden y resume el resultado.
// Las que usan la base se niegan solas fuera de desarrollo (guardia-db.ts, D-118).
// Uso: npm test            (todas)
//      npm test -- wompi   (solo las que contienen "wompi" en el nombre)
import { readdirSync } from "node:fs";
import { spawnSync } from "node:child_process";

const filtro = process.argv[2] ?? "";
const pruebas = readdirSync("scripts")
  .filter((f) => /^test-.*\.mts$/.test(f) && f.includes(filtro))
  .sort();

const fallidas: string[] = [];
const inicio = Date.now();
for (const f of pruebas) {
  const t = Date.now();
  // Nombre seguro: viene de readdir y ya pasó el regex de arriba.
  const r = spawnSync(`npx tsx --tsconfig tsconfig.json scripts/${f}`, {
    encoding: "utf8",
    shell: true,
  });
  const ok = r.status === 0;
  if (!ok) fallidas.push(f);
  console.log(`${ok ? "OK  " : "FALLA"} ${f} (${((Date.now() - t) / 1000).toFixed(1)} s)`);
  if (!ok) console.log((r.stdout + r.stderr).trim().split("\n").slice(-15).join("\n"));
}

const seg = ((Date.now() - inicio) / 1000).toFixed(0);
console.log(`\n${pruebas.length - fallidas.length}/${pruebas.length} suites OK en ${seg} s`);
if (fallidas.length) {
  console.log(`Fallaron: ${fallidas.join(", ")}`);
  process.exit(1);
}

// Autochequeo de lib/metricas.ts. Correr: npx tsx scripts/check-metricas.mts
import assert from "node:assert/strict";
import { horasPico, ocupacion, participacion, rangoPeriodo, sumarDias, totalesPorDia, ultimosMeses, variacion } from "../lib/metricas";

assert.equal(sumarDias("2026-03-01", -1), "2026-02-28");
assert.deepEqual(variacion(110, 100), { tipo: "sube", porcentaje: 10 });
assert.deepEqual(variacion(0, 0), { tipo: "igual", porcentaje: null });
assert.deepEqual(variacion(3, 0), { tipo: "sube", porcentaje: null });

const dias = totalesPorDia([{ fecha: "2026-12-09", valor: 5 }, { fecha: "2026-12-09", valor: 5 }, { fecha: "2026-12-01", valor: 9 }], "2026-12-09", 7);
assert.equal(dias.length, 7);
assert.equal(dias[0].fecha, "2026-12-03");
assert.equal(dias[6].total, 10);

const p = participacion([{ clave: "a", nombre: "A", valor: 30 }, { clave: "b", nombre: "B", valor: 70 }, { clave: "a", nombre: "A", valor: 0 }]);
assert.deepEqual(p.map((x) => [x.clave, x.porcentaje]), [["b", 70], ["a", 30]]);
assert.deepEqual(participacion([]), []);

assert.deepEqual(horasPico([600, 620, 700, 960]), [{ desde: 600, hasta: 720, citas: 3 }, { desde: 960, hasta: 1080, citas: 1 }]);
assert.equal(ocupacion(30, 0), null);
assert.equal(ocupacion(900, 600), 100);

// Miércoles 9 dic 2026: semana lun 7 - dom 13; anterior lun 30 nov - mié 2 dic.
assert.deepEqual(rangoPeriodo("semana", "2026-12-09"), { desde: "2026-12-07", hasta: "2026-12-13", anteriorDesde: "2026-11-30", anteriorHasta: "2026-12-02" });
assert.deepEqual(rangoPeriodo("mes", "2026-03-31"), { desde: "2026-03-01", hasta: "2026-03-31", anteriorDesde: "2026-02-01", anteriorHasta: "2026-02-28" });
assert.deepEqual(rangoPeriodo("dia", "2026-01-01").anteriorDesde, "2025-12-31");
assert.deepEqual(ultimosMeses("2026-01-15", 3).map((m) => m.clave), ["2025-11", "2025-12", "2026-01"]);

console.log("metricas OK");

// test-antispam.mts — Señuelo y tiempo mínimo de las reservas públicas (Fase 13, D-111). No toca la base.
// Uso: npx tsx --tsconfig tsconfig.json scripts/test-antispam.mts
import { MIN_MS_LLENADO, motivoSpam } from "@/lib/antispam";

const casos: { caso: string; esperado: unknown; obtenido: unknown }[] = [];
const check = (caso: string, esperado: unknown, obtenido: unknown) => casos.push({ caso, esperado, obtenido });

const AHORA = 1_800_000_000_000;
check("Tiempo mínimo de 2 segundos", 2000, MIN_MS_LLENADO);
check("Persona: campo vacío y 3 s de llenado → pasa", null, motivoSpam({ website: "", iniciadoEn: AHORA - 3000 }, AHORA));
check("Persona: sin el campo señuelo → pasa", null, motivoSpam({ iniciadoEn: AHORA - 60_000 }, AHORA));
check("Bot: llena el campo señuelo", "senuelo", motivoSpam({ website: "https://spam.example", iniciadoEn: AHORA - 60_000 }, AHORA));
check("Bot: señuelo con solo espacios también cuenta", "senuelo", motivoSpam({ website: "   ", iniciadoEn: AHORA - 60_000 }, AHORA));
check("Bot: envía en menos de 2 s", "muy_rapido", motivoSpam({ iniciadoEn: AHORA - 1500 }, AHORA));
check("Justo 2 s → pasa", null, motivoSpam({ iniciadoEn: AHORA - 2000 }, AHORA));
check("Sin marca de tiempo → rechazo", "sin_tiempo", motivoSpam({}, AHORA));
check("Marca de tiempo en el futuro → rechazo", "muy_rapido", motivoSpam({ iniciadoEn: AHORA + 10_000 }, AHORA));

const fallos = casos.filter((c) => JSON.stringify(c.esperado) !== JSON.stringify(c.obtenido));
console.table(casos.map((c) => ({ ...c, ok: !fallos.includes(c) })));
if (fallos.length > 0) {
  console.error(`PRUEBA FALLIDA — ${fallos.length} de ${casos.length}`);
  process.exitCode = 1;
} else {
  console.log(`PRUEBA OK — ${casos.length} casos`);
}

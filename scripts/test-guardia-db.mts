// test-guardia-db.mts — La guardia que impide correr scripts con base de datos fuera de desarrollo (D-118).
// Prueba pura con URLs inventadas: no lee el .env ni toca la base.
// Uso: npx tsx scripts/test-guardia-db.mts
import { motivoBloqueo, PROYECTOS_DE_DESARROLLO } from "./guardia-db.mts";

const casos: { caso: string; esperado: unknown; obtenido: unknown }[] = [];
const check = (caso: string, esperado: unknown, obtenido: unknown) => casos.push({ caso, esperado, obtenido });

const DEV = PROYECTOS_DE_DESARROLLO[0];
const pooler = (ref: string) => `postgresql://postgres.${ref}:clave-secreta@aws-0-us-east-1.pooler.supabase.com:6543/postgres?pgbouncer=true`;

check("Proyecto de desarrollo → permitido", null, motivoBloqueo(pooler(DEV)));
check("Conexión directa al proyecto de desarrollo → permitido", null, motivoBloqueo(`postgresql://postgres:clave@db.${DEV}.supabase.co:5432/postgres`));
check("Base local → permitida", null, motivoBloqueo("postgresql://postgres:clave@localhost:5432/citas"));
check("Otro proyecto (p. ej. producción) → bloqueado", "proyecto_no_permitido", motivoBloqueo(pooler("otroproyectoprod123")));
check("Otro proyecto con PERMITIR_PRUEBAS_DB=1 → permitido", null, motivoBloqueo(pooler("otroproyectoprod123"), "1"));
check("PERMITIR_PRUEBAS_DB con otro valor no habilita", "proyecto_no_permitido", motivoBloqueo(pooler("otroproyectoprod123"), "si"));
check("Sin DATABASE_URL → bloqueado", "sin_url", motivoBloqueo(undefined));
check("URL inválida → bloqueado", "url_invalida", motivoBloqueo("esto no es una url"));
check("Host desconocido sin project-ref → bloqueado", "proyecto_no_permitido", motivoBloqueo("postgresql://u:clave@db.ejemplo.com:5432/x"));

const fallos = casos.filter((c) => JSON.stringify(c.esperado) !== JSON.stringify(c.obtenido));
console.table(casos.map((c) => ({ ...c, ok: !fallos.includes(c) })));
if (fallos.length > 0) {
  console.error(`PRUEBA FALLIDA — ${fallos.length} de ${casos.length}`);
  process.exitCode = 1;
} else {
  console.log(`PRUEBA OK — ${casos.length} casos`);
}

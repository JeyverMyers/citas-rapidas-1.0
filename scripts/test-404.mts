// test-404.mts — La página 404 (D-109, Fase 13). Requiere `npm run dev` en el puerto 3000; no toca la base.
// Uso: npx tsx scripts/test-404.mts
const BASE = process.env.TEST_BASE_URL ?? "http://localhost:3000";

const casos: { caso: string; esperado: unknown; obtenido: unknown }[] = [];
const check = (caso: string, esperado: unknown, obtenido: unknown) => casos.push({ caso, esperado, obtenido });

for (const ruta of ["/esta-ruta-no-existe", "/c/negocio-que-no-existe-404"]) {
  const res = await fetch(`${BASE}${ruta}`);
  const html = await res.text();
  // En dev, la 404 de un `notFound()` llega en el payload de React (\"href\":\"/x\") y no como atributo.
  const enlaza = (destino: string) => html.includes(`href="${destino}"`) || html.includes(`\\"href\\":\\"${destino}\\"`);
  check(`${ruta}: responde 404`, 404, res.status);
  check(`${ruta}: no enlaza a ningún negocio (/c/...)`, false, /href(="|\\":\\")\/c\//.test(html));
  check(`${ruta}: ofrece el directorio`, true, enlaza("/negocios"));
  check(`${ruta}: ofrece el inicio`, true, enlaza("/"));
  check(`${ruta}: noindex`, true, /<meta name="robots" content="[^"]*noindex/.test(html));
}

const fallos = casos.filter((c) => JSON.stringify(c.esperado) !== JSON.stringify(c.obtenido));
console.table(casos.map((c) => ({ ...c, ok: !fallos.includes(c) })));
if (fallos.length > 0) {
  console.error(`PRUEBA FALLIDA — ${fallos.length} de ${casos.length}`);
  process.exitCode = 1;
} else {
  console.log(`PRUEBA OK — ${casos.length} casos`);
}

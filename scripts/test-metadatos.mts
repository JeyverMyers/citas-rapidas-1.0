// test-metadatos.mts — Títulos, descripciones y canonical de las páginas públicas (Fase 13, §10.5).
// Requiere `npm run dev` en el puerto 3000. Solo hace GET; toma un negocio del sitemap.
// Uso: npx tsx scripts/test-metadatos.mts
const BASE = process.env.TEST_BASE_URL ?? "http://localhost:3000";

const casos: { caso: string; esperado: unknown; obtenido: unknown }[] = [];
const check = (caso: string, esperado: unknown, obtenido: unknown) => casos.push({ caso, esperado, obtenido });

const sitemap = await (await fetch(`${BASE}/sitemap.xml`)).text();
const slug = sitemap.match(/\/c\/([^<]+)<\/loc>/)?.[1];
if (!slug) throw new Error("El sitemap no tiene negocios: no hay página de negocio para probar.");

const leer = async (ruta: string) => {
  const html = await (await fetch(`${BASE}${ruta}`)).text();
  return {
    title: html.match(/<title>([^<]*)<\/title>/)?.[1] ?? "",
    description: html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? "",
    canonical: html.match(/<link rel="canonical" href="([^"]*)"/)?.[1] ?? "",
    og: html.includes('property="og:title"'),
    noindex: /<meta name="robots" content="[^"]*noindex/.test(html),
  };
};

const paginas = ["/", "/negocios", `/c/${slug}`, `/c/${slug}/reservar`, "/login"];
const titulos = new Set<string>();
for (const ruta of paginas) {
  const m = await leer(ruta);
  titulos.add(m.title);
  check(`${ruta}: descripción para personas (sin jerga técnica)`, false, /multi-tenant|white-label|SaaS/i.test(m.description));
  check(`${ruta}: descripción sin espacios sobrantes`, m.description.trim(), m.description);
}
check("Cada página tiene su propio título", paginas.length, titulos.size);

const negocio = await leer(`/c/${slug}`);
check("Negocio: canonical propio", true, negocio.canonical.endsWith(`/c/${slug}`));
check("Negocio: Open Graph", true, negocio.og);
const reservar = await leer(`/c/${slug}/reservar`);
check("Reservar: canonical propio", true, reservar.canonical.endsWith(`/c/${slug}/reservar`));
check("Login: noindex", true, (await leer("/login")).noindex);

// D-117: sin jerga técnica en textos que ve la gente (manifest de la PWA y pie de cada negocio).
const manifest = (await (await fetch(`${BASE}/manifest.webmanifest`)).json()) as { description?: string };
check("Manifest: descripción sin jerga técnica", false, /multi-tenant|white-label|SaaS/i.test(manifest.description ?? ""));
const htmlNegocio = await (await fetch(`${BASE}/c/${slug}`)).text();
check("Negocio: pie sin \"SaaS multi-tenant\"", false, /SaaS multi-tenant/i.test(htmlNegocio));

const fallos = casos.filter((c) => JSON.stringify(c.esperado) !== JSON.stringify(c.obtenido));
console.table(casos.map((c) => ({ ...c, ok: !fallos.includes(c) })));
if (fallos.length > 0) {
  console.error(`PRUEBA FALLIDA — ${fallos.length} de ${casos.length}`);
  process.exitCode = 1;
} else {
  console.log(`PRUEBA OK — ${casos.length} casos`);
}

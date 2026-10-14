// test-seo.mts — Prueba pura de los datos estructurados (Fase 13). No toca la base.
// Uso: npx tsx --tsconfig tsconfig.json scripts/test-seo.mts
import { entradasSitemap, getSiteUrl, jsonLdLanding, jsonLdNegocios, reglasRobots, serializarJsonLd } from "@/lib/seo";

const casos: { caso: string; esperado: unknown; obtenido: unknown }[] = [];
const check = (caso: string, esperado: unknown, obtenido: unknown) => casos.push({ caso, esperado, obtenido });

// Un nombre de negocio con </script> no puede cerrar la etiqueta del JSON-LD.
const malicioso = serializarJsonLd({ name: "</script><script>alert(1)</script>" });
check("Sin '<' literal en la salida", false, malicioso.includes("<"));
check("El valor se recupera intacto al parsear", "</script><script>alert(1)</script>", JSON.parse(malicioso).name);

const base = new URL("https://citasrapidas.co");
const landing = jsonLdLanding(base, { precio: 50000, duracionDias: 30 }) as { "@graph": { "@type": string; url?: string; offers?: { price: number; priceCurrency: string } }[] };
const tipos = landing["@graph"].map((n) => n["@type"]);
check("Landing: Organization, WebSite y SoftwareApplication", "Organization,WebSite,SoftwareApplication", tipos.join(","));
check("Landing: URL absoluta", "https://citasrapidas.co/", landing["@graph"][0].url);
const app = landing["@graph"].find((n) => n["@type"] === "SoftwareApplication");
check("Landing: precio en COP", "50000 COP", `${app?.offers?.price} ${app?.offers?.priceCurrency}`);
const sinPlan = jsonLdLanding(base, null) as { "@graph": { offers?: unknown }[] };
check("Landing sin plan: sin offers", false, sinPlan["@graph"].some((n) => n.offers));

const lista = jsonLdNegocios(base, [
  { slug: "a", nombre: "Barbería A" },
  { slug: "b", nombre: "Uñas B" },
]) as { itemListElement: { position: number; url: string; name: string }[] };
check("Negocios: posiciones 1 y 2", "1,2", lista.itemListElement.map((i) => i.position).join(","));
check("Negocios: URL de reserva absoluta", "https://citasrapidas.co/c/b", lista.itemListElement[1].url);

check("getSiteUrl con URL inválida cae a localhost", "http://localhost:3000/", getSiteUrl("no es una url").href);
check("getSiteUrl usa la URL configurada", "https://citasrapidas.co/", getSiteUrl(" https://citasrapidas.co ").href);

// Sitemap: páginas públicas fijas + una por negocio que atiende.
const mapa = entradasSitemap(base, ["Zebulum-Barber", "uñas y más"]);
check("Sitemap: /, /negocios y un /c por negocio", "https://citasrapidas.co/,https://citasrapidas.co/negocios,https://citasrapidas.co/c/Zebulum-Barber,https://citasrapidas.co/c/u%C3%B1as%20y%20m%C3%A1s", mapa.map((e) => e.url).join(","));
check("Sitemap sin negocios: solo las 2 fijas", 2, entradasSitemap(base, []).length);

// Robots: el panel, el super-admin, el login y la API no se indexan; apunta al sitemap.
const robots = reglasRobots(base);
const reglas = Array.isArray(robots.rules) ? robots.rules[0] : robots.rules;
const bloqueadas = ([] as string[]).concat(reglas.disallow ?? []);
check("Robots bloquea /api/, /login, /super-admin y /agenda", true, ["/api/", "/login", "/super-admin", "/agenda"].every((r) => bloqueadas.includes(r)));
check("Robots no bloquea /c/ ni /negocios", false, bloqueadas.some((r) => r.startsWith("/c/") || r === "/" || r.startsWith("/negocios")));
check("Robots apunta al sitemap absoluto", "https://citasrapidas.co/sitemap.xml", robots.sitemap);

const fallos = casos.filter((c) => JSON.stringify(c.esperado) !== JSON.stringify(c.obtenido));
console.table(casos.map((c) => ({ ...c, ok: !fallos.includes(c) })));
if (fallos.length > 0) {
  console.error(`PRUEBA FALLIDA — ${fallos.length} de ${casos.length}`);
  process.exitCode = 1;
} else {
  console.log(`PRUEBA OK — ${casos.length} casos`);
}

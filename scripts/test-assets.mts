// test-assets.mts — Íconos e imágenes para compartir (Fase 16). Requiere la app en el puerto 3000.
// Solo GET; toma un negocio del sitemap. Uso: npx tsx scripts/test-assets.mts
const BASE = process.env.TEST_BASE_URL ?? "http://localhost:3000";

const casos: { caso: string; esperado: unknown; obtenido: unknown }[] = [];
const check = (caso: string, esperado: unknown, obtenido: unknown) => casos.push({ caso, esperado, obtenido });

// Tamaño de un PNG leyendo su cabecera IHDR.
const medidas = (b: Uint8Array) => {
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength);
  return `${v.getUint32(16)}x${v.getUint32(20)}`;
};
const imagen = async (ruta: string) => {
  const res = await fetch(`${BASE}${ruta}`);
  const bytes = new Uint8Array(await res.arrayBuffer());
  return { status: res.status, tipo: res.headers.get("content-type") ?? "", bytes };
};
const html = async (ruta: string) => (await fetch(`${BASE}${ruta}`)).text();
const meta = (h: string, prop: string) =>
  h.match(new RegExp(`<meta (?:property|name)="${prop}" content="([^"]*)"`))?.[1] ?? "";
// Las URLs absolutas apuntan a NEXT_PUBLIC_APP_URL (en dev, el túnel): se piden al servidor local.
const local = (url: string) => {
  const u = new URL(url.replace(/&amp;/g, "&"), BASE);
  return u.pathname + u.search;
};

const sitemap = await (await fetch(`${BASE}/sitemap.xml`)).text();
const slug = sitemap.match(/\/c\/([^<]+)<\/loc>/)?.[1];
if (!slug) throw new Error("El sitemap no tiene negocios: no hay página de negocio para probar.");

// Íconos.
const ico = await imagen("/favicon.ico");
check("/favicon.ico responde", 200, ico.status);
check("/favicon.ico es un ICO (cabecera 00 00 01 00)", "0,0,1,0", Array.from(ico.bytes.slice(0, 4)).join(","));
const landing = await html("/");
const apple = landing.match(/<link rel="apple-touch-icon" href="([^"]+)"/)?.[1] ?? "";
check("La landing declara apple-touch-icon", true, apple !== "");
const appleImg = apple ? await imagen(local(apple)) : null;
check("apple-touch-icon: PNG de 180x180", "200 image/png 180x180", appleImg ? `${appleImg.status} ${appleImg.tipo} ${medidas(appleImg.bytes)}` : "sin ícono");

// Imagen para compartir de la plataforma (landing y /negocios).
for (const ruta of ["/", "/negocios"]) {
  const h = ruta === "/" ? landing : await html(ruta);
  const og = meta(h, "og:image");
  check(`${ruta}: og:image declarada`, true, og !== "");
  const img = og ? await imagen(local(og)) : null;
  check(`${ruta}: og:image PNG de 1200x630`, "200 image/png 1200x630", img ? `${img.status} ${img.tipo} ${medidas(img.bytes)}` : "sin imagen");
  check(`${ruta}: twitter:card grande`, "summary_large_image", meta(h, "twitter:card"));
}

// Página de negocio: su logo si tiene; si no, la imagen de la plataforma (D-116: propia, pendiente).
const negocio = await html(`/c/${slug}`);
const ogNegocio = meta(negocio, "og:image");
check("Negocio: og:image declarada", true, ogNegocio !== "");
const esDePlataforma = ogNegocio !== "" && local(ogNegocio).startsWith("/opengraph-image");
const esLogoExterno = ogNegocio.startsWith("https://") && !esDePlataforma;
check("Negocio: og:image es su logo o la de la plataforma", true, esDePlataforma || esLogoExterno);

const fallos = casos.filter((c) => JSON.stringify(c.esperado) !== JSON.stringify(c.obtenido));
console.table(casos.map((c) => ({ ...c, ok: !fallos.includes(c) })));
if (fallos.length > 0) {
  console.error(`PRUEBA FALLIDA — ${fallos.length} de ${casos.length}`);
  process.exitCode = 1;
} else {
  console.log(`PRUEBA OK — ${casos.length} casos`);
}

// test-optimizador.mts — El optimizador de imágenes solo acepta los orígenes permitidos (D-101).
// Requiere la app corriendo en el puerto 3000 (dev o `npm run start`). Solo GET; no toca la base.
// Los casos permitidos descargan imágenes de ui-avatars.com e i.pravatar.cc: requieren internet.
// Uso: npx tsx scripts/test-optimizador.mts
const BASE = process.env.TEST_BASE_URL ?? "http://localhost:3000";

const casos: { caso: string; esperado: unknown; obtenido: unknown }[] = [];
const check = (caso: string, esperado: unknown, obtenido: unknown) => casos.push({ caso, esperado, obtenido });
const pedir = (url: string) => fetch(`${BASE}/_next/image?url=${encodeURIComponent(url)}&w=64&q=75`);
const optimizar = async (url: string) => (await pedir(url)).status;
// Bloqueado = Next lo rechaza por la lista de orígenes, sin descargar nada. Un 400 por "imagen inválida"
// no cuenta: significa que el optimizador sí fue a buscarla.
const rechazo = async (url: string) => {
  const res = await pedir(url);
  const texto = await res.text();
  return res.status === 400 && texto.includes("is not allowed") ? "rechazada por la lista" : `${res.status}: ${texto.slice(0, 60)}`;
};

// Permitidos.
check("Imagen local (/icons) → 200", 200, await optimizar("/icons/icon-192.png"));
check("ui-avatars.com /api → 200", 200, await optimizar("https://ui-avatars.com/api/?name=Prueba&size=64"));
check("i.pravatar.cc → 200", 200, await optimizar("https://i.pravatar.cc/64"));

// Bloqueados: el optimizador no debe descargar nada de estos orígenes.
check("Host ajeno → rechazada", "rechazada por la lista", await rechazo("https://images.unsplash.com/photo-1"));
check("http:// de un host permitido → rechazada", "rechazada por la lista", await rechazo("http://i.pravatar.cc/64"));
check("Bing como proxy (/th?u=) → rechazada", "rechazada por la lista", await rechazo("https://tse2.mm.bing.net/th?u=https%3A%2F%2Fexample.com%2Fa.jpg"));
check("ui-avatars fuera de /api → rechazada", "rechazada por la lista", await rechazo("https://ui-avatars.com/otra-ruta.png"));
check("Subdominio de Supabase ajeno → rechazada", "rechazada por la lista", await rechazo("https://atacante.supabase.co/storage/v1/object/public/a.avif"));

const fallos = casos.filter((c) => JSON.stringify(c.esperado) !== JSON.stringify(c.obtenido));
console.table(casos.map((c) => ({ ...c, ok: !fallos.includes(c) })));
if (fallos.length > 0) {
  console.error(`PRUEBA FALLIDA — ${fallos.length} de ${casos.length}`);
  process.exitCode = 1;
} else {
  console.log(`PRUEBA OK — ${casos.length} casos`);
}

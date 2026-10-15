// test-headers.mts — Cabeceras de seguridad HTTP (D-92). Requiere la app en el puerto 3000. Solo GET.
// Uso: npx tsx scripts/test-headers.mts
const BASE = process.env.TEST_BASE_URL ?? "http://localhost:3000";

const casos: { caso: string; esperado: unknown; obtenido: unknown }[] = [];
const check = (caso: string, esperado: unknown, obtenido: unknown) => casos.push({ caso, esperado, obtenido });

for (const ruta of ["/", "/negocios", "/login", "/api/auth/csrf"]) {
  const h = (await fetch(`${BASE}${ruta}`)).headers;
  check(`${ruta}: X-Frame-Options`, "DENY", h.get("x-frame-options"));
  check(`${ruta}: X-Content-Type-Options`, "nosniff", h.get("x-content-type-options"));
  check(`${ruta}: Referrer-Policy`, "strict-origin-when-cross-origin", h.get("referrer-policy"));
  check(`${ruta}: Permissions-Policy sin cámara/micrófono/ubicación`, true, /camera=\(\).*microphone=\(\).*geolocation=\(\)/.test(h.get("permissions-policy") ?? ""));
  check(`${ruta}: HSTS de 1 año`, true, /max-age=31536000/.test(h.get("strict-transport-security") ?? ""));
  check(`${ruta}: CSP con frame-ancestors 'none'`, true, /frame-ancestors 'none'/.test(h.get("content-security-policy") ?? ""));
}

const fallos = casos.filter((c) => JSON.stringify(c.esperado) !== JSON.stringify(c.obtenido));
console.table(casos.map((c) => ({ ...c, ok: !fallos.includes(c) })));
if (fallos.length > 0) {
  console.error(`PRUEBA FALLIDA — ${fallos.length} de ${casos.length}`);
  process.exitCode = 1;
} else {
  console.log(`PRUEBA OK — ${casos.length} casos`);
}

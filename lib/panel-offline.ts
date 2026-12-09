import { signOut } from "next-auth/react";

// D-136 (opción A): copia de solo lectura de la agenda y los clientes para verlas sin internet.
// Cuando falla la red, public/sw.js la encuentra con caches.match. Se borra al cerrar sesión.
// Empieza por "citasrapidas-": cada versión nueva del service worker la borra y se vuelve a armar.
const CACHE_PANEL = "citasrapidas-panel";
const PAGINAS_OFFLINE = ["/agenda", "/clientes"];
// Sin excluir ")": los chunks de rutas con grupo llevan paréntesis (app/(dashboard)/agenda/page-*.js).
const ASSETS_NEXT = /\/_next\/static\/[^"'\s\\]+/g;

/** Guarda la agenda y los clientes, con sus JS y CSS, para abrirlos sin conexión. */
export async function guardarPanelOffline(): Promise<void> {
  if (!("caches" in window) || !navigator.onLine) return;
  const cache = await caches.open(CACHE_PANEL);
  for (const url of PAGINAS_OFFLINE) {
    const res = await fetch(url, { credentials: "same-origin" });
    // Redirigida = sin sesión o suscripción vencida: no se guarda el login en lugar de la página.
    if (!res.ok || res.redirected) continue;
    const html = await res.clone().text();
    await cache.put(url, res);
    const assets = [...new Set(html.match(ASSETS_NEXT) ?? [])];
    await Promise.allSettled(
      assets.map(async (a) => {
        if (!(await cache.match(a))) await cache.add(a);
      }),
    );
  }
}

/** Borra la copia: en un celular compartido, la siguiente persona no debe ver los datos de este negocio. */
export async function borrarPanelOffline(): Promise<void> {
  if ("caches" in window) await caches.delete(CACHE_PANEL);
}

export async function cerrarSesion(): Promise<void> {
  // Si falla el borrado igual se cierra la sesión; la copia se vuelve a borrar al abrir /login.
  await borrarPanelOffline().catch((err: unknown) => console.warn("[PWA] No se borró la copia offline", err));
  await signOut({ callbackUrl: "/login" });
}

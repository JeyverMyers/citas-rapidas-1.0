// Datos estructurados (Schema.org JSON-LD) y URL base del sitio (Fase 13, CONSTITUTION §10.6).

const LOCAL_URL = "http://localhost:3000";
const NOMBRE = "Citas Rápidas";

/** URL pública del sitio (`NEXT_PUBLIC_APP_URL`); si falta o es inválida, localhost. */
export function getSiteUrl(valor: string | undefined = process.env.NEXT_PUBLIC_APP_URL): URL {
  try {
    return new URL(valor?.trim() || LOCAL_URL);
  } catch {
    return new URL(LOCAL_URL);
  }
}

/**
 * JSON para un `<script type="application/ld+json">`. Se escapa `<` porque los nombres de
 * negocio los escribe cada negocio: un `</script>` cerraría la etiqueta e inyectaría HTML.
 */
export function serializarJsonLd(datos: unknown): string {
  return JSON.stringify(datos).replace(/</g, "\\u003c");
}

type PlanPublico = { precio: number; duracionDias: number } | null;

export function jsonLdLanding(base: URL, plan: PlanPublico) {
  const url = new URL("/", base).href;
  const app: Record<string, unknown> = {
    "@type": "SoftwareApplication",
    name: NOMBRE,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    url,
    description: "Reservas en línea para barberías, estudios de uñas, spas y negocios que trabajan con turnos.",
  };
  if (plan) {
    app.offers = { "@type": "Offer", price: plan.precio, priceCurrency: "COP", description: `Plan cada ${plan.duracionDias} días` };
  }
  return {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Organization", name: NOMBRE, url, areaServed: "CO" },
      { "@type": "WebSite", name: NOMBRE, url, inLanguage: "es-CO" },
      app,
    ],
  };
}

export function jsonLdNegocios(base: URL, negocios: { slug: string; nombre: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Negocios para reservar",
    itemListElement: negocios.map((negocio, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: negocio.nombre,
      url: new URL(`/c/${encodeURIComponent(negocio.slug)}`, base).href,
    })),
  };
}

// Rutas que exigen sesión (ver DASHBOARD_PREFIXES en middleware.ts) y la API: no se indexan.
const RUTAS_PRIVADAS = [
  "/api/",
  "/login",
  "/super-admin",
  "/dashboard",
  "/agenda",
  "/profesionales",
  "/servicios",
  "/clientes",
  "/finanzas",
  "/configuracion",
];

/** Entradas de `app/sitemap.ts`: páginas públicas fijas + la página de cada negocio que atiende. */
export function entradasSitemap(base: URL, slugs: string[]): { url: string; changeFrequency: "daily" | "weekly"; priority: number }[] {
  return [
    { url: new URL("/", base).href, changeFrequency: "weekly", priority: 1 },
    { url: new URL("/negocios", base).href, changeFrequency: "daily", priority: 0.8 },
    ...slugs.map((slug) => ({
      url: new URL(`/c/${encodeURIComponent(slug)}`, base).href,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
  ];
}

/** Contenido de `app/robots.ts`. */
export function reglasRobots(base: URL): { rules: { userAgent: string; allow: string; disallow: string[] }; sitemap: string } {
  return {
    rules: { userAgent: "*", allow: "/", disallow: RUTAS_PRIVADAS },
    sitemap: new URL("/sitemap.xml", base).href,
  };
}

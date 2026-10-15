/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      // D-101: solo estos orígenes pasan por el optimizador (antes, cualquiera: proxy abierto y
      // vector de una RCE de Next 14, D-114). Solo https, host exacto y ruta acotada.
      // Avatares de respaldo de profesionales sin foto (D-103).
      { protocol: "https", hostname: "ui-avatars.com", pathname: "/api/**" },
      // Fotos de ejemplo de profesionales; migran con D-15.
      { protocol: "https", hostname: "i.pravatar.cc", pathname: "/**" },
      // Logo actual de Zebulum (miniatura de Bing por id; no `/th?u=`, que haría de proxy). Migra con D-15.
      { protocol: "https", hostname: "tse2.mm.bing.net", pathname: "/th/id/**" },
      // Storage (D-15): agregar el host exacto del proyecto de Supabase de producción con
      // pathname "/storage/v1/object/public/**". No usar "*.supabase.co": incluye proyectos ajenos.
    ],
  },
  // D-92: cabeceras de seguridad en todas las respuestas. La CSP es mínima (sin script-src: restringir
  // scripts necesita nonces en el middleware y probarla contra Wompi).
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          // Los navegadores la ignoran por http (local); en producción fuerza https por un año.
          { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'" },
        ],
      },
    ];
  },
};

export default nextConfig;

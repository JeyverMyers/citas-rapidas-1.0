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
};

export default nextConfig;

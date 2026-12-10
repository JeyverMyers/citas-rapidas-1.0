import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Citas Rápidas — Reservas para negocios",
    short_name: "Citas Rápidas",
    description: "Reserva tu turno en barberías, estudios de uñas, spas y más, o recibe reservas en tu negocio.",
    // D-135: `id` fijo para que cambiar start_url no la convierta en otra app instalada.
    id: "/",
    start_url: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#0F0F0F",
    theme_color: "#0F0F0F",
    lang: "es",
    scope: "/",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/icon-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    // Mantener presionado el ícono (Android) o clic derecho (escritorio). Sin sesión, el middleware lleva al login.
    shortcuts: [
      { name: "Agenda", short_name: "Agenda", url: "/agenda", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Clientes", short_name: "Clientes", url: "/clientes", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
    ],
  };
}

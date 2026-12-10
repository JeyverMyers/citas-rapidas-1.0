import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Oswald } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { Providers } from "@/components/providers";
import { PwaRegister } from "@/components/pwa-register";
import { BienvenidaApp } from "@/components/bienvenida-app";
import { imagenesInicioIos } from "@/lib/pantallas-ios";
import { getSiteUrl } from "@/lib/seo";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const oswald = Oswald({ subsets: ["latin"], variable: "--font-oswald" });
// Panel "Dovetail" (D-57, docs/DESIGN.md §12): etiquetas técnicas. Solo 400; no reemplaza a Inter ni Oswald.
const jetbrainsMono = JetBrains_Mono({ subsets: ["latin"], weight: "400", variable: "--font-jetbrains-mono" });

export const metadata: Metadata = {
  // D-86: con metadataBase, los `alternates.canonical` relativos de cada página salen absolutos.
  metadataBase: getSiteUrl(),
  title: "Citas Rápidas — Reservas para negocios",
  description: "Reserva tu turno en barberías, estudios de uñas, spas y más, o recibe reservas en tu negocio.",
  // Declarar `icons` reemplaza los íconos por archivo. Se generan con scripts/generar-iconos.mts.
  icons: {
    icon: "/icon.svg",
    apple: { url: "/icons/apple-icon.png", sizes: "180x180", type: "image/png" },
  },
  // Fase 16: X/Twitter usa la imagen de og:image (app/opengraph-image.tsx) en formato grande.
  twitter: { card: "summary_large_image" },
  appleWebApp: {
    statusBarStyle: "black-translucent",
    title: "Citas Rápidas",
    // D-135: sin estas imágenes, la app instalada en iPhone abre en blanco hasta cargar.
    startupImage: imagenesInicioIos,
  },
  other: {
    "mobile-web-app-capable": "yes",
  },
};

export const viewport: Viewport = {
  themeColor: "#0F0F0F",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className="dark">
      <body className={`${inter.variable} ${oswald.variable} ${jetbrainsMono.variable} min-h-screen`}>
        <BienvenidaApp />
        <Providers>
          <PwaRegister />
          {children}
        </Providers>
        {/* Fase 13: sin cookies. Su script (/_vercel/insights) solo existe en Vercel: fuera de ahí
            daría 404 en consola, así que se monta solo cuando Vercel define VERCEL=1. */}
        {process.env.VERCEL === "1" && <Analytics />}
      </body>
    </html>
  );
}

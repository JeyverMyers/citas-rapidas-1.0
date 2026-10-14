import type { Metadata, Viewport } from "next";
import { Inter, Oswald } from "next/font/google";
import { Providers } from "@/components/providers";
import { PwaRegister } from "@/components/pwa-register";
import { getSiteUrl } from "@/lib/seo";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const oswald = Oswald({ subsets: ["latin"], variable: "--font-oswald" });

export const metadata: Metadata = {
  // D-86: con metadataBase, los `alternates.canonical` relativos de cada página salen absolutos.
  metadataBase: getSiteUrl(),
  title: "Citas Rápidas — Reservas para negocios",
  description: "Reserva tu turno en barberías, estudios de uñas, spas y más, o recibe reservas en tu negocio.",
  icons: {
    icon: "/icon.svg",
  },
  appleWebApp: {
    statusBarStyle: "black-translucent",
    title: "Citas Rápidas",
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
      <body className={`${inter.variable} ${oswald.variable} min-h-screen`}>
        <Providers>
          <PwaRegister />
          {children}
        </Providers>
      </body>
    </html>
  );
}

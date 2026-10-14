import type { Metadata, Viewport } from "next";
import { Inter, Oswald } from "next/font/google";
import { Providers } from "@/components/providers";
import { PwaRegister } from "@/components/pwa-register";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const oswald = Oswald({ subsets: ["latin"], variable: "--font-oswald" });

// D-86: con metadataBase, los `alternates.canonical` relativos de cada página salen absolutos.
const LOCAL_URL = "http://localhost:3000";
function getMetadataBase(): URL {
  try {
    return new URL(process.env.NEXT_PUBLIC_APP_URL?.trim() || LOCAL_URL);
  } catch {
    return new URL(LOCAL_URL);
  }
}

export const metadata: Metadata = {
  metadataBase: getMetadataBase(),
  title: "Citas Rápidas — Reservas para negocios",
  description: "SaaS multi-tenant white-label de reservas para negocios.",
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

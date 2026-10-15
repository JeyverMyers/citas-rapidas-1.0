import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { MundoDock } from "@/components/landing/dock/mundo-dock";

// El panel es privado: robots.txt ya lo excluye y la página de entrada no se indexa.
export const metadata: Metadata = {
  title: "Entrar al panel — Citas Rápidas",
  description: "Entra al panel de tu negocio para ver tu agenda, tus clientes y tus finanzas.",
  robots: { index: false },
};

export const viewport: Viewport = { themeColor: "#faf9f7" };

// Mundo Dock, sin el encabezado general: la entrada es una pantalla de una sola tarea.
export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return (
    <MundoDock conMarco={false} saltarA="#login-email">
      <Suspense fallback={<div className="min-h-screen" />}>{children}</Suspense>
    </MundoDock>
  );
}

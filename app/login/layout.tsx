import type { Metadata } from "next";
import { Suspense } from "react";

// El panel es privado: robots.txt ya lo excluye y la página de entrada no se indexa.
export const metadata: Metadata = {
  title: "Entrar al panel — Citas Rápidas",
  description: "Entra al panel de tu negocio para ver tu agenda, tus clientes y tus finanzas.",
  robots: { index: false },
};

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<div className="min-h-screen bg-[#0F0F0F]" />}>{children}</Suspense>;
}

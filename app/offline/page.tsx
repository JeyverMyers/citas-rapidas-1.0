import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Sin conexión — Citas Rápidas",
  robots: { index: false },
};

// D-135: el service worker la guarda al instalarse y la muestra cuando no hay red ni copia de la página.
export default function Offline() {
  return (
    <main className="flex min-h-screen items-center bg-background px-5 py-16 text-foreground md:px-8">
      <div className="mx-auto w-full max-w-xl border-t border-dashed border-border-strong pt-10">
        <p className="font-display text-sm uppercase tracking-[0.2em] text-brand">Sin conexión</p>
        <h1 className="mt-4 text-balance font-display text-5xl uppercase leading-none md:text-7xl">
          No hay internet
        </h1>
        <p className="mt-6 text-lg text-muted-foreground">
          Esta página no está guardada en tu dispositivo. Revisa tu conexión y vuelve a intentarlo. Las
          reservas y los cambios de citas necesitan internet.
        </p>
        <Link
          href="/"
          className="mt-10 inline-flex h-12 items-center justify-center rounded-md bg-brand px-6 font-display text-lg uppercase tracking-wide text-brand-foreground transition-transform duration-fast active:scale-[0.98]"
        >
          Reintentar
        </Link>
      </div>
    </main>
  );
}

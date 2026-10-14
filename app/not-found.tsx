import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Página no encontrada — Citas Rápidas",
  robots: { index: false },
};

const boton =
  "inline-flex h-12 items-center justify-center rounded-md px-6 font-display text-lg uppercase tracking-wide transition-transform duration-fast active:scale-[0.98]";

// D-109: estática y sin consultar la base; antes "Volver" mandaba a un negocio cualquiera.
export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center bg-background px-5 py-16 text-foreground md:px-8">
      <div className="mx-auto w-full max-w-xl border-t border-dashed border-border-strong pt-10">
        <p className="font-display text-sm uppercase tracking-[0.2em] text-brand">Error 404</p>
        <h1 className="mt-4 text-balance font-display text-5xl uppercase leading-none md:text-7xl">
          Esta página no existe
        </h1>
        <p className="mt-6 text-lg text-muted-foreground">
          Puede que el enlace esté mal escrito o que el negocio haya cambiado su dirección. Búscalo en el
          directorio para reservar tu turno.
        </p>
        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <Link href="/negocios" className={`${boton} bg-brand text-brand-foreground`}>
            Buscar negocios
          </Link>
          <Link href="/" className={`${boton} border border-border-strong text-foreground hover:bg-surface-1`}>
            Ir al inicio
          </Link>
        </div>
      </div>
    </main>
  );
}

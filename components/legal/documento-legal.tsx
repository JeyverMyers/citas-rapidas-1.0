import type { ReactNode } from "react";
import Link from "next/link";
import { POLITICA_DATOS_VERSION } from "@/lib/legal";

export type SeccionLegal = { titulo: string; contenido: ReactNode };

type Props = {
  etiqueta: string;
  titulo: string;
  intro: ReactNode;
  secciones: SeccionLegal[];
};

// D-47: maqueta común de /privacidad y /terminos. Lectura larga: columna angosta y numeración visible.
export function DocumentoLegal({ etiqueta, titulo, intro, secciones }: Props) {
  return (
    <main className="min-h-screen bg-background px-5 py-16 text-foreground md:px-8">
      <article className="mx-auto w-full max-w-2xl">
        <Link href="/" className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
          ← Citas Rápidas
        </Link>
        <header className="mt-10 border-t border-dashed border-border-strong pt-10">
          <p className="font-display text-sm uppercase tracking-[0.2em] text-brand">{etiqueta}</p>
          <h1 className="mt-4 text-balance font-display text-4xl uppercase leading-none md:text-6xl">{titulo}</h1>
          <p className="mt-4 text-sm text-subtle-foreground">Versión vigente desde el {POLITICA_DATOS_VERSION}</p>
          <div className="mt-8 text-lg leading-relaxed text-muted-foreground">{intro}</div>
        </header>
        <ol className="mt-12 space-y-10">
          {secciones.map((seccion, i) => (
            <li key={seccion.titulo} className="grid gap-3">
              <h2 className="font-display text-xl uppercase tracking-wide">
                <span className="mr-3 text-brand">{String(i + 1).padStart(2, "0")}</span>
                {seccion.titulo}
              </h2>
              <div className="space-y-3 leading-relaxed text-muted-foreground [&_strong]:text-foreground [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-5">
                {seccion.contenido}
              </div>
            </li>
          ))}
        </ol>
      </article>
    </main>
  );
}

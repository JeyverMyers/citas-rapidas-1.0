import type { ReactNode } from "react";
import { MundoDock } from "@/components/landing/dock/mundo-dock";
import { POLITICA_DATOS_VERSION } from "@/lib/legal";

export type SeccionLegal = { titulo: string; contenido: ReactNode };

type Props = {
  /** Marco legal o público del documento, p. ej. "Ley 1581 de 2012". Va en la línea de versión. */
  etiqueta: string;
  titulo: string;
  intro: ReactNode;
  secciones: SeccionLegal[];
};

function ancla(texto: string) {
  return texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

// D-47: maqueta común de /privacidad y /terminos en el mundo Dock. Lectura larga: columna de
// ~65 caracteres, secciones numeradas (se citan por número) e índice fijo en escritorio.
export function DocumentoLegal({ etiqueta, titulo, intro, secciones }: Props) {
  return (
    <MundoDock>
      <main id="contenido">
        <header className="border-b border-dock-hairline" style={{ background: "linear-gradient(180deg, #faf9f7 0%, #eef3fb 100%)" }}>
          <div className="mx-auto max-w-[1200px] px-4 pb-12 pt-14 md:px-8 md:pb-16 md:pt-20">
            <h1 className="max-w-[18ch] text-balance text-[clamp(2.5rem,6vw,4rem)] font-semibold leading-[1.06] text-dock-ink">{titulo}</h1>
            <p className="mt-4 text-[14px] text-dock-slate">
              {etiqueta} · Versión vigente desde el <span className="tabular-nums">{POLITICA_DATOS_VERSION}</span>
            </p>
            <div className="mt-6 max-w-[60ch] text-lg leading-relaxed text-dock-slate">{intro}</div>
          </div>
        </header>

        <div className="mx-auto grid max-w-[1200px] gap-10 px-4 py-12 md:px-8 md:py-16 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-16">
          <nav aria-label="Contenido del documento" className="lg:sticky lg:top-24 lg:self-start">
            <p className="text-[14px] font-semibold text-dock-ink">En este documento</p>
            <ol className="mt-3 grid gap-1 border-l border-dock-hairline">
              {secciones.map((seccion, i) => (
                <li key={seccion.titulo}>
                  <a
                    href={`#${ancla(seccion.titulo)}`}
                    className="-ml-px flex gap-2 border-l border-transparent py-1.5 pl-4 text-[14px] text-dock-slate transition-colors duration-fast hover:border-dock-cobalt hover:text-dock-ink"
                  >
                    <span className="tabular-nums text-dock-steel">{String(i + 1).padStart(2, "0")}</span>
                    {seccion.titulo}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <ol className="grid max-w-[68ch] gap-12">
            {secciones.map((seccion, i) => (
              <li key={seccion.titulo} id={ancla(seccion.titulo)} className="scroll-mt-24">
                <h2 className="flex items-baseline gap-3 text-[24px] font-semibold leading-tight text-dock-ink">
                  <span className="text-[15px] font-medium tabular-nums text-dock-cobalt">{String(i + 1).padStart(2, "0")}</span>
                  {seccion.titulo}
                </h2>
                <div className="mt-4 space-y-3 text-[16px] leading-[1.7] text-dock-slate [&_a]:text-dock-cobalt [&_a]:underline-offset-4 [&_strong]:font-semibold [&_strong]:text-dock-ink [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5 [&_li]:marker:text-dock-steel">
                  {seccion.contenido}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </main>
    </MundoDock>
  );
}

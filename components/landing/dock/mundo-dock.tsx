import type { ReactNode } from "react";
import { Figtree } from "next/font/google";
import { Pie } from "./secciones-cierre";
import { Encabezado } from "./secciones-producto";

// Mundo Dock (docs/DESIGN.md §11): la landing, el directorio, el login y las páginas legales.
// La fuente se carga una vez aquí; los tokens claros viven en `.mundo-dock` (app/globals.css).
const figtree = Figtree({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-figtree" });

type Props = {
  children: ReactNode;
  /** Encabezado fijo y pie de la plataforma alrededor del contenido. */
  conMarco?: boolean;
  /** Destino del enlace "Saltar al contenido". */
  saltarA?: string;
};

export function MundoDock({ children, conMarco = true, saltarA = "#contenido" }: Props) {
  return (
    <div className={`${figtree.variable} mundo-dock min-h-screen bg-dock-canvas font-dock text-dock-ink antialiased`}>
      {/* D-86: primer elemento enfocable; solo se ve al recibir el foco. */}
      <a
        href={saltarA}
        className="sr-only rounded-[48px] bg-dock-cobalt text-[15px] font-medium text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:px-5 focus:py-3"
      >
        Saltar al contenido
      </a>
      {conMarco && <Encabezado />}
      {children}
      {conMarco && <Pie />}
    </div>
  );
}

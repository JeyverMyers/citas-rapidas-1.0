// Clases compartidas del mundo Dock (docs/DESIGN.md §11): una sola fuente para botones, títulos,
// tarjetas y campos de la landing, el directorio, el login y las páginas legales.
export const pildora =
  "inline-flex h-12 items-center justify-center gap-2 rounded-[48px] px-6 text-[15px] font-medium transition-colors duration-fast focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dock-cobalt";
export const pildoraPrimaria = `${pildora} bg-dock-cobalt text-white hover:bg-dock-cobalt-deep`;
export const pildoraFantasma = `${pildora} border border-dock-hairline bg-white text-dock-ink hover:border-dock-faint`;

export const tituloSeccion = "max-w-[18ch] text-balance text-[clamp(2.25rem,5vw,3.5rem)] font-semibold leading-[1.09] text-dock-ink";
export const tarjeta = "rounded-[16px] border border-dock-hairline bg-white shadow-[0_1px_1px_rgba(0,0,0,0.07)]";
export const sombraElevada = "shadow-[0_1px_1px_rgba(0,0,0,0.07),0_20px_20px_-8px_rgba(0,0,0,0.06)]";

export const campo =
  "h-12 w-full rounded-[12px] border border-input bg-white px-4 text-base text-dock-ink placeholder:text-subtle-foreground transition-colors duration-fast hover:border-dock-slate focus-visible:border-dock-cobalt focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-dock-cobalt/30";
export const etiquetaCampo = "grid gap-2 text-[14px] font-medium text-dock-ink";

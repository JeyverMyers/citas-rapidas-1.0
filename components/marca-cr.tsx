import { MARCA_C, MARCA_COLORES, MARCA_GRADIENTE, MARCA_GROSOR, MARCA_R, MARCA_VIEWBOX } from "@/lib/marca";

// Logo "CR" en línea. `id` distinto por uso: un degradado dentro de un elemento oculto no pinta en Chrome.
export function MarcaCR({ id, className }: { id: string; className?: string }) {
  const g = MARCA_GRADIENTE;
  return (
    <svg viewBox={MARCA_VIEWBOX} className={className} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={g.x1} y1={g.y1} x2={g.x2} y2={g.y2}>
          <stop offset="0" stopColor={MARCA_COLORES[0]} />
          <stop offset="0.55" stopColor={MARCA_COLORES[1]} />
          <stop offset="1" stopColor={MARCA_COLORES[2]} />
        </linearGradient>
      </defs>
      <g fill="none" stroke={`url(#${id})`} strokeWidth={MARCA_GROSOR} strokeLinecap="round" strokeLinejoin="round">
        <path className="cr-c" d={MARCA_C} pathLength={1} />
        <path className="cr-r" d={MARCA_R} pathLength={1} />
      </g>
    </svg>
  );
}

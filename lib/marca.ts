// Logo "CR" (diciembre 2026): una sola fuente para el componente, los íconos y las pantallas de inicio.
// Trazos redondos de 158 sobre un lienzo de 1320; degradado azul marino → verde azulado.
export const MARCA_VIEWBOX = "157 145 1320 1320";
export const MARCA_C = "M1057 341A522 522 0 1 0 1049 1267";
export const MARCA_R = "M689 1110V600Q689 522 767 522H1120A175 175 0 0 1 1120 872H895L1345 1330";
export const MARCA_GROSOR = 158;
export const MARCA_COLORES = ["#0B2147", "#047A7A", "#14B8A0"] as const;
export const MARCA_GRADIENTE = { x1: 640, y1: 560, x2: 1180, y2: 1380 };
/** Fondo claro de la loseta: el azul marino no se lee sobre el fondo oscuro de la app. */
export const MARCA_FONDO = "#F4F6F8";

function trazos(id: string): string {
  const g = MARCA_GRADIENTE;
  const [a, b, c] = MARCA_COLORES;
  return (
    `<defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${g.x1}" y1="${g.y1}" x2="${g.x2}" y2="${g.y2}">` +
    `<stop offset="0" stop-color="${a}"/><stop offset="0.55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient></defs>` +
    `<g fill="none" stroke="url(#${id})" stroke-width="${MARCA_GROSOR}" stroke-linecap="round" stroke-linejoin="round">` +
    `<path d="${MARCA_C}"/><path d="${MARCA_R}"/></g>`
  );
}

/**
 * SVG de la marca como texto (íconos, pantallas de inicio).
 * Con `loseta`, la dibuja sobre un cuadrado claro de 1000 con esquinas `radio`, ocupando `escala` del lado.
 */
export function svgMarca(loseta?: { radio: number; escala: number }): string {
  if (!loseta) return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${MARCA_VIEWBOX}">${trazos("cr")}</svg>`;
  const s = (loseta.escala * 1000) / 1320;
  const x = 500 - s * (157 + 660);
  const y = 500 - s * (145 + 660);
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000">` +
    `<rect width="1000" height="1000" rx="${loseta.radio}" fill="${MARCA_FONDO}"/>` +
    `<g transform="translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${s.toFixed(5)})">${trazos("cr")}</g></svg>`
  );
}

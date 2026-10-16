// D-129: cálculo de color compartido (WCAG 2.x). Funciones puras, sin conocimiento de ningún mundo
// visual: las usan el panel (lib/panel-tenant.ts) y las páginas del negocio (color-negocio.ts).

/** true si el valor es un color hexadecimal completo `#RRGGBB`. */
export function esHexValido(valor: string | null | undefined): valor is string {
  return typeof valor === "string" && /^#[0-9a-f]{6}$/i.test(valor);
}

function luminancia(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = Number.parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Relación de contraste WCAG entre dos colores `#RRGGBB` (de 1 a 21). */
export function contraste(a: string, b: string): number {
  const [claro, oscuro] = [luminancia(a), luminancia(b)].sort((x, y) => y - x);
  return (claro + 0.05) / (oscuro + 0.05);
}

/** Mezcla un color `#RRGGBB` con blanco: `factor` 0 = el color tal cual, 1 = blanco. */
export function mezclarConBlanco(hex: string, factor: number): string {
  const canales = [1, 3, 5].map((i) => {
    const c = Number.parseInt(hex.slice(i, i + 2), 16);
    return Math.round(c + (255 - c) * factor);
  });
  return `#${canales.map((c) => c.toString(16).padStart(2, "0")).join("")}`;
}

// D-57 (Sesión 1, docs/DESIGN.md §12): color del negocio dentro del panel "Dovetail". Se usa SOLO en el
// avatar, la barra de 2px del ítem activo y la insignia del nombre; nunca en botones, tarjetas ni texto.
// Si el color no se distingue de la tarjeta (< 3:1, WCAG 1.4.11) se ACLARA mezclándolo con blanco hasta
// llegar (el negocio conserva su tono: el rojo de Zebulum sigue rojo). El acento solo si no es válido.
const CORNFLOWER = "#6798ff";
const TARJETA = "#1e1e1e";
const BLANCO = "#ffffff";
const NEGRO = "#000000";
const MINIMO_NO_TEXTUAL = 3;

const esHex = (valor: string | null | undefined): valor is string => typeof valor === "string" && /^#[0-9a-f]{6}$/i.test(valor);

function luminancia(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = Number.parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Relación de contraste WCAG entre dos colores #RRGGBB (1 a 21). */
export function contraste(a: string, b: string): number {
  const [claro, oscuro] = [luminancia(a), luminancia(b)].sort((x, y) => y - x);
  return (claro + 0.05) / (oscuro + 0.05);
}

// Mezcla con blanco: 0 = el color tal cual, 1 = blanco. Pasos de 2 % para que el resultado sea estable.
const PASO_ACLARADO = 0.02;

function mezclarConBlanco(hex: string, t: number): string {
  const canales = [1, 3, 5].map((i) => {
    const c = Number.parseInt(hex.slice(i, i + 2), 16);
    return Math.round(c + (255 - c) * t);
  });
  return `#${canales.map((c) => c.toString(16).padStart(2, "0")).join("")}`;
}

/**
 * Color del negocio para el panel: el suyo si se distingue de la tarjeta; si no, el mismo tono aclarado
 * hasta llegar a 3:1. Nulo o inválido → acento cornflower.
 */
export function colorTenantPanel(colorPrimario: string | null | undefined): string {
  if (!esHex(colorPrimario)) return CORNFLOWER;
  if (contraste(colorPrimario, TARJETA) >= MINIMO_NO_TEXTUAL) return colorPrimario;
  for (let t = PASO_ACLARADO; t <= 1; t += PASO_ACLARADO) {
    const candidato = mezclarConBlanco(colorPrimario, t);
    if (contraste(candidato, TARJETA) >= MINIMO_NO_TEXTUAL) return candidato;
  }
  return BLANCO;
}

/** Texto que va SOBRE el color del negocio (avatar, insignia): blanco o negro, el de más contraste. */
export function colorTenantTextoSobre(colorPrimario: string | null | undefined): string {
  const fondo = esHex(colorPrimario) ? colorPrimario : CORNFLOWER;
  return contraste(fondo, BLANCO) >= contraste(fondo, NEGRO) ? BLANCO : NEGRO;
}

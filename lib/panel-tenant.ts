// D-57 (Sesión 1, docs/DESIGN.md §12): color del negocio dentro del panel "Dovetail". Se usa SOLO en el
// avatar, la barra de 2px del ítem activo y la insignia del nombre; nunca en botones, tarjetas ni texto.
// Si el color no se distingue de la tarjeta (< 3:1, WCAG 1.4.11) se ACLARA mezclándolo con blanco hasta
// llegar (el negocio conserva su tono: el rojo de Zebulum sigue rojo). El acento solo si no es válido.
import { contraste, esHexValido, mezclarConBlanco } from "@/lib/color";

const CORNFLOWER = "#6798ff";
const TARJETA = "#1e1e1e";
const BLANCO = "#ffffff";
const NEGRO = "#000000";
const MINIMO_NO_TEXTUAL = 3;

// Mezcla con blanco en pasos de 2 % para que el resultado sea estable.
const PASO_ACLARADO = 0.02;

/**
 * Color del negocio para el panel: el suyo si se distingue de la tarjeta; si no, el mismo tono aclarado
 * hasta llegar a 3:1. Nulo o inválido → acento cornflower.
 */
export function colorTenantPanel(colorPrimario: string | null | undefined): string {
  if (!esHexValido(colorPrimario)) return CORNFLOWER;
  if (contraste(colorPrimario, TARJETA) >= MINIMO_NO_TEXTUAL) return colorPrimario;
  for (let t = PASO_ACLARADO; t <= 1; t += PASO_ACLARADO) {
    const candidato = mezclarConBlanco(colorPrimario, t);
    if (contraste(candidato, TARJETA) >= MINIMO_NO_TEXTUAL) return candidato;
  }
  return BLANCO;
}

/** Texto que va SOBRE el color del negocio (avatar, insignia): blanco o negro, el de más contraste. */
export function colorTenantTextoSobre(colorPrimario: string | null | undefined): string {
  const fondo = esHexValido(colorPrimario) ? colorPrimario : CORNFLOWER;
  return contraste(fondo, BLANCO) >= contraste(fondo, NEGRO) ? BLANCO : NEGRO;
}

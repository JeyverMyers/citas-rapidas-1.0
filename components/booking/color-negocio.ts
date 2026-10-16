// Fase 1.5 (opción A): en el mundo claro el color del negocio es SUPERFICIE (botón, avatar, horario
// elegido, paso activo), nunca texto sobre el papel claro: el dorado por defecto daría 2,2:1. El texto
// que va encima se elige por contraste. D-110 (aclarar el color cuando es texto) sigue abierta para
// el mundo oscuro del panel.
import { contraste, esHexValido } from "@/lib/color";

const POR_DEFECTO = "#C5A880";
const TINTA = "#121722";
const BLANCO = "#ffffff";
const NEGRO = "#000000";
const AA = 4.5;

export type ColorNegocio = { fondo: string; texto: string };

/**
 * Color del negocio listo para usar como fondo, con el texto que cumple AA encima: la tinta del mundo
 * Dock o blanco; si ninguno llega (tonos medios), negro puro, que siempre supera 4,58:1.
 */
export function colorNegocio(valor: string | null | undefined): ColorNegocio {
  const fondo = esHexValido(valor) ? valor : POR_DEFECTO;
  const texto = [TINTA, BLANCO].find((c) => contraste(fondo, c) >= AA) ?? NEGRO;
  return { fondo, texto };
}

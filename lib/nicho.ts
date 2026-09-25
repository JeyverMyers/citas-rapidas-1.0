import type { TipoNegocio } from "@prisma/client";

export type NichoLabels = {
  /** Sustantivo singular del negocio, p.ej. "Barbería". */
  negocioSingular: string;
  /** Sustantivo plural del negocio, p.ej. "Barberías". */
  negocioPlural: string;
  /** Sustantivo singular del profesional, p.ej. "Barbero". */
  profesionalSingular: string;
  /** Sustantivo plural del profesional, p.ej. "Barberos". */
  profesionalPlural: string;
  /** Emoji representativo del nicho, para selector y etiquetas. */
  icono: string;
};

export const NICHO_LABELS: Record<TipoNegocio, NichoLabels> = {
  barberia: {
    negocioSingular: "Barbería",
    negocioPlural: "Barberías",
    profesionalSingular: "Barbero",
    profesionalPlural: "Barberos",
    icono: "💈",
  },
  unas: {
    negocioSingular: "Estudio de uñas",
    negocioPlural: "Estudios de uñas",
    profesionalSingular: "Manicurista",
    profesionalPlural: "Manicuristas",
    icono: "💅",
  },
  spa: {
    negocioSingular: "Spa",
    negocioPlural: "Spas",
    profesionalSingular: "Terapeuta",
    profesionalPlural: "Terapeutas",
    icono: "🧖",
  },
  tatuajes: {
    negocioSingular: "Estudio de tatuajes",
    negocioPlural: "Estudios de tatuajes",
    profesionalSingular: "Tatuador",
    profesionalPlural: "Tatuadores",
    icono: "🎨",
  },
  otro: {
    negocioSingular: "Negocio",
    negocioPlural: "Negocios",
    profesionalSingular: "Profesional",
    profesionalPlural: "Profesionales",
    icono: "📅",
  },
};

/**
 * Lista de tipos de negocio disponibles, derivada del propio registro para
 * que el selector y las validaciones no puedan desincronizarse.
 */
export const TIPO_NEGOCIO_OPCIONES = Object.keys(NICHO_LABELS) as TipoNegocio[];

/**
 * Devuelve las etiquetas del nicho indicado. Ante un valor desconocido,
 * vacío o heredado del prototipo cae en "otro" (etiquetas genéricas).
 */
export function getLabels(tipo: TipoNegocio | null | undefined): NichoLabels {
  if (tipo && Object.prototype.hasOwnProperty.call(NICHO_LABELS, tipo)) {
    return NICHO_LABELS[tipo];
  }
  return NICHO_LABELS.otro;
}

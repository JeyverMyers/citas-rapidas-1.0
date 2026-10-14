// Anti-spam liviano para las reservas públicas (Fase 13, D-111). Se suma al límite por IP:
// frena bots simples, no a uno dirigido (la marca de tiempo viaja en el cuerpo y se puede falsificar).

/** Una persona no completa el wizard en menos de esto desde que se sirvió la página. */
export const MIN_MS_LLENADO = 2000;

export type MotivoSpam = "senuelo" | "muy_rapido" | "sin_tiempo";

type SenalesEnvio = {
  /** Campo señuelo, invisible para personas: si trae algo, lo llenó un bot. */
  website?: string;
  /** Instante (ms) en que el servidor sirvió `/reservar`; lo devuelve el wizard. */
  iniciadoEn?: number;
};

/** Devuelve por qué el envío parece de un bot, o `null` si pasa. */
export function motivoSpam({ website, iniciadoEn }: SenalesEnvio, ahora: number = Date.now()): MotivoSpam | null {
  if (website !== undefined && website.length > 0) return "senuelo";
  if (iniciadoEn === undefined) return "sin_tiempo";
  const transcurrido = ahora - iniciadoEn;
  if (transcurrido < MIN_MS_LLENADO) return "muy_rapido";
  return null;
}

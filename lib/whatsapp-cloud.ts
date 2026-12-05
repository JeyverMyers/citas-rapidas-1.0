// Envío de plantillas por la WhatsApp Cloud API de Meta (recordatorios automáticos de citas).
// Credenciales solo por variables de entorno del servidor; nunca se registran ni se devuelven.

const GRAPH_URL = "https://graph.facebook.com/v21.0";
const TIMEOUT_MS = 10_000;
const PLANTILLA_POR_DEFECTO = "recordatorio_cita";
/** Plantilla de muestra de Meta: sin variables y en inglés. Sirve mientras la propia está en revisión. */
const PLANTILLA_MUESTRA = "hello_world";

export interface ConfigWhatsapp {
  token: string;
  phoneNumberId: string;
  plantilla: string;
  idioma: string;
}

export type ResultadoEnvio = { ok: true; id: string } | { ok: false; error: string; codigo?: number };

type Entorno = Record<string, string | undefined>;

/** Configuración desde el entorno, o `null` si falta el token o el Phone number ID. */
export function configWhatsapp(env: Entorno = process.env): ConfigWhatsapp | null {
  const token = env.WHATSAPP_TOKEN?.trim();
  const phoneNumberId = env.WHATSAPP_PHONE_NUMBER_ID?.trim();
  if (!token || !phoneNumberId) return null;
  const plantilla = env.WHATSAPP_PLANTILLA?.trim() || PLANTILLA_POR_DEFECTO;
  const idioma = env.WHATSAPP_PLANTILLA_IDIOMA?.trim() || (plantilla === PLANTILLA_MUESTRA ? "en_US" : "es");
  return { token, phoneNumberId, plantilla, idioma };
}

/** Cuerpo del mensaje de plantilla. La de muestra de Meta no lleva variables. */
export function cuerpoPlantilla(config: ConfigWhatsapp, para: string, parametros: string[]) {
  const conVariables = config.plantilla !== PLANTILLA_MUESTRA && parametros.length > 0;
  return {
    messaging_product: "whatsapp",
    to: para,
    type: "template",
    template: {
      name: config.plantilla,
      language: { code: config.idioma },
      ...(conVariables
        ? { components: [{ type: "body", parameters: parametros.map((text) => ({ type: "text", text })) }] }
        : {}),
    },
  };
}

/** Mensaje para el dueño del negocio según el código de error de Meta. */
export function mensajeErrorWhatsapp(codigo: number | undefined): string {
  switch (codigo) {
    case 131030:
      return "Número no autorizado: en modo prueba solo se envía a los números verificados en Meta";
    case 131026:
      return "El número no tiene WhatsApp o no puede recibir el mensaje";
    case 132001:
      return "La plantilla no existe en ese idioma o aún no está aprobada";
    case 132000:
      return "La plantilla no coincide con los datos enviados";
    case 190:
      return "El token de WhatsApp no es válido o venció";
    case 131056:
    case 130429:
      return "Demasiados mensajes seguidos; intenta en unos minutos";
    default:
      return codigo ? `WhatsApp rechazó el envío (código ${codigo})` : "WhatsApp rechazó el envío";
  }
}

export async function enviarPlantilla(
  config: ConfigWhatsapp,
  para: string,
  parametros: string[],
  fetchFn: typeof fetch = fetch,
): Promise<ResultadoEnvio> {
  try {
    const res = await fetchFn(`${GRAPH_URL}/${config.phoneNumberId}/messages`, {
      method: "POST",
      headers: { Authorization: `Bearer ${config.token}`, "Content-Type": "application/json" },
      body: JSON.stringify(cuerpoPlantilla(config, para, parametros)),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const data = (await res.json().catch(() => null)) as {
      messages?: { id?: string }[];
      error?: { code?: number };
    } | null;
    const id = data?.messages?.[0]?.id;
    if (res.ok && id) return { ok: true, id };
    const codigo = data?.error?.code;
    return { ok: false, error: mensajeErrorWhatsapp(codigo), codigo };
  } catch {
    return { ok: false, error: "No se pudo conectar con WhatsApp" };
  }
}

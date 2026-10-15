import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Email inválido"),
  password: z.string().min(4, "Contraseña requerida"),
});

export const disponibilidadQuerySchema = z.object({
  negocioId: z.string().min(1),
  profesionalId: z.string().min(1).optional(),
  fecha: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Fecha YYYY-MM-DD"),
  duracion: z.coerce.number().int().min(10).max(240).optional(),
  hold: z.enum(["true", "false"]).optional(),
  slot: z.string().optional(),
  servicioId: z.string().optional(),
});

// D-47 (Ley 1581): la autorización de datos es obligatoria en los formularios públicos.
const aceptaDatosSchema = z.literal(true, {
  errorMap: () => ({ message: "Debes autorizar el tratamiento de tus datos" }),
});

export const crearCitaSchema = z.object({
  negocioId: z.string().min(1),
  profesionalId: z.string().min(1).optional(),
  servicioId: z.string().min(1),
  fecha: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  horaInicio: z
    .string()
    .regex(/^\d{2}:\d{2}$/, "Formato HH:MM"),
  nombre: z.string().min(2),
  telefono: z.string().min(7),
  // D-66: metodoPago es solo la intención del cliente. El abono NO se acepta desde
  // el navegador: lo registra el servidor cuando hay un pago verificado.
  metodoPago: z.enum(["wompi", "nequi", "efectivo"]).default("efectivo"),
  cualquierProfesional: z.boolean().optional(),
  // D-111: señuelo y marca de tiempo del anti-spam (lib/antispam.ts). No se guardan.
  website: z.string().max(200).optional(),
  iniciadoEn: z.number().int().positive().optional(),
  aceptaDatos: aceptaDatosSchema,
});

export const profesionalSchema = z.object({
  negocioId: z.string().min(1),
  nombre: z.string().min(2),
  fotoUrl: z.string().url().optional().or(z.literal(""))
    .or(z.string().startsWith("/")),
  comision: z.coerce.number().int().min(0).max(100).default(50),
  activo: z.boolean().default(true),
  servicioIds: z.array(z.string()).optional(),
});

export const servicioSchema = z.object({
  negocioId: z.string().min(1),
  nombre: z.string().min(2),
  duracion: z.coerce.number().int().positive(),
  precio: z.coerce.number().positive(),
  activo: z.boolean().default(true),
});

export const clienteSchema = z.object({
  negocioId: z.string().min(1),
  nombre: z.string().min(2),
  telefono: z.string().min(7),
  notas: z.string().optional(),
});

// D-94: largos máximos; antes cualquier texto llegaba a la DB y a la página pública.
// D-104: el formulario manda los campos vacíos como null; se aceptan y se guardan vacíos.
export const configNegocioSchema = z.object({
  nombre: z.string().min(2).max(80).optional(),
  logoUrl: z.string().max(500).nullish(),
  colorPrimario: z.string().regex(/^#([0-9A-Fa-f]{6})$/).optional(),
  direccion: z.string().max(200).nullish(),
  whatsapp: z.string().max(20).nullish(),
  instagram: z.string().max(60).nullish(),
});

// D-94: filtros de GET /api/citas. Una fecha imposible (2026-13-45) también se rechaza.
export const citasQuerySchema = z.object({
  fecha: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Fecha YYYY-MM-DD")
    .refine((v) => !Number.isNaN(Date.parse(`${v}T00:00:00.000Z`)), "Fecha inválida")
    .optional(),
  profesionalId: z.string().min(1).optional(),
});

export const estadoCitaSchema = z.object({
  estado: z.enum(["pendiente", "confirmada", "en_silla", "completada", "cancelada", "no_show"]),
});

export const horariosUpdateSchema = z.array(z.object({
  diaSemana: z.number().int().min(0).max(6),
  horaInicio: z.string().regex(/^\d{2}:\d{2}$/, "Formato HH:MM"),
  horaFin: z.string().regex(/^\d{2}:\d{2}$/, "Formato HH:MM"),
  activo: z.boolean()
}))
  .length(7, "Deben ser exactamente 7 días")
  .refine(arr => new Set(arr.map(h => h.diaSemana)).size === 7, "Los 7 días deben ser únicos (0-6)")
  .refine(
    (arr) => arr.every((h) => !h.activo || h.horaInicio < h.horaFin),
    "La hora de cierre debe ser mayor a la de apertura"
  );

// D-56: formulario "Quiero mi página" de la landing. `sitioWeb` es un señuelo anti-bots:
// las personas no lo ven; si llega con contenido, el endpoint descarta la solicitud.
export const solicitudContactoSchema = z.object({
  nombre: z.string().trim().min(2, "Escribe tu nombre").max(80),
  nombreNegocio: z.string().trim().min(2, "Escribe el nombre de tu negocio").max(80),
  tipoNegocio: z.enum(["barberia", "unas", "spa", "tatuajes", "otro"]),
  whatsapp: z.string().trim().regex(/^\+?[\d\s-]{7,20}$/, "Escribe un número de WhatsApp válido"),
  mensaje: z.string().trim().max(500, "El mensaje es demasiado largo").optional(),
  sitioWeb: z.string().optional(),
  aceptaDatos: aceptaDatosSchema,
});

// Fase 7.2: el cliente solo elige el plan; monto y referencia los pone el servidor.
export const wompiCheckoutSchema = z.object({
  planId: z.string().min(1),
});

// D-69: el PATCH del super-admin cambia plan o estado de un negocio (los 6 estados del enum).
export const superAdminNegocioPatchSchema = z.object({
  id: z.string().min(1),
  plan: z.enum(["basico", "pro", "premium"]).optional(),
  estadoSuscripcion: z.enum(["pendiente", "activa", "vencida", "pausada", "cancelada", "suspendida"]).optional(),
});

export const superAdminNegocioSchema = z.object({
  nombre: z.string().min(2),
  slug: z.string().min(2).regex(/^[a-z0-9-]+$/),
  plan: z.enum(["basico", "pro", "premium"]),
  estadoSuscripcion: z.enum(["activa", "vencida", "pausada"]),
  tipoNegocio: z.enum(["barberia", "unas", "spa", "tatuajes", "otro"]).default("barberia"),
  fechaVencimiento: z.string().optional(),
  adminEmail: z.string().email(),
  adminNombre: z.string().min(2),
  // D-40: la genera el servidor. Solo se envía si el super admin define una manual.
  adminPassword: z.string().min(8, "Mínimo 8 caracteres").optional(),
  horarios: horariosUpdateSchema,
});

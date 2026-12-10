// Estados de cita con su color en la agenda (§12: todos ≥ 3:1 sobre el fondo del panel).
export const ESTADOS = ["pendiente", "confirmada", "en_silla", "completada", "cancelada", "no_show"] as const;
export type EstadoCita = (typeof ESTADOS)[number];

export const ETIQUETA_ESTADO: Record<string, string> = {
  pendiente: "Pendiente",
  confirmada: "Confirmada",
  en_silla: "En silla",
  completada: "Completada",
  cancelada: "Cancelada",
  no_show: "No asistió",
};

export const COLOR_ESTADO: Record<string, string> = {
  pendiente: "#fbbf24",
  confirmada: "#2dd4bf",
  en_silla: "#6798ff",
  completada: "#a7a7a7",
  cancelada: "#f87171",
  no_show: "#f87171",
};

/** Cancelada y no asistió ya no ocupan la silla: se muestran tachadas y apagadas. */
export const estadoInactivo = (estado: string) => estado === "cancelada" || estado === "no_show";

/** Leyenda: los estados que el profesional distingue de un vistazo. */
export const LEYENDA: EstadoCita[] = ["pendiente", "confirmada", "en_silla", "completada", "cancelada"];

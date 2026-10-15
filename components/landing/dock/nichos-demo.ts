import type { TipoNegocio } from "@prisma/client";

// D-122: negocios de EJEMPLO por nicho para la maqueta del hero y la vista previa del formulario.
// Son ficticios y la interfaz los rotula "Ejemplo": no son clientes reales de la plataforma.
export type ServicioDemo = { nombre: string; minutos: number; precio: number };

export type NichoDemo = {
  pestana: string;
  negocio: string;
  profesional: string;
  servicios: ServicioDemo[];
  hora: string;
  /** Color del negocio de ejemplo (botones de su página de reservas). */
  color: string;
  /** Tono del degradado del hero para este nicho: de arriba (canvas) hacia este color. */
  tono: string;
  tonoSuave: string;
};

export const NICHOS_DEMO: Record<TipoNegocio, NichoDemo> = {
  barberia: {
    pestana: "Barbería",
    negocio: "Barbería El Puerto",
    profesional: "Andrés",
    servicios: [
      { nombre: "Corte clásico", minutos: 40, precio: 25000 },
      { nombre: "Corte y barba", minutos: 60, precio: 35000 },
      { nombre: "Perfilado de barba", minutos: 20, precio: 12000 },
    ],
    hora: "4:30 p. m.",
    color: "#1d3a63",
    tono: "#bcd9ff",
    tonoSuave: "#e3eeff",
  },
  unas: {
    pestana: "Uñas",
    negocio: "Lu Nails Studio",
    profesional: "Luisa",
    servicios: [
      { nombre: "Semipermanente", minutos: 60, precio: 45000 },
      { nombre: "Manicure tradicional", minutos: 40, precio: 25000 },
      { nombre: "Pedicure spa", minutos: 60, precio: 40000 },
    ],
    hora: "11:00 a. m.",
    color: "#b0285f",
    tono: "#ffd9e6",
    tonoSuave: "#fff0f5",
  },
  spa: {
    pestana: "Spa",
    negocio: "Spa Brisa",
    profesional: "Camila",
    servicios: [
      { nombre: "Masaje relajante", minutos: 60, precio: 90000 },
      { nombre: "Limpieza facial", minutos: 75, precio: 110000 },
      { nombre: "Exfoliación corporal", minutos: 45, precio: 70000 },
    ],
    hora: "3:00 p. m.",
    color: "#2f6b4f",
    tono: "#d5eedf",
    tonoSuave: "#f0f8f2",
  },
  tatuajes: {
    pestana: "Tatuajes",
    negocio: "Tinta Sur Studio",
    profesional: "Mateo",
    servicios: [
      { nombre: "Valoración de diseño", minutos: 30, precio: 30000 },
      { nombre: "Tatuaje pequeño", minutos: 90, precio: 150000 },
      { nombre: "Sesión por hora", minutos: 60, precio: 120000 },
    ],
    hora: "6:00 p. m.",
    color: "#4b2bb8",
    tono: "#e2dbff",
    tonoSuave: "#f4f0ff",
  },
  otro: {
    pestana: "Otro",
    negocio: "Peluquería Nova",
    profesional: "Sara",
    servicios: [
      { nombre: "Corte y peinado", minutos: 50, precio: 38000 },
      { nombre: "Cepillado", minutos: 30, precio: 22000 },
      { nombre: "Tinte completo", minutos: 120, precio: 95000 },
    ],
    hora: "9:00 a. m.",
    color: "#8a4b14",
    tono: "#ffe6c7",
    tonoSuave: "#fff6ea",
  },
};

// Miles con punto, como en Colombia. A mano para que servidor y navegador den el mismo texto.
export function precioCorto(valor: number): string {
  return `$${String(valor).replace(/\B(?=(\d{3})+(?!\d))/g, ".")}`;
}

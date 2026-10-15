// test-consentimiento.mts — D-47: sin la casilla de datos no se acepta la reserva ni el contacto.
// Prueba pura, no toca la base. Uso: npx tsx --tsconfig tsconfig.json scripts/test-consentimiento.mts
import { crearCitaSchema, solicitudContactoSchema } from "@/lib/validations";

const casos: { caso: string; esperado: unknown; obtenido: unknown }[] = [];
const check = (caso: string, esperado: unknown, obtenido: unknown) => casos.push({ caso, esperado, obtenido });

const cita = {
  negocioId: "n1", servicioId: "s1", fecha: "2026-11-02", horaInicio: "10:00",
  nombre: "Ana Pérez", telefono: "3001234567",
};
check("Reserva sin casilla → rechazada", false, crearCitaSchema.safeParse(cita).success);
check("Reserva con casilla en false → rechazada", false, crearCitaSchema.safeParse({ ...cita, aceptaDatos: false }).success);
check("Reserva con casilla aceptada → válida", true, crearCitaSchema.safeParse({ ...cita, aceptaDatos: true }).success);

const contacto = { nombre: "Ana", nombreNegocio: "Barbería Ana", tipoNegocio: "barberia", whatsapp: "3001234567" };
check("Contacto sin casilla → rechazado", false, solicitudContactoSchema.safeParse(contacto).success);
check("Contacto con casilla aceptada → válido", true, solicitudContactoSchema.safeParse({ ...contacto, aceptaDatos: true }).success);
const error = solicitudContactoSchema.safeParse(contacto);
check("Mensaje claro si falta la casilla", "Debes autorizar el tratamiento de tus datos",
  error.success ? null : error.error.errors.find((e) => e.path[0] === "aceptaDatos")?.message);

const fallos = casos.filter((c) => JSON.stringify(c.esperado) !== JSON.stringify(c.obtenido));
console.table(casos.map((c) => ({ ...c, ok: !fallos.includes(c) })));
if (fallos.length > 0) {
  console.error(`PRUEBA FALLIDA — ${fallos.length} de ${casos.length}`);
  process.exitCode = 1;
} else {
  console.log(`PRUEBA OK — ${casos.length} casos`);
}

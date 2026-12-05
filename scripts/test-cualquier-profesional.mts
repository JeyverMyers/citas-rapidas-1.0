// test-cualquier-profesional.mts — "Cualquier profesional" encuentra a alguien aunque el negocio
// no haya asignado servicios a sus profesionales (el panel aún no permite asignarlos).
// Crea un negocio temporal en la base de desarrollo y lo borra al terminar.
// Uso: npx tsx --tsconfig tsconfig.json scripts/test-cualquier-profesional.mts
import { randomBytes } from "node:crypto";
import { exigirBaseDeDesarrollo } from "./guardia-db";

exigirBaseDeDesarrollo();
const { prisma } = await import("@/lib/prisma");
const { pickAnyProfesional } = await import("@/lib/availability");

const sufijo = randomBytes(4).toString("hex");
const FECHA = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
const hora = (h: string) => new Date(`1970-01-01T${h}:00.000Z`);

const negocio = await prisma.negocio.create({
  data: { nombre: `test-any-${sufijo}`, slug: `test-any-${sufijo}`, tipoNegocio: "barberia" },
});
let fallos = 0;
try {
  await prisma.horario.createMany({
    data: [0, 1, 2, 3, 4, 5, 6].map((d) => ({ negocioId: negocio.id, diaSemana: d, horaInicio: hora("09:00"), horaFin: hora("19:00") })),
  });
  const [corte, tinte] = await Promise.all(
    ["Corte", "Tinte"].map((nombre) => prisma.servicio.create({ data: { negocioId: negocio.id, nombre, duracion: 30, precio: 10000 } })),
  );
  const elegido = async (servicioId: string) =>
    (await pickAnyProfesional({ negocioId: negocio.id, servicioId, fecha: FECHA, duracion: 30 }))?.profesional.nombre ?? null;

  const sinServicios = await prisma.profesional.create({ data: { negocioId: negocio.id, nombre: "B-sin-servicios" } });
  const resultados: [string, string | null, string | null][] = [];
  resultados.push(["Sin servicios asignados: lo encuentra", await elegido(corte.id), "B-sin-servicios"]);

  // "A-solo-tinte" va primero en orden alfabético, pero no debe salir para Corte.
  await prisma.profesional.create({ data: { negocioId: negocio.id, nombre: "A-solo-tinte", servicios: { connect: { id: tinte.id } } } });
  resultados.push(["Asignado a otro servicio: no lo elige", await elegido(corte.id), "B-sin-servicios"]);
  resultados.push(["Asignado a ese servicio: lo elige primero", await elegido(tinte.id), "A-solo-tinte"]);

  await prisma.profesional.update({ where: { id: sinServicios.id }, data: { activo: false } });
  resultados.push(["Inactivo y sin servicios: no lo elige", await elegido(corte.id), null]);

  for (const [caso, obtenido, esperado] of resultados) {
    const ok = obtenido === esperado;
    if (!ok) fallos++;
    console.log(`${ok ? "✅" : "❌"} ${caso} (esperado ${esperado}, obtenido ${obtenido})`);
  }
  console.log(fallos ? `PRUEBA FALLIDA — ${fallos} de ${resultados.length}` : `PRUEBA OK — ${resultados.length} casos`);
} finally {
  await prisma.negocio.delete({ where: { id: negocio.id } });
  await prisma.$disconnect();
}
process.exit(fallos ? 1 : 0);

// carga-negocio.mts — Negocio temporal para la prueba de carga (carga/flujo-cliente.js).
// Solo en la base de DESARROLLO (guardia-db). Nunca contra producción.
//
// Uso:  npx tsx scripts/carga-negocio.mts crear <archivo.json>   → crea el negocio y escribe sus ids
//       npx tsx scripts/carga-negocio.mts borrar                 → borra todo lo que dejó la prueba
import { randomBytes } from "node:crypto";
import { writeFileSync } from "node:fs";
import { PrismaClient } from "@prisma/client";
import { exigirBaseDeDesarrollo } from "./guardia-db";

const PREFIX = "carga-k6-";

exigirBaseDeDesarrollo();
const prisma = new PrismaClient();

async function borrar() {
  const negocios = await prisma.negocio.findMany({ where: { slug: { startsWith: PREFIX } }, select: { id: true } });
  const ids = negocios.map((n) => n.id);
  if (ids.length === 0) return { negocios: 0, citas: 0 };
  const enNegocio = { negocioId: { in: ids } };
  const citas = await prisma.cita.deleteMany({ where: enNegocio });
  await prisma.cliente.deleteMany({ where: enNegocio });
  await prisma.horario.deleteMany({ where: enNegocio });
  await prisma.hold.deleteMany({ where: { profesional: enNegocio } });
  await prisma.profesional.deleteMany({ where: enNegocio });
  await prisma.servicio.deleteMany({ where: enNegocio });
  await prisma.negocio.deleteMany({ where: { id: { in: ids } } });
  return { negocios: ids.length, citas: citas.count };
}

async function crear(archivo: string) {
  await borrar(); // una sola prueba a la vez
  const negocio = await prisma.negocio.create({
    data: { slug: `${PREFIX}${randomBytes(3).toString("hex")}`, nombre: "Barbería Prueba de Carga" },
  });
  const servicios = await Promise.all(
    [
      ["Corte clásico", 30, 25000],
      ["Barba", 20, 15000],
      ["Corte y barba", 45, 38000],
    ].map(([nombre, duracion, precio]) =>
      prisma.servicio.create({
        data: { negocioId: negocio.id, nombre: String(nombre), duracion: Number(duracion), precio: Number(precio) },
      }),
    ),
  );
  for (const nombre of ["Andrés", "Julián", "Mateo", "Camilo"]) {
    await prisma.profesional.create({
      data: { negocioId: negocio.id, nombre, servicios: { connect: servicios.map((s) => ({ id: s.id })) } },
    });
  }
  const datos = { slug: negocio.slug, negocioId: negocio.id, servicios: servicios.map((s) => s.id) };
  writeFileSync(archivo, JSON.stringify(datos));
  console.log(`Negocio de carga creado: /c/${negocio.slug} (4 profesionales, 3 servicios)`);
}

try {
  const [modo, archivo] = process.argv.slice(2);
  if (modo === "crear" && archivo) await crear(archivo);
  else if (modo === "borrar") console.log("Borrado:", await borrar());
  else throw new Error("Uso: carga-negocio.mts crear <archivo.json> | borrar");
} finally {
  await prisma.$disconnect();
}

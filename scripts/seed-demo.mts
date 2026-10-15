// seed-demo.mts — Negocio de demostración para capturas del panel (D-87).
// Crea "Estudio Bella" (uñas) con profesionales, servicios, horarios, clientes y citas de ejemplo.
// Todos los nombres son genéricos e inventados y los teléfonos son ficticios (300 000 01xx):
// no hay datos de personas reales. La password del admin se genera al crear y se escribe en
// la ruta que se pase en --cred (fuera del repo); nunca se imprime.
//
// Uso:
//   npx tsx --tsconfig tsconfig.json scripts/seed-demo.mts crear --cred <ruta-fuera-del-repo>.json
//   npx tsx --tsconfig tsconfig.json scripts/seed-demo.mts borrar
//
// El demo no se queda en la base: crearlo, capturar y borrarlo en la misma sesión. Mientras
// existe aparece en /negocios (está operativo); no correrlo contra producción.
import { randomBytes } from "node:crypto";
import { writeFileSync } from "node:fs";
import bcrypt from "bcryptjs";
import { PrismaClient, type EstadoCita } from "@prisma/client";
import { instanteCita, toMinutes } from "@/lib/utils";
import { exigirBaseDeDesarrollo } from "./guardia-db.mts";

const SLUG = "demo-citas-rapidas";
const ADMIN_EMAIL = "demo-admin@example.test";
const DIA_MS = 24 * 60 * 60 * 1000;
// D-118: abortar antes de cualquier consulta si la base no es de desarrollo.
exigirBaseDeDesarrollo();
const prisma = new PrismaClient();

const hora = (hhmm: string) => new Date(`1970-01-01T${hhmm}:00.000Z`);
const sumarMin = (hhmm: string, min: number) => {
  const [h, m] = hhmm.split(":").map(Number);
  const total = h * 60 + m + min;
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
};
/** Fecha calendario de Bogotá desplazada `dias` respecto de hoy, como DATE (medianoche UTC). */
function fechaBogota(dias: number) {
  const hoy = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Bogota" }).format(new Date());
  return new Date(new Date(`${hoy}T00:00:00.000Z`).getTime() + dias * DIA_MS);
}

const SERVICIOS = [
  { nombre: "Manicure tradicional", duracion: 40, precio: 25000 },
  { nombre: "Manicure semipermanente", duracion: 60, precio: 45000 },
  { nombre: "Pedicure spa", duracion: 60, precio: 50000 },
  { nombre: "Uñas acrílicas", duracion: 120, precio: 90000 },
  { nombre: "Retiro de semipermanente", duracion: 20, precio: 15000 },
];
const PROFESIONALES = ["Laura M.", "Camila R.", "Sofía P."];
const CLIENTES = ["Valentina G.", "Mariana T.", "Daniela C.", "Natalia V.", "Paula A.", "Andrea L.", "Juliana S.", "Carolina B."];

// [día relativo a hoy, profesional, servicio, hora, cliente, estado, método]
type FilaCita = [number, number, number, string, number, EstadoCita, "efectivo" | "nequi" | "wompi"];
const CITAS: FilaCita[] = [
  [-3, 0, 1, "09:00", 0, "completada", "nequi"],
  [-3, 1, 2, "10:00", 1, "completada", "efectivo"],
  [-2, 0, 3, "09:00", 2, "completada", "nequi"],
  [-2, 2, 0, "14:00", 3, "no_show", "efectivo"],
  [-1, 1, 1, "11:00", 4, "completada", "efectivo"],
  [-1, 2, 4, "16:00", 5, "cancelada", "efectivo"],
  [0, 0, 1, "09:00", 6, "completada", "nequi"],
  [0, 0, 0, "10:30", 7, "en_silla", "efectivo"],
  [0, 1, 2, "11:00", 0, "confirmada", "nequi"],
  [0, 2, 3, "14:00", 1, "confirmada", "efectivo"],
  [0, 1, 4, "16:00", 2, "pendiente", "efectivo"],
  [1, 0, 1, "09:30", 3, "confirmada", "nequi"],
  [1, 2, 2, "15:00", 4, "pendiente", "efectivo"],
  [2, 1, 0, "10:00", 5, "pendiente", "efectivo"],
  [3, 0, 3, "13:00", 6, "confirmada", "nequi"],
];

async function crear(credPath: string) {
  if (await prisma.negocio.findUnique({ where: { slug: SLUG } })) throw new Error("El demo ya existe: borrarlo antes de crearlo otra vez.");
  const password = randomBytes(12).toString("base64url");

  const negocio = await prisma.negocio.create({
    data: {
      slug: SLUG,
      nombre: "Estudio Bella",
      tipoNegocio: "unas",
      colorPrimario: "#D4A5A5",
      direccion: "Calle 00 # 00-00 (ejemplo)",
      estadoSuscripcion: "activa",
      fechaVencimiento: new Date(Date.now() + 30 * DIA_MS),
      usuarios: { create: { email: ADMIN_EMAIL, password: bcrypt.hashSync(password, 10), rol: "admin_negocio", nombre: "Admin demo" } },
      horarios: {
        create: Array.from({ length: 7 }, (_, dia) => ({ diaSemana: dia, horaInicio: hora("09:00"), horaFin: hora("19:00"), activo: dia !== 0 })),
      },
    },
  });
  const servicios = await Promise.all(SERVICIOS.map((s) => prisma.servicio.create({ data: { ...s, negocioId: negocio.id } })));
  const profesionales = await Promise.all(
    PROFESIONALES.map((nombre) =>
      prisma.profesional.create({
        data: { negocioId: negocio.id, nombre, comision: 50, servicios: { connect: servicios.map((s) => ({ id: s.id })) } },
      }),
    ),
  );
  const clientes = await Promise.all(
    CLIENTES.map((nombre, i) =>
      prisma.cliente.create({ data: { negocioId: negocio.id, nombre, telefono: `30000001${String(i).padStart(2, "0")}` } }),
    ),
  );

  for (const [dia, p, s, inicio, c, estado, metodoPago] of CITAS) {
    const servicio = servicios[s];
    await prisma.cita.create({
      data: {
        negocioId: negocio.id,
        clienteId: clientes[c].id,
        profesionalId: profesionales[p].id,
        servicioId: servicio.id,
        fecha: fechaBogota(dia),
        horaInicio: hora(inicio),
        horaFin: hora(sumarMin(inicio, servicio.duracion)),
        estado,
        precioFinal: servicio.precio,
        metodoPago,
      },
    });
  }
  // Visitas de cada cliente según sus citas completadas.
  for (const cliente of clientes) {
    const completadas = await prisma.cita.findMany({
      where: { clienteId: cliente.id, estado: "completada" },
      select: { fecha: true, horaInicio: true },
      orderBy: { fecha: "desc" },
    });
    if (completadas.length > 0) {
      // Como en la app: ultimaVisita es un instante real (la hora de la cita en Bogotá), no un DATE.
      const ultima = instanteCita(completadas[0].fecha, toMinutes(completadas[0].horaInicio));
      await prisma.cliente.update({ where: { id: cliente.id }, data: { totalVisitas: completadas.length, ultimaVisita: ultima } });
    }
  }

  writeFileSync(credPath, JSON.stringify({ email: ADMIN_EMAIL, password, slug: SLUG }));
  console.log(`Demo creado: /c/${SLUG} · ${servicios.length} servicios · ${profesionales.length} profesionales · ${clientes.length} clientes · ${CITAS.length} citas`);
}

async function borrar() {
  const negocio = await prisma.negocio.findUnique({ where: { slug: SLUG }, select: { id: true } });
  if (!negocio) {
    console.log("No hay demo que borrar.");
    return;
  }
  // Cita y Usuario frenan el borrado del negocio (Restrict); el resto cae en cascada.
  const citas = await prisma.cita.deleteMany({ where: { negocioId: negocio.id } });
  const usuarios = await prisma.usuario.deleteMany({ where: { negocioId: negocio.id } });
  await prisma.negocio.delete({ where: { id: negocio.id } });
  console.log(`Demo borrado: ${citas.count} citas, ${usuarios.count} usuario(s) y el negocio con sus servicios, profesionales, clientes y horarios.`);
}

try {
  const [cmd, flag, ruta] = process.argv.slice(2);
  if (cmd === "crear") {
    if (flag !== "--cred" || !ruta) throw new Error("Uso: crear --cred <ruta-fuera-del-repo>.json");
    await crear(ruta);
  } else if (cmd === "borrar") {
    await borrar();
  } else {
    throw new Error("Comando: crear --cred <ruta> | borrar");
  }
} catch (error) {
  console.error("❌", error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}

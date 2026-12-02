// seed-demo.mts — Negocios de demostración para capturas y uso educativo (D-87).
// Dos demos: "Estudio Bella" (uñas, por defecto) y "Barbería El Corte" (--nicho barberia), cada uno con
// profesionales, servicios, horarios, clientes y citas de ejemplo.
// Todos los nombres son genéricos e inventados y los teléfonos son ficticios (300 000 0xxx):
// no hay datos de personas reales. La password del admin se genera al crear y se escribe en
// la ruta que se pase en --cred (fuera del repo); nunca se imprime.
//
// Uso:
//   npx tsx --tsconfig tsconfig.json scripts/seed-demo.mts crear --cred <ruta-fuera-del-repo>.json [--nicho barberia]
//   npx tsx --tsconfig tsconfig.json scripts/seed-demo.mts borrar [--nicho barberia]
//
// Mientras existe, el demo aparece en /negocios (está operativo); no correrlo contra producción.
import { randomBytes } from "node:crypto";
import { writeFileSync } from "node:fs";
import bcrypt from "bcryptjs";
import { PrismaClient, type EstadoCita, type TipoNegocio } from "@prisma/client";
import { instanteCita, toMinutes } from "@/lib/utils";
import { exigirBaseDeDesarrollo } from "./guardia-db";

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

// [día relativo a hoy, profesional, servicio, hora, cliente, estado, método]
type FilaCita = [number, number, number, string, number, EstadoCita, "efectivo" | "nequi" | "wompi"];
type Demo = {
  slug: string;
  email: string;
  nombre: string;
  tipoNegocio: TipoNegocio;
  color: string;
  prefijoTelefono: string;
  servicios: { nombre: string; duracion: number; precio: number }[];
  profesionales: string[];
  clientes: string[];
  citas: FilaCita[];
};

const DEMOS: Record<string, Demo> = {
  unas: {
    slug: "demo-citas-rapidas",
    email: "demo-admin@example.test",
    nombre: "Estudio Bella",
    tipoNegocio: "unas",
    color: "#D4A5A5",
    prefijoTelefono: "30000001",
    servicios: [
      { nombre: "Manicure tradicional", duracion: 40, precio: 25000 },
      { nombre: "Manicure semipermanente", duracion: 60, precio: 45000 },
      { nombre: "Pedicure spa", duracion: 60, precio: 50000 },
      { nombre: "Uñas acrílicas", duracion: 120, precio: 90000 },
      { nombre: "Retiro de semipermanente", duracion: 20, precio: 15000 },
    ],
    profesionales: ["Laura M.", "Camila R.", "Sofía P."],
    clientes: ["Valentina G.", "Mariana T.", "Daniela C.", "Natalia V.", "Paula A.", "Andrea L.", "Juliana S.", "Carolina B."],
    citas: [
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
    ],
  },
  barberia: {
    slug: "demo-barberia",
    email: "demo-barberia@example.test",
    nombre: "Barbería El Corte",
    tipoNegocio: "barberia",
    color: "#1F4E79",
    prefijoTelefono: "30000002",
    servicios: [
      { nombre: "Corte clásico", duracion: 30, precio: 25000 },
      { nombre: "Corte y barba", duracion: 45, precio: 38000 },
      { nombre: "Arreglo de barba", duracion: 20, precio: 15000 },
      { nombre: "Fade / degradado", duracion: 40, precio: 30000 },
      { nombre: "Corte infantil", duracion: 25, precio: 20000 },
    ],
    profesionales: ["Andrés B.", "Julián R.", "Mateo C."],
    clientes: [
      "Carlos M.", "Santiago P.", "Felipe R.", "Juan D.", "Sebastián L.",
      "Diego A.", "Camilo V.", "Nicolás G.", "Esteban T.", "Tomás H.",
    ],
    citas: [
      [-3, 0, 1, "09:00", 0, "completada", "nequi"],
      [-3, 1, 0, "10:00", 1, "completada", "efectivo"],
      [-3, 2, 3, "15:00", 2, "completada", "efectivo"],
      [-2, 0, 0, "09:30", 3, "completada", "efectivo"],
      [-2, 1, 2, "11:00", 4, "no_show", "efectivo"],
      [-2, 2, 1, "16:00", 5, "completada", "nequi"],
      [-1, 0, 3, "10:00", 6, "completada", "nequi"],
      [-1, 1, 4, "14:00", 7, "cancelada", "efectivo"],
      [-1, 2, 0, "17:00", 0, "completada", "efectivo"],
      [0, 0, 1, "09:00", 8, "completada", "nequi"],
      [0, 0, 0, "10:00", 9, "en_silla", "efectivo"],
      [0, 1, 3, "10:30", 1, "confirmada", "nequi"],
      [0, 2, 2, "11:00", 2, "confirmada", "efectivo"],
      [0, 1, 1, "15:00", 3, "pendiente", "efectivo"],
      [1, 0, 0, "09:00", 4, "confirmada", "nequi"],
      [1, 2, 1, "16:00", 5, "pendiente", "efectivo"],
      [2, 1, 3, "11:00", 6, "pendiente", "efectivo"],
      [3, 0, 4, "10:00", 7, "confirmada", "nequi"],
    ],
  },
};

async function crear(demo: Demo, credPath: string) {
  if (await prisma.negocio.findUnique({ where: { slug: demo.slug } })) throw new Error("El demo ya existe: borrarlo antes de crearlo otra vez.");
  const password = randomBytes(12).toString("base64url");

  const negocio = await prisma.negocio.create({
    data: {
      slug: demo.slug,
      nombre: demo.nombre,
      tipoNegocio: demo.tipoNegocio,
      colorPrimario: demo.color,
      direccion: "Calle 00 # 00-00 (ejemplo)",
      estadoSuscripcion: "activa",
      fechaVencimiento: new Date(Date.now() + 30 * DIA_MS),
      usuarios: { create: { email: demo.email, password: bcrypt.hashSync(password, 10), rol: "admin_negocio", nombre: "Admin demo" } },
      horarios: {
        create: Array.from({ length: 7 }, (_, dia) => ({ diaSemana: dia, horaInicio: hora("09:00"), horaFin: hora("19:00"), activo: dia !== 0 })),
      },
    },
  });
  const servicios = await Promise.all(demo.servicios.map((s) => prisma.servicio.create({ data: { ...s, negocioId: negocio.id } })));
  const profesionales = await Promise.all(
    demo.profesionales.map((nombre) =>
      prisma.profesional.create({
        data: { negocioId: negocio.id, nombre, comision: 50, servicios: { connect: servicios.map((s) => ({ id: s.id })) } },
      }),
    ),
  );
  const clientes = await Promise.all(
    demo.clientes.map((nombre, i) =>
      prisma.cliente.create({ data: { negocioId: negocio.id, nombre, telefono: `${demo.prefijoTelefono}${String(i).padStart(2, "0")}` } }),
    ),
  );

  for (const [dia, p, s, inicio, c, estado, metodoPago] of demo.citas) {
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

  writeFileSync(credPath, JSON.stringify({ email: demo.email, password, slug: demo.slug }));
  console.log(
    `Demo creado: /c/${demo.slug} · ${servicios.length} servicios · ${profesionales.length} profesionales · ${clientes.length} clientes · ${demo.citas.length} citas`,
  );
}

async function borrar(demo: Demo) {
  const negocio = await prisma.negocio.findUnique({ where: { slug: demo.slug }, select: { id: true } });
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

/** Valor de `--nombre <valor>` en los argumentos, o `undefined`. */
const opcion = (args: string[], nombre: string) => {
  const i = args.indexOf(nombre);
  return i >= 0 ? args[i + 1] : undefined;
};

try {
  const [cmd, ...args] = process.argv.slice(2);
  const nicho = opcion(args, "--nicho") ?? "unas";
  const demo = DEMOS[nicho];
  if (!demo) throw new Error(`--nicho debe ser uno de: ${Object.keys(DEMOS).join(", ")}`);
  if (cmd === "crear") {
    const ruta = opcion(args, "--cred");
    if (!ruta) throw new Error("Uso: crear --cred <ruta-fuera-del-repo>.json [--nicho barberia]");
    await crear(demo, ruta);
  } else if (cmd === "borrar") {
    await borrar(demo);
  } else {
    throw new Error("Comando: crear --cred <ruta> [--nicho barberia] | borrar [--nicho barberia]");
  }
} catch (error) {
  console.error("❌", error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}

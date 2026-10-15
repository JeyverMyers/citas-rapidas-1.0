import { PrismaClient, Plan, EstadoSuscripcion, Rol, EstadoCita, MetodoPago } from "@prisma/client";
import bcrypt from "bcryptjs";
import { exigirBaseDeDesarrollo } from "../scripts/guardia-db";

// D-120: este seed BORRA todos los negocios, usuarios, citas, clientes, servicios y profesionales
// y crea cuentas con contraseña fija (incluido un super_admin). Solo contra desarrollo y a propósito.
exigirBaseDeDesarrollo();
if (process.env.CONFIRMAR_SEED !== "borrar-todo") {
  console.error("❌ D-120: el seed borra TODOS los datos (también los reales de desarrollo).");
  console.error("   Si es a propósito: CONFIRMAR_SEED=borrar-todo npm run db:seed");
  process.exit(1);
}

const prisma = new PrismaClient();

function timeOn(hours: number, minutes: number): Date {
  return new Date(Date.UTC(1970, 0, 1, hours, minutes, 0));
}

function dateOnly(year: number, month: number, day: number): Date {
  return new Date(Date.UTC(year, month - 1, day));
}

async function main() {
  await prisma.cita.deleteMany();
  await prisma.cliente.deleteMany();
  await prisma.servicio.deleteMany();
  await prisma.profesional.deleteMany();
  await prisma.usuario.deleteMany();
  await prisma.negocio.deleteMany();

  const negocio = await prisma.negocio.create({
    data: {
      slug: "el-vikingo",
      nombre: "El Vikingo Barber Shop",
      logoUrl: null,
      colorPrimario: "#C5A880",
      direccion: "Cra 15 #88-20, Bogotá",
      whatsapp: "573001112233",
      instagram: "elvikingobarber",
      plan: Plan.pro,
      estadoSuscripcion: EstadoSuscripcion.activa,
      fechaVencimiento: new Date(Date.now() + 1000 * 60 * 60 * 24 * 365),
    },
  });

  const password = await bcrypt.hash("123456789", 10);

  await prisma.usuario.create({
    data: {
      email: "admin@zebulum.com",
      password,
      rol: Rol.admin_negocio,
      nombre: "Admin Barbería",
      negocioId: negocio.id,
    },
  });

  await prisma.usuario.create({
    data: {
      email: "super@barberflow.com",
      password,
      rol: Rol.super_admin,
      nombre: "Super Admin",
    },
  });

  const [thor, ragnar, lagertha] = await Promise.all([
    prisma.profesional.create({
      data: {
        negocioId: negocio.id,
        nombre: "Thor Martínez",
        fotoUrl: "https://i.pravatar.cc/200?img=12",
        comision: 55,
        activo: true,
      },
    }),
    prisma.profesional.create({
      data: {
        negocioId: negocio.id,
        nombre: "Ragnar López",
        fotoUrl: "https://i.pravatar.cc/200?img=13",
        comision: 50,
        activo: true,
      },
    }),
    prisma.profesional.create({
      data: {
        negocioId: negocio.id,
        nombre: "Lagertha Díaz",
        fotoUrl: "https://i.pravatar.cc/200?img=5",
        comision: 50,
        activo: true,
      },
    }),
  ]);

  const [corte, barba, combo] = await Promise.all([
    prisma.servicio.create({
      data: {
        negocioId: negocio.id,
        nombre: "Corte clásico",
        duracion: 40,
        precio: 35000,
        activo: true,
        profesionales: { connect: [{ id: thor.id }, { id: ragnar.id }, { id: lagertha.id }] },
      },
    }),
    prisma.servicio.create({
      data: {
        negocioId: negocio.id,
        nombre: "Barba premium",
        duracion: 30,
        precio: 25000,
        activo: true,
        profesionales: { connect: [{ id: thor.id }, { id: ragnar.id }] },
      },
    }),
    prisma.servicio.create({
      data: {
        negocioId: negocio.id,
        nombre: "Corte + Barba",
        duracion: 60,
        precio: 52000,
        activo: true,
        profesionales: { connect: [{ id: thor.id }, { id: lagertha.id }] },
      },
    }),
  ]);

  const cliente = await prisma.cliente.create({
    data: {
      negocioId: negocio.id,
      nombre: "Juan Pérez",
      telefono: "3005556677",
      notas: "Prefiere fade medio.",
      totalVisitas: 2,
      ultimaVisita: new Date(),
    },
  });

  const today = new Date();
  const y = today.getUTCFullYear();
  const m = today.getUTCMonth() + 1;
  const d = today.getUTCDate();

  await prisma.cita.create({
    data: {
      negocioId: negocio.id,
      clienteId: cliente.id,
      profesionalId: thor.id,
      servicioId: corte.id,
      fecha: dateOnly(y, m, d),
      horaInicio: timeOn(10, 0),
      horaFin: timeOn(10, 40),
      estado: EstadoCita.confirmada,
      precioFinal: 35000,
      abonoPagado: 0,
      metodoPago: MetodoPago.efectivo,
    },
  });

  await prisma.cita.create({
    data: {
      negocioId: negocio.id,
      clienteId: cliente.id,
      profesionalId: ragnar.id,
      servicioId: combo.id,
      fecha: dateOnly(y, m, d),
      horaInicio: timeOn(14, 0),
      horaFin: timeOn(15, 0),
      estado: EstadoCita.pendiente,
      precioFinal: 52000,
      abonoPagado: 10000,
      metodoPago: MetodoPago.wompi,
    },
  });

  console.log("Seed OK: barbería el-vikingo, admin@zebulum.com / 123456789");
  console.log("Super admin: super@barberflow.com / 123456789");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

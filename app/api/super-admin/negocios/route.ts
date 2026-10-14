import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getSessionOrNull } from "@/lib/tenant";
import { superAdminNegocioPatchSchema, superAdminNegocioSchema } from "@/lib/validations";
import { generarPassword, parseTimeToDate } from "@/lib/utils";

const DIAS_VENCIMIENTO_INICIAL = 30;
const MS_POR_DIA = 24 * 60 * 60 * 1000;

async function requireSuper() {
  const user = await getSessionOrNull();
  return user?.rol === "super_admin" ? user : null;
}

export async function GET() {
  const user = await requireSuper();
  if (!user) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const negocios = await prisma.negocio.findMany({
    include: { _count: { select: { citas: true, clientes: true, usuarios: true } } },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(negocios);
}

export async function POST(req: NextRequest) {
  const user = await requireSuper();
  if (!user) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const parsed = superAdminNegocioSchema.safeParse(await req.json());
  if (!parsed.success) {
    const firstError = parsed.error.errors[0]?.message ?? "Datos inválidos";
    return NextResponse.json({ error: firstError }, { status: 400 });
  }
  // D-80: todo negocio nace con fecha de vencimiento; sin ella tendría acceso indefinido.
  const fechaVencimiento = parsed.data.fechaVencimiento
    ? new Date(parsed.data.fechaVencimiento)
    : new Date(Date.now() + DIAS_VENCIMIENTO_INICIAL * MS_POR_DIA);
  if (Number.isNaN(fechaVencimiento.getTime())) {
    return NextResponse.json({ error: "Fecha de vencimiento inválida" }, { status: 400 });
  }
  const slugEnUso = await prisma.negocio.findUnique({
    where: { slug: parsed.data.slug },
    select: { id: true },
  });
  if (slugEnUso) {
    return NextResponse.json({ error: "Slug ya en uso" }, { status: 409 });
  }
  const adminPassword = generarPassword();
  const password = await bcrypt.hash(adminPassword, 10);
  try {
    const negocio = await prisma.negocio.create({
      data: {
        nombre: parsed.data.nombre,
        slug: parsed.data.slug,
        plan: parsed.data.plan,
        estadoSuscripcion: parsed.data.estadoSuscripcion,
        tipoNegocio: parsed.data.tipoNegocio,
        fechaVencimiento,
        usuarios: {
          create: {
            email: parsed.data.adminEmail.toLowerCase(),
            nombre: parsed.data.adminNombre,
            password,
            rol: "admin_negocio",
          },
        },
        horarios: {
          // Fase 3.7a: default del negocio (profesionalId omitido -> NULL).
          create: parsed.data.horarios.map((h) => ({
            diaSemana: h.diaSemana,
            horaInicio: parseTimeToDate(h.horaInicio),
            horaFin: parseTimeToDate(h.horaFin),
            activo: h.activo,
          })),
        },
      },
    });
    // La password en claro se devuelve UNA sola vez; lo único persistido es el hash.
    return NextResponse.json({ negocio, adminPassword });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      const target = Array.isArray(error.meta?.target)
        ? error.meta.target.join(",")
        : String(error.meta?.target ?? "");
      const message = target.includes("email")
        ? "Email ya registrado"
        : target.includes("slug")
          ? "Slug ya en uso"
          : "Registro duplicado";
      return NextResponse.json({ error: message }, { status: 409 });
    }
    throw error;
  }
}

export async function PATCH(req: NextRequest) {
  const user = await requireSuper();
  if (!user) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  // D-69: antes el body se casteaba sin validar y un valor inválido o un id inexistente daba 500.
  const parsed = superAdminNegocioPatchSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.errors[0]?.message ?? "Datos inválidos" }, { status: 400 });
  }
  const { id, plan, estadoSuscripcion } = parsed.data;
  try {
    const negocio = await prisma.negocio.update({ where: { id }, data: { plan, estadoSuscripcion } });
    return NextResponse.json(negocio);
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      return NextResponse.json({ error: "Negocio no encontrado" }, { status: 404 });
    }
    throw error;
  }
}

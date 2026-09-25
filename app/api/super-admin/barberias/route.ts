import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import bcrypt from "bcryptjs";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";
import { superAdminBarberiaSchema } from "@/lib/validations";
import { parseTimeToDate } from "@/lib/utils";

async function requireSuper() {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.rol !== "super_admin") {
    return null;
  }
  return session.user;
}

export async function GET() {
  const user = await requireSuper();
  if (!user) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const barberias = await prisma.barberia.findMany({
    include: { _count: { select: { citas: true, clientes: true, usuarios: true } } },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(barberias);
}

export async function POST(req: NextRequest) {
  const user = await requireSuper();
  if (!user) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const parsed = superAdminBarberiaSchema.safeParse(await req.json());
  if (!parsed.success) {
    const firstError = parsed.error.errors[0]?.message ?? "Datos inválidos";
    return NextResponse.json({ error: firstError }, { status: 400 });
  }
  const slugEnUso = await prisma.barberia.findUnique({
    where: { slug: parsed.data.slug },
    select: { id: true },
  });
  if (slugEnUso) {
    return NextResponse.json({ error: "Slug ya en uso" }, { status: 409 });
  }
  const password = await bcrypt.hash(parsed.data.adminPassword, 10);
  try {
    const barberia = await prisma.barberia.create({
      data: {
        nombre: parsed.data.nombre,
        slug: parsed.data.slug,
        plan: parsed.data.plan,
        estadoSuscripcion: parsed.data.estadoSuscripcion,
        fechaVencimiento: parsed.data.fechaVencimiento ? new Date(parsed.data.fechaVencimiento) : null,
        usuarios: {
          create: {
            email: parsed.data.adminEmail.toLowerCase(),
            nombre: parsed.data.adminNombre,
            password,
            rol: "admin_barberia",
          },
        },
        horarios: {
          // Fase 3.7a: default de la barbería (barberoId omitido -> NULL).
          create: parsed.data.horarios.map((h) => ({
            diaSemana: h.diaSemana,
            horaInicio: parseTimeToDate(h.horaInicio),
            horaFin: parseTimeToDate(h.horaFin),
            activo: h.activo,
          })),
        },
      },
    });
    return NextResponse.json(barberia);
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
  const json = (await req.json()) as {
    id?: string;
    plan?: "basico" | "pro" | "premium";
    estadoSuscripcion?: "activa" | "vencida" | "pausada";
  };
  if (!json.id) return NextResponse.json({ error: "id requerido" }, { status: 400 });
  const barberia = await prisma.barberia.update({
    where: { id: json.id },
    data: {
      plan: json.plan,
      estadoSuscripcion: json.estadoSuscripcion,
    },
  });
  return NextResponse.json(barberia);
}

import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { authOptions } from "@/lib/auth";
import { superAdminBarberiaSchema } from "@/lib/validations";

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
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const password = await bcrypt.hash(parsed.data.adminPassword, 10);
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
    },
  });
  return NextResponse.json(barberia);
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

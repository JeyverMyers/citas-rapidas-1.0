import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: NextRequest,
  { params }: { params: { slug: string } },
) {
  const negocio = await prisma.negocio.findUnique({
    where: { slug: params.slug },
    include: {
      profesionales: { where: { activo: true }, orderBy: { nombre: "asc" } },
      servicios: { where: { activo: true }, orderBy: { nombre: "asc" } },
    },
  });

  if (!negocio) {
    return NextResponse.json({ error: "Negocio no encontrado" }, { status: 404 });
  }

  return NextResponse.json({
    ...negocio,
    servicios: negocio.servicios.map((s) => ({
      ...s,
      precio: Number(s.precio),
    })),
  });
}

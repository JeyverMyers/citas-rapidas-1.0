import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: NextRequest,
  { params }: { params: { slug: string } },
) {
  const barberia = await prisma.barberia.findUnique({
    where: { slug: params.slug },
    include: {
      barberos: { where: { activo: true }, orderBy: { nombre: "asc" } },
      servicios: { where: { activo: true }, orderBy: { nombre: "asc" } },
    },
  });

  if (!barberia) {
    return NextResponse.json({ error: "Barbería no encontrada" }, { status: 404 });
  }

  return NextResponse.json({
    ...barberia,
    servicios: barberia.servicios.map((s) => ({
      ...s,
      precio: Number(s.precio),
    })),
  });
}

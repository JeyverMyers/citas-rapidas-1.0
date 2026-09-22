import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireBarberiaId, requireTenantAccess, tenantErrorResponse } from "@/lib/tenant";

export async function GET(req: NextRequest) {
  try {
    const barberiaId = requireBarberiaId(req.nextUrl.searchParams);
    await requireTenantAccess(barberiaId);
    const q = req.nextUrl.searchParams.get("q") ?? "";
    const clientes = await prisma.cliente.findMany({
      where: {
        barberiaId,
        OR: q
          ? [
              { nombre: { contains: q } },
              { telefono: { contains: q } },
            ]
          : undefined,
      },
      include: {
        citas: {
          orderBy: { fecha: "desc" },
          take: 5,
          include: { servicio: true, barbero: true },
        },
      },
      orderBy: { nombre: "asc" },
    });
    return NextResponse.json(clientes);
  } catch (error) {
    return tenantErrorResponse(error);
  }
}

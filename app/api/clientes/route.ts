export const dynamic = 'force-dynamic';
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireNegocioId, requireTenantAccess, tenantErrorResponse } from "@/lib/tenant";

export async function GET(req: NextRequest) {
  try {
    const negocioId = requireNegocioId(req.nextUrl.searchParams);
    await requireTenantAccess(negocioId);
    const q = req.nextUrl.searchParams.get("q") ?? "";
    const clientes = await prisma.cliente.findMany({
      where: {
        negocioId,
        OR: q
          ? [
              { nombre: { contains: q, mode: "insensitive" } },
              { telefono: { contains: q } },
            ]
          : undefined,
      },
      include: {
        citas: {
          orderBy: { fecha: "desc" },
          take: 5,
          include: { servicio: true, profesional: true },
        },
      },
      orderBy: { nombre: "asc" },
    });
    return NextResponse.json(clientes);
  } catch (error) {
    return tenantErrorResponse(error);
  }
}

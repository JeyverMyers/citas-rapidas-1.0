import { NextRequest, NextResponse } from "next/server";
import { EstadoCita } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireBarberiaId, requireTenantAccess, tenantErrorResponse } from "@/lib/tenant";
import { estadoCitaSchema } from "@/lib/validations";

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    const json: unknown = await req.json();
    const parsed = estadoCitaSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
    }

    const existing = await prisma.cita.findUnique({ where: { id: params.id } });
    if (!existing) {
      return NextResponse.json({ error: "Cita no encontrada" }, { status: 404 });
    }

    requireBarberiaId(new URLSearchParams({ barberiaId: existing.barberiaId }), {
      barberiaId: existing.barberiaId,
    });
    await requireTenantAccess(existing.barberiaId);

    const cita = await prisma.cita.update({
      where: { id: params.id },
      data: { estado: parsed.data.estado as EstadoCita },
      include: { cliente: true },
    });

    if (parsed.data.estado === "completada") {
      await prisma.cliente.update({
        where: { id: cita.clienteId },
        data: {
          totalVisitas: { increment: 1 },
          ultimaVisita: new Date(),
        },
      });
    }

    return NextResponse.json(cita);
  } catch (error) {
    return tenantErrorResponse(error);
  }
}

import { NextRequest, NextResponse } from "next/server";
import { EstadoCita } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireSession, tenantErrorResponse } from "@/lib/tenant";
import { estadoCitaSchema } from "@/lib/validations";

export async function PATCH(
  req: NextRequest,
  { params: p }: { params: Promise<{ id: string }> },
) {
  const params = await p;
  try {
    const session = await requireSession();
    // Fase 7.4: mismo corte que requireTenantAccess() (este handler no lo usa).
    if (session.acceso === "solo_pago") {
      return NextResponse.json({ error: "Suscripción vencida" }, { status: 402 });
    }
    const json: unknown = await req.json();
    const parsed = estadoCitaSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
    }

    const where: { id: string; negocioId?: string } = { id: params.id };
    if (session.rol !== "super_admin") {
      if (!session.negocioId) {
        return NextResponse.json(
          { error: "Acceso denegado" },
          { status: 403 }
        );
      }
      where.negocioId = session.negocioId;
    }

    const existing = await prisma.cita.findFirst({ where });
    if (!existing) {
      return NextResponse.json({ error: "Cita no encontrada" }, { status: 404 });
    }

    const cita = await prisma.cita.update({
      where, // D-49: mismo filtro de tenant que la lectura previa
      data: { estado: parsed.data.estado as EstadoCita },
      include: { cliente: true },
    });

    // D-70: solo suma la visita al pasar a "completada", no si ya lo estaba.
    // Al revertir no se descuenta (decidido 2026-10-14).
    if (parsed.data.estado === "completada" && existing.estado !== "completada") {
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

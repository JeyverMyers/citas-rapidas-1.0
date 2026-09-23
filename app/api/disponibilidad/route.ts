import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { computeFreeSlots, holdSlot, pickAnyBarbero } from "@/lib/availability";
import { disponibilidadQuerySchema } from "@/lib/validations";

export async function GET(req: NextRequest) {
  const parsed = disponibilidadQuerySchema.safeParse(Object.fromEntries(req.nextUrl.searchParams));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { barberiaId, barberoId, fecha, hold, slot, servicioId } = parsed.data;

  let duracion = parsed.data.duracion;
  if (servicioId) {
    const servicio = await prisma.servicio.findFirst({
      where: { id: servicioId, barberiaId, activo: true },
      select: { duracion: true },
    });
    if (!servicio) {
      return NextResponse.json({ error: "Servicio no encontrado" }, { status: 404 });
    }
    duracion = servicio.duracion;
  }
  if (!duracion) {
    return NextResponse.json({ error: "duracion o servicioId requerido" }, { status: 400 });
  }

  const tenant = await prisma.barberia.findUnique({ where: { id: barberiaId } });
  if (!tenant) {
    return NextResponse.json({ error: "Barbería no encontrada" }, { status: 404 });
  }

  if (!barberoId || barberoId === "any") {
    const any = await pickAnyBarbero({
      barberiaId,
      servicioId: servicioId ?? "",
      fecha,
      duracion,
    });
    const slots = any?.slots ?? [];
    return NextResponse.json({
      barberoId: any?.barbero.id ?? null,
      slots,
    });
  }

  const slots = await computeFreeSlots({ barberoId, fecha, duracion });

  if (hold === "true" && slot) {
    const match = slots.find((s) => s.horaInicio === slot);
    if (!match) {
      return NextResponse.json({ error: "El horario ya no está disponible" }, { status: 409 });
    }
    await holdSlot(barberoId, fecha, match.startMin, match.endMin);
  }

  return NextResponse.json({
    barberoId,
    slots,
  });
}

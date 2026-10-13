import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { computeFreeSlots, holdSlot, pickAnyProfesional } from "@/lib/availability";
import { checkRateLimit, getClientIp, rateLimitResponse } from "@/lib/rate-limit";
import { disponibilidadQuerySchema } from "@/lib/validations";

const DISPONIBILIDAD_MAX_PER_WINDOW = 120;
const DISPONIBILIDAD_WINDOW_MS = 60 * 1000;

export async function GET(req: NextRequest) {
  // D-45: endpoint público; límite por IP.
  const ip = getClientIp(req.headers.get("x-forwarded-for"));
  const limit = await checkRateLimit("disponibilidad", ip, DISPONIBILIDAD_MAX_PER_WINDOW, DISPONIBILIDAD_WINDOW_MS);
  if (!limit.allowed) return rateLimitResponse(limit);

  const parsed = disponibilidadQuerySchema.safeParse(Object.fromEntries(req.nextUrl.searchParams));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { negocioId, profesionalId, fecha, hold, slot, servicioId } = parsed.data;

  let duracion = parsed.data.duracion;
  if (servicioId) {
    const servicio = await prisma.servicio.findFirst({
      where: { id: servicioId, negocioId, activo: true },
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

  const tenant = await prisma.negocio.findUnique({ where: { id: negocioId } });
  if (!tenant) {
    return NextResponse.json({ error: "Negocio no encontrado" }, { status: 404 });
  }

  if (!profesionalId || profesionalId === "any") {
    const any = await pickAnyProfesional({
      negocioId,
      servicioId: servicioId ?? "",
      fecha,
      duracion,
    });
    const slots = any?.slots ?? [];
    return NextResponse.json({
      profesionalId: any?.profesional.id ?? null,
      slots,
    });
  }

  const slots = await computeFreeSlots({ profesionalId, fecha, duracion });

  if (hold === "true" && slot) {
    const match = slots.find((s) => s.horaInicio === slot);
    if (!match) {
      return NextResponse.json({ error: "El horario ya no está disponible" }, { status: 409 });
    }
    await holdSlot(profesionalId, fecha, match.startMin, match.endMin);
  }

  return NextResponse.json({
    profesionalId,
    slots,
  });
}

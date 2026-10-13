import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { computeFreeSlots, holdSlot, pickAnyProfesional } from "@/lib/availability";
import { checkRateLimit, getClientIp, rateLimitResponse } from "@/lib/rate-limit";
import { negocioAtiendePublico } from "@/lib/suscripciones";
import { disponibilidadQuerySchema } from "@/lib/validations";

const DISPONIBILIDAD_MAX_PER_WINDOW = 120;
const DISPONIBILIDAD_WINDOW_MS = 60 * 1000;
// D-68: tope de horarios apartados por IP. La ventana coincide con el TTL del hold (5 min).
const HOLDS_MAX_PER_WINDOW = 10;
const HOLDS_WINDOW_MS = 5 * 60 * 1000;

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
  // Fase 7.4: un negocio inactivo, pausado o vencido sin gracia no ofrece horarios.
  if (!negocioAtiendePublico(tenant)) {
    return NextResponse.json({ error: "Este negocio no está recibiendo reservas en este momento" }, { status: 403 });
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

  // D-68: el profesionalId llega del cliente; debe pertenecer a este negocio.
  const profesional = await prisma.profesional.findFirst({
    where: { id: profesionalId, negocioId, activo: true },
    select: { id: true },
  });
  if (!profesional) {
    return NextResponse.json({ error: "Profesional no encontrado" }, { status: 404 });
  }

  const slots = await computeFreeSlots({ profesionalId, fecha, duracion });

  if (hold === "true" && slot) {
    // D-68: la duración del hold sale del servicio (DB), no del cliente, y hay tope por IP.
    if (!servicioId) {
      return NextResponse.json({ error: "servicioId requerido para apartar un horario" }, { status: 400 });
    }
    const holdLimit = await checkRateLimit("holds", ip, HOLDS_MAX_PER_WINDOW, HOLDS_WINDOW_MS);
    if (!holdLimit.allowed) return rateLimitResponse(holdLimit);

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

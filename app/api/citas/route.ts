import { NextRequest, NextResponse } from "next/server";
import { EstadoCita } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { motivoSpam } from "@/lib/antispam";
import { getBusyIntervals, getHorarioEfectivo, pickAnyProfesional } from "@/lib/availability";
import { releaseHold } from "@/lib/holds";
import { POLITICA_DATOS_VERSION } from "@/lib/legal";
import { checkRateLimit, ipDelRequest, rateLimitResponse } from "@/lib/rate-limit";
import { negocioAtiendePublico } from "@/lib/suscripciones";
import { requireNegocioId, requireTenantAccess, tenantErrorResponse } from "@/lib/tenant";
import { citasQuerySchema, crearCitaSchema } from "@/lib/validations";
import { formatHora12, formatTimeLabel, parseTimeToDate, toMinutes, minutesToTimeDate, minutoMinimoReservable } from "@/lib/utils";

const CITAS_MAX_PER_WINDOW = 30;
const CITAS_WINDOW_MS = 60 * 60 * 1000;
// D-01: las reservas del mismo profesional y día hacen cola en el candado; el timeout cubre esa espera.
const BOOKING_TX_MAX_WAIT_MS = 10_000;
const BOOKING_TX_TIMEOUT_MS = 20_000;

export async function GET(req: NextRequest) {
  try {
    const negocioId = requireNegocioId(req.nextUrl.searchParams);
    await requireTenantAccess(negocioId);
    const filtros = citasQuerySchema.safeParse({
      fecha: req.nextUrl.searchParams.get("fecha") ?? undefined,
      profesionalId: req.nextUrl.searchParams.get("profesionalId") ?? undefined,
    });
    if (!filtros.success) {
      return NextResponse.json({ error: filtros.error.errors[0]?.message ?? "Filtros inválidos" }, { status: 400 });
    }
    const { fecha, profesionalId } = filtros.data;

    const citas = await prisma.cita.findMany({
      where: {
        negocioId,
        ...(fecha ? { fecha: new Date(`${fecha}T00:00:00.000Z`) } : {}),
        ...(profesionalId ? { profesionalId } : {}),
      },
      include: {
        cliente: true,
        profesional: true,
        servicio: true,
      },
      orderBy: [{ fecha: "asc" }, { horaInicio: "asc" }],
    });

    return NextResponse.json(
      citas.map((c) => ({
        ...c,
        precioFinal: Number(c.precioFinal),
        abonoPagado: Number(c.abonoPagado),
      })),
    );
  } catch (error) {
    return tenantErrorResponse(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    // D-45: endpoint público; límite por IP.
    const ip = ipDelRequest(req.headers);
    const limit = await checkRateLimit("citas", ip, CITAS_MAX_PER_WINDOW, CITAS_WINDOW_MS);
    if (!limit.allowed) return rateLimitResponse(limit);

    const json: unknown = await req.json();
    const parsed = crearCitaSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
    }

    // D-111: señuelo + tiempo mínimo, después del límite por IP (que también cuenta a los bots).
    // Respuesta genérica: no le dice al bot qué lo delató.
    if (motivoSpam(parsed.data)) {
      return NextResponse.json({ error: "No se pudo registrar la reserva. Intenta de nuevo." }, { status: 400 });
    }

    const data = parsed.data;
    // Fase 7.4: un negocio inactivo, pausado o vencido sin gracia no recibe reservas.
    const negocio = await prisma.negocio.findUnique({
      where: { id: data.negocioId },
      select: { activo: true, estadoSuscripcion: true, fechaVencimiento: true },
    });
    if (!negocio || !negocioAtiendePublico(negocio)) {
      return NextResponse.json({ error: "Este negocio no está recibiendo reservas en este momento" }, { status: 403 });
    }
    const servicio = await prisma.servicio.findFirst({
      where: { id: data.servicioId, negocioId: data.negocioId, activo: true },
    });
    if (!servicio) {
      return NextResponse.json({ error: "Servicio no encontrado" }, { status: 404 });
    }

    let profesionalId = data.profesionalId;
    if (!profesionalId || data.cualquierProfesional) {
      const picked = await pickAnyProfesional({
        negocioId: data.negocioId,
        servicioId: data.servicioId,
        fecha: data.fecha,
        duracion: servicio.duracion,
        horaInicio: data.horaInicio,
      });
      if (!picked) {
        return NextResponse.json({ error: "No hay profesionales disponibles" }, { status: 409 });
      }
      profesionalId = picked.profesional.id;
    }

    // Fase 3.4b: defensa contra profesional inactivo + cross-tenant injection
    // (profesionalId de otro negocio). El id llega del cliente, no es confiable.
    const profesional = await prisma.profesional.findFirst({
      where: { id: profesionalId, negocioId: data.negocioId, activo: true },
      select: { id: true },
    });
    if (!profesional) {
      return NextResponse.json(
        { error: "Profesional no encontrado o inactivo en este negocio" },
        { status: 404 }
      );
    }

    const startMin = toMinutes(parseTimeToDate(data.horaInicio));
    const endMin = startMin + servicio.duracion;
    if (startMin < minutoMinimoReservable(data.fecha)) {
      return NextResponse.json({ error: "Esa hora ya pasó. Elige otra." }, { status: 400 });
    }

    // Fase 3.4d: rango horario dinámico desde el Horario efectivo real
    // (reemplaza el refine hardcoded 9-19 que se quitó en 3.4c).
    // Sin grid: STEP_MIN es UX del wizard, no regla de negocio.
    const diaSemana = new Date(`${data.fecha}T00:00:00.000Z`).getUTCDay();
    const horario = await getHorarioEfectivo(data.negocioId, profesionalId, diaSemana);
    // 3.7b.1: dia cerrado -> 400 con mensaje accionable (distinto del
    // 400 de rango de 3.4d: aqui no hay rango que mostrar).
    if (horario === null) {
      return NextResponse.json(
        { error: "El negocio está cerrado ese día" },
        { status: 400 }
      );
    }
    if (startMin < horario.openMin || endMin > horario.closeMin) {
      return NextResponse.json(
        {
          error: `Hora fuera del horario de atención (${formatHora12(
            formatTimeLabel(minutesToTimeDate(horario.openMin))
          )} - ${formatHora12(formatTimeLabel(minutesToTimeDate(horario.closeMin)))})`,
        },
        { status: 400 }
      );
    }

    // D-01: candado por profesional y día. Sin él, dos reservas simultáneas leen "libre"
    // a la vez y se crean las dos; con él, la segunda espera, relee y recibe 409.
    const lockKey = `cita:${profesional.id}:${data.fecha}`;
    const cita = await prisma.$transaction(
      async (tx) => {
        await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${lockKey}))`;

        const busy = await getBusyIntervals(profesional.id, data.fecha, tx);
        if (busy.some((b) => startMin < b.end && endMin > b.start)) return null;

        const cliente = await tx.cliente.upsert({
          where: { negocioId_telefono: { negocioId: data.negocioId, telefono: data.telefono } },
          // D-90: un cliente existente no se modifica desde la reserva pública; quien conozca el
          // teléfono podría cambiar el CRM del negocio. Solo se vincula la cita.
          update: {},
          create: { negocioId: data.negocioId, nombre: data.nombre, telefono: data.telefono },
        });

        return tx.cita.create({
          data: {
            negocioId: data.negocioId,
            clienteId: cliente.id,
            profesionalId: profesional.id,
            servicioId: servicio.id,
            fecha: new Date(`${data.fecha}T00:00:00.000Z`),
            horaInicio: parseTimeToDate(data.horaInicio),
            horaFin: minutesToTimeDate(endMin),
            estado: EstadoCita.pendiente,
            precioFinal: servicio.precio,
            // D-66: abonoPagado queda en su default (0); solo un pago verificado lo modifica.
            metodoPago: data.metodoPago,
            // D-47: constancia de la autorización de datos (aceptaDatos ya validado por el schema).
            consentimientoDatosAt: new Date(),
            politicaDatosVersion: POLITICA_DATOS_VERSION,
          },
          // D-89: endpoint público; solo el id. Antes devolvía cliente, negocio y profesional completos.
          select: { id: true },
        });
      },
      { maxWait: BOOKING_TX_MAX_WAIT_MS, timeout: BOOKING_TX_TIMEOUT_MS },
    );
    if (!cita) {
      return NextResponse.json({ error: "El horario choca con otra cita" }, { status: 409 });
    }

    await releaseHold(profesional.id, data.fecha, startMin);

    return NextResponse.json({ id: cita.id });
  } catch (error) {
    return tenantErrorResponse(error);
  }
}

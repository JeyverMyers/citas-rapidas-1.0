import { NextRequest, NextResponse } from "next/server";
import { EstadoCita } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getBusyIntervals, getHorarioEfectivo, pickAnyBarbero } from "@/lib/availability";
import { releaseHold } from "@/lib/holds";
import { requireBarberiaId, requireTenantAccess, tenantErrorResponse } from "@/lib/tenant";
import { crearCitaSchema } from "@/lib/validations";
import { formatTimeLabel, parseTimeToDate, toMinutes, minutesToTimeDate } from "@/lib/utils";

export async function GET(req: NextRequest) {
  try {
    const barberiaId = requireBarberiaId(req.nextUrl.searchParams);
    await requireTenantAccess(barberiaId);
    const fecha = req.nextUrl.searchParams.get("fecha");
    const barberoId = req.nextUrl.searchParams.get("barberoId");

    const citas = await prisma.cita.findMany({
      where: {
        barberiaId,
        ...(fecha ? { fecha: new Date(`${fecha}T00:00:00.000Z`) } : {}),
        ...(barberoId ? { barberoId } : {}),
      },
      include: {
        cliente: true,
        barbero: true,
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
    const json: unknown = await req.json();
    const parsed = crearCitaSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
    }

    const data = parsed.data;
    const servicio = await prisma.servicio.findFirst({
      where: { id: data.servicioId, barberiaId: data.barberiaId, activo: true },
    });
    if (!servicio) {
      return NextResponse.json({ error: "Servicio no encontrado" }, { status: 404 });
    }

    let barberoId = data.barberoId;
    if (!barberoId || data.cualquierBarbero) {
      const picked = await pickAnyBarbero({
        barberiaId: data.barberiaId,
        servicioId: data.servicioId,
        fecha: data.fecha,
        duracion: servicio.duracion,
        horaInicio: data.horaInicio,
      });
      if (!picked) {
        return NextResponse.json({ error: "No hay barberos disponibles" }, { status: 409 });
      }
      barberoId = picked.barbero.id;
    }

    // Fase 3.4b: defensa contra barbero inactivo + cross-tenant injection
    // (barberoId de otra barbería). El id llega del cliente, no es confiable.
    const barbero = await prisma.barbero.findFirst({
      where: { id: barberoId, barberiaId: data.barberiaId, activo: true },
      select: { id: true },
    });
    if (!barbero) {
      return NextResponse.json(
        { error: "Barbero no encontrado o inactivo en esta barbería" },
        { status: 404 }
      );
    }

    const startMin = toMinutes(parseTimeToDate(data.horaInicio));
    const endMin = startMin + servicio.duracion;

    // Fase 3.4d: rango horario dinámico desde el Horario efectivo real
    // (reemplaza el refine hardcoded 9-19 que se quitó en 3.4c).
    // Sin grid: STEP_MIN es UX del wizard, no regla de negocio.
    const diaSemana = new Date(`${data.fecha}T00:00:00.000Z`).getUTCDay();
    const horario = await getHorarioEfectivo(data.barberiaId, barberoId, diaSemana);
    // 3.7b.1: dia cerrado -> 400 con mensaje accionable (distinto del
    // 400 de rango de 3.4d: aqui no hay rango que mostrar).
    if (horario === null) {
      return NextResponse.json(
        { error: "La barbería está cerrada ese día" },
        { status: 400 }
      );
    }
    if (startMin < horario.openMin || endMin > horario.closeMin) {
      return NextResponse.json(
        {
          error: `Hora fuera del horario de atención (${formatTimeLabel(
            minutesToTimeDate(horario.openMin)
          )} - ${formatTimeLabel(minutesToTimeDate(horario.closeMin))})`,
        },
        { status: 400 }
      );
    }

    const busy = await getBusyIntervals(barberoId, data.fecha);
    const collision = busy.some((b) => startMin < b.end && endMin > b.start);
    if (collision) {
      return NextResponse.json({ error: "El horario choca con otra cita" }, { status: 409 });
    }

    const cliente = await prisma.cliente.upsert({
      where: {
        barberiaId_telefono: {
          barberiaId: data.barberiaId,
          telefono: data.telefono,
        },
      },
      update: { nombre: data.nombre },
      create: {
        barberiaId: data.barberiaId,
        nombre: data.nombre,
        telefono: data.telefono,
      },
    });

    const cita = await prisma.cita.create({
      data: {
        barberiaId: data.barberiaId,
        clienteId: cliente.id,
        barberoId,
        servicioId: servicio.id,
        fecha: new Date(`${data.fecha}T00:00:00.000Z`),
        horaInicio: parseTimeToDate(data.horaInicio),
        horaFin: minutesToTimeDate(endMin),
        estado: EstadoCita.pendiente,
        precioFinal: servicio.precio,
        abonoPagado: data.abonoPagado,
        metodoPago: data.metodoPago,
      },
      include: { barbero: true, servicio: true, cliente: true, barberia: true },
    });

    await releaseHold(barberoId, data.fecha, startMin);

    return NextResponse.json({
      ...cita,
      precioFinal: Number(cita.precioFinal),
      abonoPagado: Number(cita.abonoPagado),
    });
  } catch (error) {
    return tenantErrorResponse(error);
  }
}

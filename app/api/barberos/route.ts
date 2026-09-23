import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireBarberiaId, requireTenantAccess, tenantErrorResponse } from "@/lib/tenant";
import { barberoSchema } from "@/lib/validations";

export async function GET(req: NextRequest) {
  try {
    const barberiaId = requireBarberiaId(req.nextUrl.searchParams);
    await requireTenantAccess(barberiaId);
    const barberos = await prisma.barbero.findMany({
      where: { barberiaId },
      include: { servicios: true },
      orderBy: { nombre: "asc" },
    });
    return NextResponse.json(barberos);
  } catch (error) {
    return tenantErrorResponse(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const json: unknown = await req.json();
    const parsed = barberoSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
    }
    await requireTenantAccess(parsed.data.barberiaId);
    const barbero = await prisma.barbero.create({
      data: {
        barberiaId: parsed.data.barberiaId,
        nombre: parsed.data.nombre,
        fotoUrl: parsed.data.fotoUrl || null,
        comision: parsed.data.comision,
        activo: parsed.data.activo,
        servicios: parsed.data.servicioIds
          ? { connect: parsed.data.servicioIds.map((id) => ({ id })) }
          : undefined,
      },
    });
    return NextResponse.json(barbero);
  } catch (error) {
    return tenantErrorResponse(error);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const json = (await req.json()) as Record<string, unknown>;
    const id = String(json.id ?? "");
    const parsed = barberoSchema.partial().extend({ barberiaId: barberoSchema.shape.barberiaId }).safeParse(json);
    if (!id || !parsed.success) {
      return NextResponse.json({ error: "Datos inválidos" }, { status: 400 });
    }
    await requireTenantAccess(parsed.data.barberiaId);
    const barbero = await prisma.barbero.update({
      where: { id },
      data: {
        nombre: parsed.data.nombre,
        fotoUrl: parsed.data.fotoUrl || undefined,
        comision: parsed.data.comision,
        activo: parsed.data.activo,
        servicios: parsed.data.servicioIds
          ? { set: parsed.data.servicioIds.map((sid) => ({ id: sid })) }
          : undefined,
      },
    });
    return NextResponse.json(barbero);
  } catch (error) {
    return tenantErrorResponse(error);
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const barberiaId = requireBarberiaId(req.nextUrl.searchParams);
    await requireTenantAccess(barberiaId);
    const id = req.nextUrl.searchParams.get("id");
    if (!id) return NextResponse.json({ error: "id requerido" }, { status: 400 });
    const barbero = await prisma.barbero.findFirst({ where: { id, barberiaId } });
    if (!barbero) return NextResponse.json({ error: "No encontrado" }, { status: 404 });
    // Fase 3.5: FK Restrict con Cita -> guard explicito con mensaje accionable
    const citas = await prisma.cita.count({ where: { barberoId: id } });
    if (citas > 0) {
      return NextResponse.json(
        { error: `No se puede eliminar: tiene ${citas} citas asociadas. Desactívalo en su lugar.` },
        { status: 409 }
      );
    }
    await prisma.barbero.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return tenantErrorResponse(error);
  }
}

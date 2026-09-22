import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireBarberiaId, requireTenantAccess, tenantErrorResponse } from "@/lib/tenant";
import { servicioSchema } from "@/lib/validations";

export async function GET(req: NextRequest) {
  try {
    const barberiaId = requireBarberiaId(req.nextUrl.searchParams);
    await requireTenantAccess(barberiaId);
    const servicios = await prisma.servicio.findMany({
      where: { barberiaId },
      orderBy: { nombre: "asc" },
    });
    return NextResponse.json(servicios.map((s) => ({ ...s, precio: Number(s.precio) })));
  } catch (error) {
    return tenantErrorResponse(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const parsed = servicioSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
    }
    await requireTenantAccess(parsed.data.barberiaId);
    const servicio = await prisma.servicio.create({
      data: parsed.data,
    });
    return NextResponse.json({ ...servicio, precio: Number(servicio.precio) });
  } catch (error) {
    return tenantErrorResponse(error);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const json = (await req.json()) as Record<string, unknown>;
    const id = String(json.id ?? "");
    const parsed = servicioSchema.partial().extend({ barberiaId: servicioSchema.shape.barberiaId }).safeParse(json);
    if (!id || !parsed.success) {
      return NextResponse.json({ error: "Datos inválidos" }, { status: 400 });
    }
    await requireTenantAccess(parsed.data.barberiaId);
    const existing = await prisma.servicio.findFirst({ where: { id, barberiaId: parsed.data.barberiaId } });
    if (!existing) return NextResponse.json({ error: "No encontrado" }, { status: 404 });
    const servicio = await prisma.servicio.update({
      where: { id },
      data: parsed.data,
    });
    return NextResponse.json({ ...servicio, precio: Number(servicio.precio) });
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

    const existing = await prisma.servicio.findFirst({
      where: { id, barberiaId },
    });
    if (!existing) {
      return NextResponse.json({ error: "No encontrado" }, { status: 404 });
    }

    await prisma.servicio.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return tenantErrorResponse(error);
  }
}

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireNegocioId, requireTenantAccess, tenantErrorResponse } from "@/lib/tenant";
import { servicioSchema } from "@/lib/validations";

export async function GET(req: NextRequest) {
  try {
    const negocioId = requireNegocioId(req.nextUrl.searchParams);
    await requireTenantAccess(negocioId);
    const servicios = await prisma.servicio.findMany({
      where: { negocioId },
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
    await requireTenantAccess(parsed.data.negocioId);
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
    const parsed = servicioSchema.partial().extend({ negocioId: servicioSchema.shape.negocioId }).safeParse(json);
    if (!id || !parsed.success) {
      return NextResponse.json({ error: "Datos inválidos" }, { status: 400 });
    }
    await requireTenantAccess(parsed.data.negocioId);
    const existing = await prisma.servicio.findFirst({ where: { id, negocioId: parsed.data.negocioId } });
    if (!existing) return NextResponse.json({ error: "No encontrado" }, { status: 404 });
    const servicio = await prisma.servicio.update({
      where: { id, negocioId: parsed.data.negocioId },
      data: parsed.data,
    });
    return NextResponse.json({ ...servicio, precio: Number(servicio.precio) });
  } catch (error) {
    return tenantErrorResponse(error);
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const negocioId = requireNegocioId(req.nextUrl.searchParams);
    await requireTenantAccess(negocioId);
    const id = req.nextUrl.searchParams.get("id");
    if (!id) return NextResponse.json({ error: "id requerido" }, { status: 400 });

    const existing = await prisma.servicio.findFirst({
      where: { id, negocioId },
    });
    if (!existing) {
      return NextResponse.json({ error: "No encontrado" }, { status: 404 });
    }

    await prisma.servicio.delete({ where: { id, negocioId } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return tenantErrorResponse(error);
  }
}

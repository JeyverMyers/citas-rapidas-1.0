import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireNegocioId, requireTenantAccess, tenantErrorResponse } from "@/lib/tenant";
import { profesionalSchema } from "@/lib/validations";

// D-49: los ids de servicio llegan del cliente; todos deben pertenecer al negocio.
async function serviciosPertenecen(servicioIds: string[] | undefined, negocioId: string) {
  if (!servicioIds?.length) return true;
  const unicos = Array.from(new Set(servicioIds));
  const encontrados = await prisma.servicio.count({ where: { id: { in: unicos }, negocioId } });
  return encontrados === unicos.length;
}

export async function GET(req: NextRequest) {
  try {
    const negocioId = requireNegocioId(req.nextUrl.searchParams);
    await requireTenantAccess(negocioId);
    const profesionales = await prisma.profesional.findMany({
      where: { negocioId },
      include: { servicios: true },
      orderBy: { nombre: "asc" },
    });
    return NextResponse.json(profesionales);
  } catch (error) {
    return tenantErrorResponse(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const json: unknown = await req.json();
    const parsed = profesionalSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
    }
    await requireTenantAccess(parsed.data.negocioId);
    if (!(await serviciosPertenecen(parsed.data.servicioIds, parsed.data.negocioId))) {
      return NextResponse.json({ error: "Servicio inválido para este negocio" }, { status: 400 });
    }
    const profesional = await prisma.profesional.create({
      data: {
        negocioId: parsed.data.negocioId,
        nombre: parsed.data.nombre,
        fotoUrl: parsed.data.fotoUrl || null,
        comision: parsed.data.comision,
        activo: parsed.data.activo,
        servicios: parsed.data.servicioIds
          ? { connect: parsed.data.servicioIds.map((id) => ({ id })) }
          : undefined,
      },
    });
    return NextResponse.json(profesional);
  } catch (error) {
    return tenantErrorResponse(error);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const json = (await req.json()) as Record<string, unknown>;
    const id = String(json.id ?? "");
    const parsed = profesionalSchema.partial().extend({ negocioId: profesionalSchema.shape.negocioId }).safeParse(json);
    if (!id || !parsed.success) {
      return NextResponse.json({ error: "Datos inválidos" }, { status: 400 });
    }
    const negocioId = parsed.data.negocioId;
    await requireTenantAccess(negocioId);
    // D-49: el id llega del cliente; sin este filtro se podía editar un profesional de otro negocio.
    const existing = await prisma.profesional.findFirst({ where: { id, negocioId }, select: { id: true } });
    if (!existing) return NextResponse.json({ error: "Profesional no encontrado" }, { status: 404 });
    if (!(await serviciosPertenecen(parsed.data.servicioIds, negocioId))) {
      return NextResponse.json({ error: "Servicio inválido para este negocio" }, { status: 400 });
    }
    const profesional = await prisma.profesional.update({
      where: { id, negocioId },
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
    return NextResponse.json(profesional);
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
    const profesional = await prisma.profesional.findFirst({ where: { id, negocioId } });
    if (!profesional) return NextResponse.json({ error: "Profesional no encontrado" }, { status: 404 });
    // Fase 3.5: FK Restrict con Cita -> guard explicito con mensaje accionable
    const citas = await prisma.cita.count({ where: { profesionalId: id } });
    if (citas > 0) {
      return NextResponse.json(
        { error: `No se puede eliminar: tiene ${citas} citas asociadas. Desactívalo en su lugar.` },
        { status: 409 }
      );
    }
    await prisma.profesional.delete({ where: { id, negocioId } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return tenantErrorResponse(error);
  }
}

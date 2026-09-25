import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireSession, requireTenantAccess, tenantErrorResponse } from "@/lib/tenant";
import { horariosUpdateSchema } from "@/lib/validations";
import { parseTimeToDate } from "@/lib/utils";

export async function PATCH(req: Request) {
  try {
    const session = await requireSession();
    if (!session.negocioId) {
      return NextResponse.json({ error: "Sin negocio asignado" }, { status: 403 });
    }
    await requireTenantAccess(session.negocioId);
    const negocioId = session.negocioId;

    const body = await req.json();
    const parsed = horariosUpdateSchema.safeParse(body);
    if (!parsed.success) {
      const first = parsed.error.errors[0]?.message ?? "Datos inválidos";
      return NextResponse.json({ error: first }, { status: 400 });
    }
    const data = parsed.data;

    await prisma.$transaction([
      prisma.horario.deleteMany({
        where: { negocioId, profesionalId: null },
      }),
      prisma.horario.createMany({
        data: data.map((d) => ({
          negocioId,
          diaSemana: d.diaSemana,
          horaInicio: parseTimeToDate(d.horaInicio),
          horaFin: parseTimeToDate(d.horaFin),
          activo: d.activo,
        })),
      }),
    ]);

    return NextResponse.json({ ok: true });
  } catch (error) {
    return tenantErrorResponse(error);
  }
}

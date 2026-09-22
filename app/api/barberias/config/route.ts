import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireTenantAccess, tenantErrorResponse } from "@/lib/tenant";
import { configBarberiaSchema } from "@/lib/validations";

export async function PATCH(req: NextRequest) {
  try {
    const json = (await req.json()) as Record<string, unknown>;
    const barberiaId = String(json.barberiaId ?? "");
    if (!barberiaId) {
      return NextResponse.json({ error: "barberiaId es obligatorio" }, { status: 400 });
    }
    await requireTenantAccess(barberiaId);
    const parsed = configBarberiaSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
    }
    const barberia = await prisma.barberia.update({
      where: { id: barberiaId },
      data: parsed.data,
    });
    return NextResponse.json(barberia);
  } catch (error) {
    return tenantErrorResponse(error);
  }
}

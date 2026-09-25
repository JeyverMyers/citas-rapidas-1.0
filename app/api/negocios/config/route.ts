import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireTenantAccess, tenantErrorResponse } from "@/lib/tenant";
import { configNegocioSchema } from "@/lib/validations";

export async function PATCH(req: NextRequest) {
  try {
    const json = (await req.json()) as Record<string, unknown>;
    const negocioId = String(json.negocioId ?? "");
    if (!negocioId) {
      return NextResponse.json({ error: "negocioId es obligatorio" }, { status: 400 });
    }
    await requireTenantAccess(negocioId);
    const parsed = configNegocioSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
    }
    const negocio = await prisma.negocio.update({
      where: { id: negocioId },
      data: parsed.data,
    });
    return NextResponse.json(negocio);
  } catch (error) {
    return tenantErrorResponse(error);
  }
}

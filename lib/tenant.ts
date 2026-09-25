import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";

export class TenantError extends Error {
  constructor(
    message: string,
    public status = 400,
  ) {
    super(message);
  }
}

export function requireNegocioId(searchParams: URLSearchParams, body?: { negocioId?: string }) {
  const negocioId = body?.negocioId || searchParams.get("negocioId");
  if (!negocioId) {
    throw new TenantError("negocioId es obligatorio para aislamiento multi-tenant", 400);
  }
  return negocioId;
}

export async function requireSession() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    throw new TenantError("No autenticado", 401);
  }
  return session.user;
}

export async function requireTenantAccess(negocioId: string) {
  const user = await requireSession();
  if (user.rol === "super_admin") return user;
  if (!user.negocioId || user.negocioId !== negocioId) {
    throw new TenantError("Acceso denegado a este negocio", 403);
  }
  return user;
}

export function tenantErrorResponse(error: unknown) {
  if (error instanceof TenantError) {
    return NextResponse.json({ error: error.message }, { status: error.status });
  }
  console.error(error);
  return NextResponse.json({ error: "Error interno" }, { status: 500 });
}

export function getSearchParams(req: NextRequest) {
  return req.nextUrl.searchParams;
}

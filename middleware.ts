import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

const DASHBOARD_PREFIXES = ["/dashboard", "/agenda", "/profesionales", "/servicios", "/clientes", "/finanzas", "/configuracion", "/ayuda"];

export async function middleware(req: NextRequest) {
  const { pathname, searchParams } = req.nextUrl;

  if (pathname.startsWith("/api/") && !pathname.startsWith("/api/auth")) {
    const isPublicApi =
      pathname.startsWith("/api/negocios") ||
      pathname.startsWith("/api/disponibilidad") ||
      pathname.startsWith("/api/cron/") || // cron de Vercel: la ruta exige CRON_SECRET
    (pathname === "/api/citas" && req.method === "POST");

    const tenantParam = searchParams.get("negocioId");
    if (!isPublicApi && req.method === "GET" && !tenantParam) {
      return NextResponse.json(
        { error: "negocioId es obligatorio para aislamiento multi-tenant" },
        { status: 400 },
      );
    }
  }

  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });

  const isDashboard = DASHBOARD_PREFIXES.some((p) => pathname === p || pathname.startsWith(`${p}/`));
  const isSuper = pathname.startsWith("/super-admin");

  if (isDashboard || isSuper) {
    if (!token) {
      const login = new URL("/login", req.url);
      login.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(login);
    }
    if (isSuper && token.rol !== "super_admin") {
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }
    if (isDashboard && token.rol === "super_admin") {
      return NextResponse.redirect(new URL("/super-admin", req.url));
    }
  }

  if (pathname === "/login" && token) {
    // D-44: la página vio en DB que la sesión ya no es válida. Sin borrar la cookie,
    // este middleware (que solo ve el JWT) devolvería al dashboard en un loop.
    if (searchParams.get("sesion") === "expirada") {
      const res = NextResponse.next();
      res.cookies.delete("next-auth.session-token");
      res.cookies.delete("__Secure-next-auth.session-token");
      return res;
    }
    if (token.rol === "super_admin") {
      return NextResponse.redirect(new URL("/super-admin", req.url));
    }
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};

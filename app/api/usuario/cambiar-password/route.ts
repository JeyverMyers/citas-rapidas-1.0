import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireSession, tenantErrorResponse } from "@/lib/tenant";
import { checkRateLimit, ipDelRequest, rateLimitResponse } from "@/lib/rate-limit";

// Sesión 3 (pantalla 10): el usuario cambia su propia contraseña. Vive en /api/usuario porque NextAuth
// captura todo /api/auth/*. Las sesiones abiertas en otros dispositivos siguen vivas hasta que venza su
// JWT (D-132).
const CAMBIO_MAX_POR_VENTANA = 5;
// Por IP más amplio: un negocio entero puede salir por la misma IP (NAT) y no debe bloquearse entre sí.
const CAMBIO_MAX_POR_IP = 30;
// bcrypt solo usa los primeros 72 bytes: más largo daría una falsa sensación de seguridad.
const BCRYPT_MAX_BYTES = 72;
const caben72 = (v: string) => Buffer.byteLength(v, "utf8") <= BCRYPT_MAX_BYTES;
const CAMBIO_VENTANA_MS = 15 * 60 * 1000;
const SIN_CACHE = { "Cache-Control": "no-store" };

const bodySchema = z
  .object({
    passwordActual: z.string().min(1, "Escribe tu contraseña actual").refine(caben72, "La contraseña actual no es correcta"),
    passwordNueva: z
      .string()
      .min(8, "La nueva contraseña debe tener al menos 8 caracteres")
      .regex(/\d/, "La nueva contraseña debe tener al menos un número")
      .refine(caben72, "La nueva contraseña es demasiado larga (máximo 72 caracteres sin tildes)"),
  })
  .refine((d) => d.passwordActual !== d.passwordNueva, {
    message: "La nueva contraseña debe ser distinta de la actual",
  });

export async function POST(req: NextRequest) {
  try {
    // requireSession relee de la DB que el usuario siga activo (y su negocio), no confía en el JWT.
    const user = await requireSession();

    const limiteIp = await checkRateLimit("cambiar-password", ipDelRequest(req.headers), CAMBIO_MAX_POR_IP, CAMBIO_VENTANA_MS);
    if (!limiteIp.allowed) return rateLimitResponse(limiteIp);
    const limiteUsuario = await checkRateLimit("cambiar-password-usuario", user.id, CAMBIO_MAX_POR_VENTANA, CAMBIO_VENTANA_MS);
    if (!limiteUsuario.allowed) return rateLimitResponse(limiteUsuario);

    const parsed = bodySchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.errors[0]?.message ?? "Datos inválidos" }, { status: 400, headers: SIN_CACHE });
    }

    const usuario = await prisma.usuario.findUnique({ where: { id: user.id }, select: { password: true } });
    if (!usuario) return NextResponse.json({ error: "No autenticado" }, { status: 401, headers: SIN_CACHE });

    const coincide = await bcrypt.compare(parsed.data.passwordActual, usuario.password);
    if (!coincide) {
      return NextResponse.json({ error: "La contraseña actual no es correcta" }, { status: 400, headers: SIN_CACHE });
    }

    const hash = await bcrypt.hash(parsed.data.passwordNueva, 10);
    // D-132: las sesiones abiertas (incluida esta) dejan de valer; el formulario lleva al login.
    await prisma.usuario.update({ where: { id: user.id }, data: { password: hash, passwordChangedAt: new Date() } });
    return NextResponse.json({ ok: true }, { headers: SIN_CACHE });
  } catch (error) {
    return tenantErrorResponse(error);
  }
}

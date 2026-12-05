import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { EstadoSuscripcion } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { loginSchema } from "@/lib/validations";

const LOGIN_MAX_ATTEMPTS = 10;
const LOGIN_WINDOW_MS = 15 * 60 * 1000;

// Estados que el super-admin fija a mano y cortan el acceso. `pendiente` y `vencida`
// deben poder entrar para pagar (Fase 7.3/7.4).
export const ESTADOS_SUSCRIPCION_BLOQUEADOS: EstadoSuscripcion[] = ["pausada", "suspendida", "cancelada"];

export const authOptions: NextAuthOptions = {
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials, req) {
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) return null;
        const email = parsed.data.email.toLowerCase();

        // D-45: cuenta todos los intentos (fallidos o no), por IP y por email.
        const ip = getClientIp(req?.headers?.["x-forwarded-for"]);
        const byIp = await checkRateLimit("login-ip", ip, LOGIN_MAX_ATTEMPTS, LOGIN_WINDOW_MS);
        const byEmail = await checkRateLimit("login-email", email, LOGIN_MAX_ATTEMPTS, LOGIN_WINDOW_MS);
        if (!byIp.allowed || !byEmail.allowed) return null;

        const user = await prisma.usuario.findUnique({
          where: { email },
          select: {
            id: true,
            email: true,
            nombre: true,
            rol: true,
            activo: true,
            negocioId: true,
            password: true,
            negocio: { select: { slug: true, activo: true, estadoSuscripcion: true } },
          },
        });
        if (!user) return null;

        const ok = await bcrypt.compare(parsed.data.password, user.password);
        if (!ok) return null;

        // D-44: después del compare, para no revelar qué cuentas están desactivadas.
        if (!user.activo) return null;
        if (user.negocio && !user.negocio.activo) return null;
        if (user.negocio && ESTADOS_SUSCRIPCION_BLOQUEADOS.includes(user.negocio.estadoSuscripcion)) return null;

        return {
          id: user.id,
          email: user.email,
          name: user.nombre,
          rol: user.rol,
          negocioId: user.negocioId,
          negocioSlug: user.negocio?.slug ?? null,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.rol = user.rol;
        token.negocioId = user.negocioId;
        token.negocioSlug = user.negocioSlug ?? null;
        // D-132: cuándo se inició la sesión; requireSession la invalida si la contraseña cambió después.
        token.authAt = Date.now();
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id;
        session.user.rol = token.rol;
        session.user.negocioId = token.negocioId;
        session.user.negocioSlug = token.negocioSlug;
        session.user.authAt = token.authAt;
      }
      return session;
    },
  },
};

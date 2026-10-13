import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSessionOrNull, SESION_EXPIRADA_URL } from "@/lib/tenant";

const SUSCRIPCION_PATH = "/configuracion/suscripcion";

// Fase 7.4: con la suscripción vencida y sin días de gracia, el panel solo deja ver la
// pantalla de suscripción. Esa pantalla (y el layout) pasan `permitirSoloPago`.
export async function getDashboardContext({ permitirSoloPago = false }: { permitirSoloPago?: boolean } = {}) {
  const user = await getSessionOrNull();
  if (!user) redirect(SESION_EXPIRADA_URL);
  if (user.rol === "super_admin") redirect("/super-admin");
  if (!user.negocioId) redirect(SESION_EXPIRADA_URL);
  if (user.acceso === "solo_pago" && !permitirSoloPago) redirect(SUSCRIPCION_PATH);

  const negocio = await prisma.negocio.findUnique({
    where: { id: user.negocioId },
  });
  if (!negocio) redirect(SESION_EXPIRADA_URL);

  return { session: user, negocio };
}

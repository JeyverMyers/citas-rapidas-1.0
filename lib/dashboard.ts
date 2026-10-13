import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSessionOrNull, SESION_EXPIRADA_URL } from "@/lib/tenant";

export async function getDashboardContext() {
  const user = await getSessionOrNull();
  if (!user) redirect(SESION_EXPIRADA_URL);
  if (user.rol === "super_admin") redirect("/super-admin");
  if (!user.negocioId) redirect(SESION_EXPIRADA_URL);

  const negocio = await prisma.negocio.findUnique({
    where: { id: user.negocioId },
  });
  if (!negocio) redirect(SESION_EXPIRADA_URL);

  return { session: user, negocio };
}

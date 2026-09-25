import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function getDashboardContext() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");
  if (session.user.rol === "super_admin") redirect("/super-admin");
  if (!session.user.negocioId) redirect("/login");

  const negocio = await prisma.negocio.findUnique({
    where: { id: session.user.negocioId },
  });
  if (!negocio) redirect("/login");

  return { session: session.user, negocio };
}

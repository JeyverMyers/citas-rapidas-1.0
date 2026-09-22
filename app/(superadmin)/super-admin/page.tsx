import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { SuperAdminPanel } from "@/components/super-admin/panel";

export default async function SuperAdminPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user || session.user.rol !== "super_admin") {
    redirect("/login");
  }
  const barberias = await prisma.barberia.findMany({
    include: { _count: { select: { citas: true, clientes: true, usuarios: true } } },
    orderBy: { createdAt: "desc" },
  });
  return <SuperAdminPanel initial={barberias} />;
}

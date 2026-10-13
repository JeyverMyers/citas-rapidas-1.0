import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSessionOrNull, SESION_EXPIRADA_URL } from "@/lib/tenant";
import { SuperAdminPanel } from "@/components/super-admin/panel";

export default async function SuperAdminPage() {
  const user = await getSessionOrNull();
  if (!user) redirect(SESION_EXPIRADA_URL);
  if (user.rol !== "super_admin") redirect("/dashboard");
  const negocios = await prisma.negocio.findMany({
    include: { _count: { select: { citas: true, clientes: true, usuarios: true } } },
    orderBy: { createdAt: "desc" },
  });
  return (
    <SuperAdminPanel
      initial={negocios.map((n) => ({
        id: n.id,
        nombre: n.nombre,
        slug: n.slug,
        tipoNegocio: n.tipoNegocio,
        plan: n.plan,
        estadoSuscripcion: n.estadoSuscripcion,
        fechaVencimiento: n.fechaVencimiento,
        activo: n.activo,
        createdAt: n.createdAt,
        _count: n._count,
      }))}
    />
  );
}

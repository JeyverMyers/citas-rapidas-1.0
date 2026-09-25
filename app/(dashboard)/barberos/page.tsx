import { prisma } from "@/lib/prisma";
import { getDashboardContext } from "@/lib/dashboard";
import { BarberosCrud } from "@/components/dashboard/barberos-crud";

export default async function BarberosPage() {
  const { negocio } = await getDashboardContext();
  const barberos = await prisma.profesional.findMany({ where: { negocioId: negocio.id }, orderBy: { nombre: "asc" } });
  return <BarberosCrud barberiaId={negocio.id} initial={barberos} />;
}

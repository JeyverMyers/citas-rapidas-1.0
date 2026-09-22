import { prisma } from "@/lib/prisma";
import { getDashboardContext } from "@/lib/dashboard";
import { BarberosCrud } from "@/components/dashboard/barberos-crud";

export default async function BarberosPage() {
  const { barberia } = await getDashboardContext();
  const barberos = await prisma.barbero.findMany({ where: { barberiaId: barberia.id }, orderBy: { nombre: "asc" } });
  return <BarberosCrud barberiaId={barberia.id} initial={barberos} />;
}

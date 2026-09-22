import { prisma } from "@/lib/prisma";
import { getDashboardContext } from "@/lib/dashboard";
import { ServiciosCrud } from "@/components/dashboard/servicios-crud";

export default async function ServiciosPage() {
  const { barberia } = await getDashboardContext();
  const servicios = await prisma.servicio.findMany({ where: { barberiaId: barberia.id }, orderBy: { nombre: "asc" } });
  return (
    <ServiciosCrud
      barberiaId={barberia.id}
      initial={servicios.map((s) => ({ ...s, precio: Number(s.precio) }))}
    />
  );
}

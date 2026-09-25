import { prisma } from "@/lib/prisma";
import { getDashboardContext } from "@/lib/dashboard";
import { ProfesionalesCrud } from "@/components/dashboard/profesionales-crud";

export default async function ProfesionalesPage() {
  const { negocio } = await getDashboardContext();
  const profesionales = await prisma.profesional.findMany({ where: { negocioId: negocio.id }, orderBy: { nombre: "asc" } });
  return <ProfesionalesCrud negocioId={negocio.id} initial={profesionales} tipoNegocio={negocio.tipoNegocio} />;
}

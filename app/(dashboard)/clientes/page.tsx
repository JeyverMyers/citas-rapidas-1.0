import { prisma } from "@/lib/prisma";
import { getDashboardContext } from "@/lib/dashboard";
import { ClientesTable } from "@/components/dashboard/clientes-table";

export default async function ClientesPage() {
  const { barberia } = await getDashboardContext();
  const clientes = await prisma.cliente.findMany({
    where: { barberiaId: barberia.id },
    include: {
      citas: {
        take: 5,
        orderBy: { fecha: "desc" },
        include: { servicio: true },
      },
    },
    orderBy: { nombre: "asc" },
  });
  return <ClientesTable initial={JSON.parse(JSON.stringify(clientes))} />;
}

import { Shell } from "@/components/dashboard/shell";
import { getDashboardContext } from "@/lib/dashboard";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { negocio } = await getDashboardContext();
  return (
    <Shell nombre={negocio.nombre} tipoNegocio={negocio.tipoNegocio}>
      {children}
    </Shell>
  );
}

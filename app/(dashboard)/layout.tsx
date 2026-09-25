import { Sidebar } from "@/components/dashboard/sidebar";
import { UserMenu } from "@/components/user-menu";
import { getDashboardContext } from "@/lib/dashboard";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { negocio } = await getDashboardContext();
  return (
    <div className="flex min-h-screen bg-[#0F0F0F]">
      <div className="hidden md:block">
        <Sidebar nombre={negocio.nombre} tipoNegocio={negocio.tipoNegocio} className="w-64" />
      </div>
      <div className="flex min-h-screen flex-1 flex-col">
        <div className="border-b border-white/10 p-3 md:hidden">
          <Sidebar nombre={negocio.nombre} tipoNegocio={negocio.tipoNegocio} className="w-full" />
        </div>
        <header className="sticky top-0 z-10 flex h-14 items-center justify-between border-b border-white/10 bg-[#0F0F0F]/95 px-4 backdrop-blur md:px-8">
          <p className="text-xs uppercase tracking-[0.3em] text-gold">Citas Rápidas</p>
          <UserMenu negocioNombre={negocio.nombre} />
        </header>
        <main className="flex-1 p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}

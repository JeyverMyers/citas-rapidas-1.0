import { Sidebar } from "@/components/dashboard/sidebar";
import { getDashboardContext } from "@/lib/dashboard";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { barberia } = await getDashboardContext();
  return (
    <div className="flex min-h-screen bg-[#0F0F0F]">
      <div className="hidden md:block">
        <Sidebar nombre={barberia.nombre} />
      </div>
      <div className="flex min-h-screen flex-1 flex-col">
        <div className="border-b border-white/10 p-3 md:hidden">
          <Sidebar nombre={barberia.nombre} />
        </div>
        <main className="flex-1 p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}

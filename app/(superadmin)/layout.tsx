import { UserMenu } from "@/app/(dashboard)/_components/user-menu";

export default function SuperAdminLayout({ children }: { children: React.ReactNode }) {
  // Guard de auth vive en super-admin/page.tsx (redirect a /login si no es super_admin).
  return (
    <div className="min-h-screen bg-[#0F0F0F]">
      <header className="sticky top-0 z-10 flex h-14 items-center justify-between border-b border-white/10 bg-[#0F0F0F]/95 px-4 backdrop-blur md:px-8">
        <p className="text-xs uppercase tracking-[0.3em] text-gold">BarberFlow</p>
        <UserMenu />
      </header>
      {children}
    </div>
  );
}

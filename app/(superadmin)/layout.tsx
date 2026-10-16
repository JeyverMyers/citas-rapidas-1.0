import { UserMenu } from "@/components/user-menu";
import { PanelEyebrow } from "@/components/ui/panel/panel-eyebrow";

export default function SuperAdminLayout({ children }: { children: React.ReactNode }) {
  // Guard de auth vive en super-admin/page.tsx (redirect a /login si no es super_admin).
  // D-57 Sesión 3: mundo Dovetail (§12), igual que el panel del negocio.
  return (
    <div className="panel-dovetail panel-grid-bg min-h-screen font-pd text-pd-text-primary">
      <header className="sticky top-0 z-10 flex h-14 items-center justify-between border-b border-pd-border-subtle bg-pd-canvas px-4 md:px-8">
        <PanelEyebrow>Citas Rápidas · Super admin</PanelEyebrow>
        <UserMenu />
      </header>
      {children}
    </div>
  );
}

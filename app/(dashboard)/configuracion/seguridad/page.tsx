import { getDashboardContext } from "@/lib/dashboard";
import { EncabezadoPagina } from "@/components/dashboard/panel-comun";
import { CambiarPasswordForm } from "@/components/dashboard/cambiar-password-form";

// Pantalla 10 (Sesión 3): el dueño cambia su contraseña. Con la suscripción sin acceso el guard de
// getDashboardContext() la redirige a la pantalla de suscripción, como el resto del panel.
export default async function SeguridadPage() {
  await getDashboardContext();
  return (
    <div className="space-y-6">
      <EncabezadoPagina titulo="Seguridad" descripcion="La contraseña con la que entras a tu panel." />
      <CambiarPasswordForm />
    </div>
  );
}

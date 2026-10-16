import Link from "next/link";
import { Shell } from "@/components/dashboard/shell";
import { getDashboardContext } from "@/lib/dashboard";
import { getAccesoSuscripcion } from "@/lib/suscripciones";
import { colorTenantPanel, colorTenantTextoSobre } from "@/lib/panel-tenant";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  // El layout envuelve también la pantalla de suscripción, así que acá NO se redirige.
  // El guard de "solo pago" está en getDashboardContext() (lib/dashboard.ts): toda página del
  // panel la llama sin `permitirSoloPago` y sale redirigida antes de consultar datos. No mover el
  // guard al layout: los layouts no se vuelven a ejecutar al navegar entre páginas hermanas.
  const { negocio } = await getDashboardContext({ permitirSoloPago: true });
  const estado = getAccesoSuscripcion(negocio);
  const diasDeGracia = estado.diasDeGraciaRestantes ?? 0;
  const colorNegocio = colorTenantPanel(negocio.colorPrimario);
  return (
    <Shell
      nombre={negocio.nombre}
      tipoNegocio={negocio.tipoNegocio}
      acceso={estado.acceso}
      colorNegocio={colorNegocio}
      colorNegocioTexto={colorTenantTextoSobre(colorNegocio)}
    >
      {estado.acceso === "total_con_aviso" && (
        <div role="status" className="mb-6 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-200">
          Tu suscripción venció. {diasDeGracia === 1 ? "Te queda 1 día" : `Te quedan ${diasDeGracia} días`} de acceso
          completo.{" "}
          <Link href="/configuracion/suscripcion" className="font-semibold underline underline-offset-4">
            Renovar ahora
          </Link>
        </div>
      )}
      {children}
    </Shell>
  );
}

import { AvisoGracia } from "@/components/dashboard/aviso-gracia";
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
      {estado.acceso === "total_con_aviso" && <AvisoGracia dias={diasDeGracia} />}
      {children}
    </Shell>
  );
}

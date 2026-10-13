import Link from "next/link";
import { Shell } from "@/components/dashboard/shell";
import { getDashboardContext } from "@/lib/dashboard";
import { getAccesoSuscripcion } from "@/lib/suscripciones";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  // El layout envuelve también la pantalla de suscripción: no redirige, eso lo hace cada página.
  const { negocio } = await getDashboardContext({ permitirSoloPago: true });
  const estado = getAccesoSuscripcion(negocio);
  const diasDeGracia = estado.diasDeGraciaRestantes ?? 0;
  return (
    <Shell nombre={negocio.nombre} tipoNegocio={negocio.tipoNegocio}>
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

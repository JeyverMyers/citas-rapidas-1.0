import { EstadoCita } from "@prisma/client";
import { Banknote, HandCoins } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getDashboardContext } from "@/lib/dashboard";
import { PanelCard } from "@/components/ui/panel/panel-card";
import { PanelStat } from "@/components/ui/panel/panel-stat";
import { EncabezadoPagina, EstadoVacio } from "@/components/dashboard/panel-comun";
import { formatCOP } from "@/lib/utils";

const NOMBRE_METODO: Record<string, string> = { wompi: "Wompi", nequi: "Nequi", efectivo: "Efectivo" };

export default async function FinanzasPage() {
  const { negocio } = await getDashboardContext();
  const citas = await prisma.cita.findMany({
    where: { negocioId: negocio.id, estado: { not: EstadoCita.cancelada } },
    include: { profesional: true },
  });

  const total = citas.reduce((acc, c) => acc + Number(c.precioFinal), 0);
  const abonos = citas.reduce((acc, c) => acc + Number(c.abonoPagado), 0);
  const porMetodo = citas.reduce<Record<string, number>>((acc, c) => {
    acc[c.metodoPago] = (acc[c.metodoPago] ?? 0) + Number(c.precioFinal);
    return acc;
  }, {});
  const metodos = Object.entries(porMetodo).sort(([, a], [, b]) => b - a);
  const mayor = metodos[0]?.[1] ?? 0;

  return (
    <div className="space-y-6">
      <EncabezadoPagina titulo="Finanzas" descripcion="Todas las citas registradas, sin las canceladas." />
      <div className="grid gap-4 sm:grid-cols-2">
        <PanelStat icon={<Banknote />} value={formatCOP(total)} label="Ingresos brutos" />
        <PanelStat icon={<HandCoins />} value={formatCOP(abonos)} label="Abonos cobrados" />
      </div>
      <PanelCard title="Por método de pago">
        {metodos.length === 0 ? (
          <EstadoVacio titulo="Todavía no hay ingresos" detalle="Aparecen aquí cuando registres citas." />
        ) : (
          <ul className="space-y-4">
            {metodos.map(([metodo, valor]) => (
              <li key={metodo} className="space-y-2">
                <div className="flex items-baseline justify-between gap-4 text-sm">
                  <span className="text-pd-text-primary">{NOMBRE_METODO[metodo] ?? metodo}</span>
                  <span className="tabular-nums text-pd-text-primary">{formatCOP(valor)}</span>
                </div>
                <div className="h-1.5 rounded-full bg-pd-surface-3" aria-hidden="true">
                  <div
                    className="h-full rounded-full bg-pd-accent"
                    style={{ width: `${mayor > 0 ? Math.max(2, Math.round((valor / mayor) * 100)) : 0}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        )}
      </PanelCard>
    </div>
  );
}

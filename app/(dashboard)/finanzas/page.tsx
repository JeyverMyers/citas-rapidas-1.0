import Link from "next/link";
import { Banknote, CalendarClock, HandCoins, Receipt } from "lucide-react";
import { getDashboardContext } from "@/lib/dashboard";
import { cargarResumenFinanzas } from "@/lib/resumen-finanzas";
import { getLabels } from "@/lib/nicho";
import { PERIODOS, variacion, type Periodo } from "@/lib/metricas";
import { cn, formatCOP } from "@/lib/utils";
import { GraficoIngresosMeses } from "@/components/dashboard/graficos";
import { Delta, ListaParticipacion, SinDatos } from "@/components/dashboard/metricas-ui";
import { EncabezadoPagina, EstadoVacio } from "@/components/dashboard/panel-comun";
import { PanelCard } from "@/components/ui/panel/panel-card";
import { PanelStat } from "@/components/ui/panel/panel-stat";
import { PanelTable, PanelTableRow } from "@/components/ui/panel/panel-table";

const NOMBRE_PERIODO: Record<Periodo, string> = { mes: "Mes", semana: "Semana", dia: "Día" };
const CONTRA: Record<Periodo, string> = { mes: "vs mes pasado", semana: "vs semana pasada", dia: "vs ayer" };
const citasTexto = (n: number) => `${n} ${n === 1 ? "cita" : "citas"}`;

function SelectorPeriodo({ actual }: { actual: Periodo }) {
  return (
    <nav aria-label="Período" className="inline-flex rounded-pd border border-pd-border-medium bg-pd-surface-1 p-1">
      {PERIODOS.map((p) => (
        <Link
          key={p}
          href={p === "mes" ? "/finanzas" : `/finanzas?periodo=${p}`}
          aria-current={p === actual ? "true" : undefined}
          scroll={false}
          className={cn(
            "rounded-[6px] px-4 py-2 text-sm font-medium transition-colors duration-fast focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pd-accent",
            p === actual ? "bg-pd-surface-3 text-pd-text-primary" : "text-pd-text-secondary hover:text-pd-text-primary",
          )}
        >
          {NOMBRE_PERIODO[p]}
        </Link>
      ))}
    </nav>
  );
}

export default async function FinanzasPage({ searchParams }: { searchParams: Promise<{ periodo?: string }> }) {
  const { negocio } = await getDashboardContext();
  const L = getLabels(negocio.tipoNegocio);
  const pedido = (await searchParams).periodo;
  const periodo: Periodo = PERIODOS.includes(pedido as Periodo) ? (pedido as Periodo) : "mes";
  const r = await cargarResumenFinanzas(negocio.id, periodo);
  const mejorMes = r.meses.reduce((a, b) => (b.total > a.total ? b : a), r.meses[0]);
  const columnas = [
    { key: "profesional", label: L.profesionalSingular },
    { key: "citas", label: "Citas", numeric: true },
    { key: "ingreso", label: "Ingreso", numeric: true },
    { key: "comision", label: "Comisión", numeric: true },
  ];

  return (
    <div className="space-y-4 sm:space-y-6">
      <EncabezadoPagina
        titulo="Finanzas"
        descripcion={`${r.etiqueta}. Ingresos = citas atendidas; la comparación usa los mismos días del período anterior.`}
        accion={<SelectorPeriodo actual={periodo} />}
      />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <PanelStat
          icon={<Banknote />}
          value={formatCOP(r.ingresos)}
          label="Ingresos brutos"
          hint={<Delta variacion={variacion(r.ingresos, r.ingresosAnterior)} contra={CONTRA[periodo]} />}
        />
        <PanelStat icon={<HandCoins />} value={formatCOP(r.abonos)} label="Abonos cobrados" hint="Pagados al reservar" />
        <PanelStat icon={<Receipt />} value={formatCOP(r.ticketPromedio)} label="Ticket promedio" hint={`${citasTexto(r.atendidas)} atendidas`} />
        <PanelStat
          icon={<CalendarClock />}
          value={formatCOP(r.porCobrar)}
          label="Por cobrar"
          hint={r.citasPorCobrar > 0 ? `Saldo de ${citasTexto(r.citasPorCobrar)} por atender` : "Nada pendiente en este período"}
        />
      </div>

      <PanelCard
        title="Ingresos de los últimos 6 meses"
        description="Siempre los mismos 6 meses, sin importar el período elegido."
        action={mejorMes.total > 0 && <span className="text-sm tabular-nums text-pd-accent">Mejor mes: {mejorMes.etiqueta} · {formatCOP(mejorMes.total)}</span>}
      >
        <GraficoIngresosMeses datos={r.meses} resumen={`Ingresos por mes: ${r.meses.map((m) => `${m.etiqueta} ${formatCOP(m.total)}`).join(", ")}`} />
      </PanelCard>

      {r.atendidas === 0 ? (
        <EstadoVacio titulo="Sin citas atendidas en este período" detalle="Cuando marques citas como completadas, aquí ves de dónde viene la plata." />
      ) : (
        <>
          <div className="grid gap-4 sm:gap-6 md:grid-cols-2">
            <PanelCard title="Por método de pago">
              <ListaParticipacion filas={r.porMetodo} formato={formatCOP} />
            </PanelCard>
            <PanelCard title="Por servicio">
              {r.porServicio.length > 0 ? <ListaParticipacion filas={r.porServicio} formato={formatCOP} /> : <SinDatos>Sin servicios atendidos.</SinDatos>}
            </PanelCard>
          </div>

          <PanelCard title={`Ingresos por ${L.profesionalSingular.toLowerCase()}`} description="La comisión sale del porcentaje configurado en cada uno.">
            <PanelTable columns={columnas} caption={`Ingresos y comisión por ${L.profesionalSingular.toLowerCase()}`}>
              {r.porProfesional.map((p) => (
                <PanelTableRow key={p.clave}>
                  <td className="px-4 py-3 text-pd-text-primary">{p.nombre}</td>
                  <td className="px-4 py-3 text-right tabular-nums text-pd-text-secondary">{p.citas}</td>
                  <td className="px-4 py-3 text-right tabular-nums text-pd-text-primary">
                    {formatCOP(p.total)} <span className="ml-1 text-pd-text-secondary">{p.porcentaje}%</span>
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-pd-text-primary">
                    {formatCOP(p.valorComision)} <span className="ml-1 text-pd-text-secondary">({p.comision}%)</span>
                  </td>
                </PanelTableRow>
              ))}
            </PanelTable>
          </PanelCard>
        </>
      )}
    </div>
  );
}

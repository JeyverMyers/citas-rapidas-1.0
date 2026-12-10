import Link from "next/link";
import { BellRing, UserPlus } from "lucide-react";
import { getDashboardContext } from "@/lib/dashboard";
import { cargarResumenDashboard } from "@/lib/resumen-dashboard";
import { getLabels } from "@/lib/nicho";
import { variacion } from "@/lib/metricas";
import { formatCOP } from "@/lib/utils";
import { KpiGrid } from "@/components/dashboard/kpi-grid";
import { ProximaCita } from "@/components/dashboard/proxima-cita";
import { GraficoIngresosDias } from "@/components/dashboard/graficos";
import { Delta, ListaParticipacion, SinDatos } from "@/components/dashboard/metricas-ui";
import { PanelCard } from "@/components/ui/panel/panel-card";
import { PanelStat } from "@/components/ui/panel/panel-stat";

const citasTexto = (n: number) => `${n} ${n === 1 ? "cita" : "citas"}`;

export default async function DashboardPage() {
  const { negocio } = await getDashboardContext();
  const L = getLabels(negocio.tipoNegocio);
  const r = await cargarResumenDashboard(negocio.id);
  const totalSemana = r.ingresosDias.reduce((acc, d) => acc + d.total, 0);

  return (
    <div className="space-y-4 sm:space-y-6">
      <h1 className="text-[32px] font-semibold leading-tight tracking-[-0.5px]">Dashboard</h1>

      <ProximaCita cita={r.proxima} />

      <KpiGrid
        citas={{ hoy: r.hoy.citas, ayer: r.ayer.citas }}
        ingresos={{ hoy: r.hoy.ingresos, ayer: r.ayer.ingresos }}
        ocupacion={{ hoy: r.hoy.ocupacion, ayer: r.ayer.ocupacion }}
        noShows={{ hoy: r.hoy.noShows, ayer: r.ayer.noShows }}
      />

      <div className="grid gap-4 sm:gap-6 lg:grid-cols-3">
        <PanelCard
          title="Ingresos últimos 7 días"
          description="Citas atendidas, por día."
          action={<span className="text-sm tabular-nums text-pd-accent">Total: {formatCOP(totalSemana)}</span>}
          className="lg:col-span-2"
        >
          <GraficoIngresosDias
            datos={r.ingresosDias}
            resumen={`Ingresos de los últimos 7 días: ${r.ingresosDias.map((d) => `${d.etiqueta} ${formatCOP(d.total)}`).join(", ")}`}
          />
        </PanelCard>

        <PanelCard title={`Ingresos por ${L.profesionalSingular.toLowerCase()}`} description="Últimos 7 días.">
          {r.porProfesional.length > 0 ? (
            <ListaParticipacion filas={r.porProfesional} formato={formatCOP} />
          ) : (
            <SinDatos>Aparece cuando atiendas la primera cita de la semana.</SinDatos>
          )}
        </PanelCard>

        <PanelCard title="Servicios más pedidos" description="Últimos 30 días.">
          {r.servicios.length > 0 ? (
            <ListaParticipacion filas={r.servicios} formato={citasTexto} max={4} />
          ) : (
            <SinDatos>Todavía no hay citas en los últimos 30 días.</SinDatos>
          )}
        </PanelCard>

        <PanelCard title="Horas pico" description="Cuándo empiezan más citas, últimos 30 días.">
          {r.horasPico.length > 0 ? (
            <ListaParticipacion filas={r.horasPico} formato={citasTexto} conPorcentaje={false} />
          ) : (
            <SinDatos>Todavía no hay citas para ver tus horas pico.</SinDatos>
          )}
        </PanelCard>

        <div className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-1">
          <PanelStat
            icon={<BellRing />}
            value={r.pendientes}
            label="Citas pendientes por confirmar"
            hint={
              r.pendientes > 0 ? (
                <Link href="/agenda" className="text-sm text-pd-accent underline-offset-4 hover:underline">
                  Confirmarlas en la agenda
                </Link>
              ) : (
                "Todas tus próximas citas están confirmadas"
              )
            }
          />
          <PanelStat
            icon={<UserPlus />}
            value={r.clientesNuevos.semana}
            label="Clientes nuevos esta semana"
            hint={
              <Delta
                variacion={variacion(r.clientesNuevos.semana, r.clientesNuevos.anterior)}
                diferencia={r.clientesNuevos.semana - r.clientesNuevos.anterior}
                contra="vs semana pasada"
              />
            }
          />
        </div>
      </div>
    </div>
  );
}

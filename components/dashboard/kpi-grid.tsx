"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { CalendarCheck, Gauge, UserX, Wallet } from "lucide-react";
import { PanelCard } from "@/components/ui/panel/panel-card";
import { PanelStat } from "@/components/ui/panel/panel-stat";
import { formatCOP } from "@/lib/utils";
import { getLabels } from "@/lib/nicho";
import type { TipoNegocio } from "@prisma/client";

// D-57 Sesión 2 (§12): indicadores con PanelStat; el acento cornflower marca íconos y barras de datos.
const ACENTO = "#6798ff";
const TEXTO_SECUNDARIO = "#a7a7a7";
const LINEA = "#313131";
const TARJETA = "#1e1e1e";

export function KpiGrid({
  citasHoy,
  ingresosHoy,
  ocupacion,
  noShows,
  ingresosPorProfesional,
  tipoNegocio,
}: {
  citasHoy: number;
  ingresosHoy: number;
  ocupacion: number;
  noShows: number;
  ingresosPorProfesional: { nombre: string; total: number }[];
  tipoNegocio: TipoNegocio;
}) {
  const L = getLabels(tipoNegocio);
  const kpis = [
    { label: "Citas Hoy", value: String(citasHoy), icon: <CalendarCheck /> },
    { label: "Ingresos Hoy", value: formatCOP(ingresosHoy), icon: <Wallet /> },
    { label: "Ocupación %", value: `${ocupacion}%`, icon: <Gauge /> },
    { label: "No-Shows", value: String(noShows), icon: <UserX /> },
  ];
  const hayIngresos = ingresosPorProfesional.some((p) => p.total > 0);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((k) => (
          <PanelStat key={k.label} icon={k.icon} value={k.value} label={k.label} />
        ))}
      </div>
      <PanelCard title={`Ingresos por ${L.profesionalSingular.toLowerCase()}`}>
        {hayIngresos ? (
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ingresosPorProfesional} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
                <CartesianGrid vertical={false} stroke={LINEA} />
                <XAxis dataKey="nombre" stroke={TEXTO_SECUNDARIO} tickLine={false} axisLine={{ stroke: LINEA }} fontSize={12} />
                <YAxis
                  stroke={TEXTO_SECUNDARIO}
                  tickLine={false}
                  axisLine={false}
                  fontSize={12}
                  width={88}
                  tickFormatter={(v: number) => formatCOP(v)}
                />
                <Tooltip
                  cursor={{ fill: LINEA, opacity: 0.4 }}
                  formatter={(v: number) => [formatCOP(v), "Ingresos"]}
                  contentStyle={{ background: TARJETA, border: `1px solid ${LINEA}`, borderRadius: 8, fontSize: 13 }}
                  labelStyle={{ color: "#ffffff" }}
                  itemStyle={{ color: TEXTO_SECUNDARIO }}
                />
                <Bar dataKey="total" fill={ACENTO} radius={[4, 4, 0, 0]} maxBarSize={48} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p className="text-sm text-pd-text-secondary">Todavía no hay ingresos registrados hoy.</p>
        )}
      </PanelCard>
    </div>
  );
}

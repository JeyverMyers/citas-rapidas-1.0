"use client";

import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatCOP } from "@/lib/utils";

// Gráficos del panel (D-57 §12): acento cornflower para los datos, líneas y ejes en los grises del panel.
const ACENTO = "#6798ff";
const TEXTO_SECUNDARIO = "#a7a7a7";
const LINEA = "#313131";
const TARJETA = "#1e1e1e";

type Punto = { etiqueta: string; total: number };

/** "$170 mil" / "$1,2 M": el eje necesita cifras cortas; el tooltip da la exacta. */
function pesosCortos(v: number): string {
  if (v >= 1_000_000) return `$${(v / 1_000_000).toLocaleString("es-CO", { maximumFractionDigits: 1 })} M`;
  if (v >= 1_000) return `$${Math.round(v / 1_000)} mil`;
  return `$${v}`;
}

const tooltip = {
  formatter: (v: number) => [formatCOP(v), "Ingresos"] as [string, string],
  contentStyle: { background: TARJETA, border: `1px solid ${LINEA}`, borderRadius: 8, fontSize: 13 },
  labelStyle: { color: "#ffffff" },
  itemStyle: { color: TEXTO_SECUNDARIO },
};

const ejes = {
  x: { stroke: TEXTO_SECUNDARIO, tickLine: false, axisLine: { stroke: LINEA }, fontSize: 12, dataKey: "etiqueta" },
  y: { stroke: TEXTO_SECUNDARIO, tickLine: false, axisLine: false, fontSize: 12, width: 64, tickFormatter: pesosCortos },
} as const;

export function GraficoIngresosDias({ datos, resumen }: { datos: Punto[]; resumen: string }) {
  return (
    <div className="h-56 sm:h-64" role="img" aria-label={resumen}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={datos} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <defs>
            <linearGradient id="relleno-ingresos" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={ACENTO} stopOpacity={0.35} />
              <stop offset="100%" stopColor={ACENTO} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke={LINEA} />
          <XAxis {...ejes.x} />
          <YAxis {...ejes.y} />
          <Tooltip cursor={{ stroke: LINEA }} {...tooltip} />
          <Area type="monotone" dataKey="total" stroke={ACENTO} strokeWidth={2} fill="url(#relleno-ingresos)" isAnimationActive={false} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function GraficoIngresosMeses({ datos, resumen }: { datos: Punto[]; resumen: string }) {
  return (
    <div className="h-56 sm:h-64" role="img" aria-label={resumen}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={datos} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <CartesianGrid vertical={false} stroke={LINEA} />
          <XAxis {...ejes.x} />
          <YAxis {...ejes.y} />
          <Tooltip cursor={{ fill: LINEA, opacity: 0.4 }} {...tooltip} />
          <Bar dataKey="total" fill={ACENTO} radius={[4, 4, 0, 0]} maxBarSize={56} isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

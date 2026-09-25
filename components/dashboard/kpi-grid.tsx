"use client";

import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCOP } from "@/lib/utils";
import { getLabels } from "@/lib/nicho";
import type { TipoNegocio } from "@prisma/client";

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
    { label: "Citas Hoy", value: String(citasHoy) },
    { label: "Ingresos Hoy", value: formatCOP(ingresosHoy) },
    { label: "Ocupación %", value: `${ocupacion}%` },
    { label: "No-Shows", value: String(noShows) },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((k) => (
          <Card key={k.label} className="border-white/10 bg-[#161616]">
            <CardHeader>
              <CardTitle className="text-sm text-white/50">{k.label}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="font-display text-3xl text-gold">{k.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>
      <Card className="border-white/10 bg-[#161616]">
        <CardHeader>
          <CardTitle>Ingresos por {L.profesionalSingular.toLowerCase()}</CardTitle>
        </CardHeader>
        <CardContent className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={ingresosPorProfesional}>
              <XAxis dataKey="nombre" stroke="#888" />
              <YAxis stroke="#888" />
              <Tooltip />
              <Bar dataKey="total" fill="#C5A880" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}

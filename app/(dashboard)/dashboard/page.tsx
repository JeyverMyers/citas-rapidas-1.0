import { EstadoCita } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getDashboardContext } from "@/lib/dashboard";
import { KpiGrid } from "@/components/dashboard/kpi-grid";

export default async function DashboardPage() {
  const { barberia } = await getDashboardContext();
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const fecha = new Date(Date.UTC(start.getFullYear(), start.getMonth(), start.getDate()));

  const citasHoy = await prisma.cita.findMany({
    where: { barberiaId: barberia.id, fecha },
    include: { barbero: true },
  });

  const ingresosHoy = citasHoy
    .filter((c) => c.estado === EstadoCita.completada || c.estado === EstadoCita.confirmada || c.estado === EstadoCita.en_silla)
    .reduce((acc, c) => acc + Number(c.precioFinal), 0);

  const noShows = citasHoy.filter((c) => c.estado === EstadoCita.no_show).length;
  const ocupadas = citasHoy.filter((c) => c.estado !== EstadoCita.cancelada).length;
  const slotsTotales = 15 * Math.max(1, new Set(citasHoy.map((c) => c.barberoId)).size || 3);
  const ocupacion = Math.min(100, Math.round((ocupadas / slotsTotales) * 100));

  const byBarbero = new Map<string, { nombre: string; total: number }>();
  for (const cita of citasHoy) {
    const current = byBarbero.get(cita.barberoId) ?? { nombre: cita.barbero.nombre, total: 0 };
    current.total += Number(cita.precioFinal);
    byBarbero.set(cita.barberoId, current);
  }

  return (
    <div className="space-y-6">
      <h1 className="font-display text-4xl">Dashboard</h1>
      <KpiGrid
        citasHoy={citasHoy.length}
        ingresosHoy={ingresosHoy}
        ocupacion={ocupacion}
        noShows={noShows}
        ingresosPorBarbero={[...byBarbero.values()]}
      />
    </div>
  );
}

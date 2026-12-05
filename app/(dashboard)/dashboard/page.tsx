import { EstadoCita } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getDashboardContext } from "@/lib/dashboard";
import { KpiGrid } from "@/components/dashboard/kpi-grid";
import { hoyEnBogota } from "@/lib/utils";

// D-130: estados que cuentan como ingreso; el indicador y el gráfico usan los mismos.
const ESTADOS_CON_INGRESO: EstadoCita[] = [EstadoCita.completada, EstadoCita.confirmada, EstadoCita.en_silla];

export default async function DashboardPage() {
  const { negocio } = await getDashboardContext();
  // D-106: "hoy" en Bogotá; con la fecha del servidor (UTC en Vercel), de 19:00 a 24:00 era mañana.
  const fecha = new Date(`${hoyEnBogota()}T00:00:00.000Z`);

  const citasHoy = await prisma.cita.findMany({
    where: { negocioId: negocio.id, fecha },
    include: { profesional: true },
  });

  const conIngreso = citasHoy.filter((c) => ESTADOS_CON_INGRESO.includes(c.estado));
  const ingresosHoy = conIngreso.reduce((acc, c) => acc + Number(c.precioFinal), 0);

  const noShows = citasHoy.filter((c) => c.estado === EstadoCita.no_show).length;
  const ocupadas = citasHoy.filter((c) => c.estado !== EstadoCita.cancelada).length;
  const slotsTotales = 15 * Math.max(1, new Set(citasHoy.map((c) => c.profesionalId)).size || 3);
  const ocupacion = Math.min(100, Math.round((ocupadas / slotsTotales) * 100));

  const byProfesional = new Map<string, { nombre: string; total: number }>();
  for (const cita of conIngreso) {
    const current = byProfesional.get(cita.profesionalId) ?? { nombre: cita.profesional.nombre, total: 0 };
    current.total += Number(cita.precioFinal);
    byProfesional.set(cita.profesionalId, current);
  }

  return (
    <div className="space-y-6">
      <h1 className="text-[32px] font-semibold leading-tight tracking-[-0.5px]">Dashboard</h1>
      <KpiGrid
        citasHoy={citasHoy.length}
        ingresosHoy={ingresosHoy}
        ocupacion={ocupacion}
        noShows={noShows}
        ingresosPorProfesional={[...byProfesional.values()]}
        tipoNegocio={negocio.tipoNegocio}
      />
    </div>
  );
}

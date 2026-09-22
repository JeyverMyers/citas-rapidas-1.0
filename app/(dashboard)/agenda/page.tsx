import { prisma } from "@/lib/prisma";
import { getDashboardContext } from "@/lib/dashboard";
import { AgendaCalendar } from "@/components/dashboard/agenda-calendar";
import { toMinutes } from "@/lib/utils";

const COLORS = ["#C5A880", "#8EC5C5", "#E8A0A0", "#A0C4E8", "#D4C08C"];

export default async function AgendaPage() {
  const { barberia } = await getDashboardContext();
  const citas = await prisma.cita.findMany({
    where: { barberiaId: barberia.id },
    include: { cliente: true, barbero: true, servicio: true },
  });

  const barberoIndex = new Map<string, number>();
  let i = 0;
  const events = citas.map((c) => {
    if (!barberoIndex.has(c.barberoId)) {
      barberoIndex.set(c.barberoId, i++);
    }
    const date = new Date(c.fecha);
    const start = new Date(date);
    const startMin = toMinutes(c.horaInicio);
    start.setHours(Math.floor(startMin / 60), startMin % 60, 0, 0);
    const end = new Date(start);
    const endMin = toMinutes(c.horaFin);
    end.setHours(Math.floor(endMin / 60), endMin % 60, 0, 0);
    return {
      id: c.id,
      title: `${c.cliente.nombre} · ${c.servicio.nombre} · ${c.barbero.nombre}`,
      start,
      end,
      telefono: c.cliente.telefono,
      estado: c.estado,
      color: COLORS[barberoIndex.get(c.barberoId)! % COLORS.length],
    };
  });

  return (
    <div className="space-y-4">
      <h1 className="font-display text-4xl">Agenda</h1>
      <AgendaCalendar events={events} />
    </div>
  );
}

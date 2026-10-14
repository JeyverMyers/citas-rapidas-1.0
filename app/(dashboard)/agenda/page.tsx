import { prisma } from "@/lib/prisma";
import { getDashboardContext } from "@/lib/dashboard";
import { AgendaCalendar } from "@/components/dashboard/agenda-calendar";
import { instanteCita, toMinutes } from "@/lib/utils";

const COLORS = ["#C5A880", "#8EC5C5", "#E8A0A0", "#A0C4E8", "#D4C08C"];

export default async function AgendaPage() {
  const { negocio } = await getDashboardContext();
  const citas = await prisma.cita.findMany({
    where: { negocioId: negocio.id },
    include: { cliente: true, profesional: true, servicio: true },
  });

  const profesionalIndex = new Map<string, number>();
  let i = 0;
  const events = citas.map((c) => {
    if (!profesionalIndex.has(c.profesionalId)) {
      profesionalIndex.set(c.profesionalId, i++);
    }
    // D-106: en hora de Bogotá; con setHours() dependía de la zona del servidor.
    const start = instanteCita(c.fecha, toMinutes(c.horaInicio));
    const end = instanteCita(c.fecha, toMinutes(c.horaFin));
    return {
      id: c.id,
      title: `${c.cliente.nombre} · ${c.servicio.nombre} · ${c.profesional.nombre}`,
      start,
      end,
      telefono: c.cliente.telefono,
      estado: c.estado,
      color: COLORS[profesionalIndex.get(c.profesionalId)! % COLORS.length],
    };
  });

  return (
    <div className="space-y-4">
      <h1 className="font-display text-4xl">Agenda</h1>
      <AgendaCalendar events={events} />
    </div>
  );
}

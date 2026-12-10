import { prisma } from "@/lib/prisma";
import { getDashboardContext } from "@/lib/dashboard";
import { AgendaCalendar } from "@/components/dashboard/agenda-calendar";
import type { ProximaCitaDatos } from "@/components/dashboard/proxima-cita";
import { formatTimeLabel, hoyEnBogota, instanteCita, toMinutes } from "@/lib/utils";
import { isoDeFechaDB } from "@/lib/metricas";
import { etiquetaDia } from "@/lib/resumen-dashboard";

export default async function AgendaPage() {
  const { negocio } = await getDashboardContext();
  const citas = await prisma.cita.findMany({
    where: { negocioId: negocio.id },
    include: { cliente: true, profesional: true, servicio: true },
  });

  const events = citas.map((c) => ({
    id: c.id,
    // D-107: en el evento solo el cliente; servicio y profesional van en el detalle.
    title: c.cliente.nombre,
    cliente: c.cliente.nombre,
    servicio: c.servicio.nombre,
    profesional: c.profesional.nombre,
    // D-106: en hora de Bogotá; con setHours() dependía de la zona del servidor.
    start: instanteCita(c.fecha, toMinutes(c.horaInicio)),
    end: instanteCita(c.fecha, toMinutes(c.horaFin)),
    telefono: c.cliente.telefono,
    estado: c.estado,
  }));

  // Misma regla que el Dashboard: la primera cita pendiente o confirmada que aún no empieza.
  const ahora = Date.now();
  const siguiente = events
    .filter((e) => (e.estado === "pendiente" || e.estado === "confirmada") && e.start.getTime() >= ahora)
    .sort((a, b) => a.start.getTime() - b.start.getTime())[0];
  const cita = siguiente && citas.find((c) => c.id === siguiente.id)!;
  const proxima: ProximaCitaDatos | null = cita
    ? {
        id: cita.id,
        hora: formatTimeLabel(cita.horaInicio),
        dia: etiquetaDia(isoDeFechaDB(cita.fecha), hoyEnBogota()),
        cliente: cita.cliente.nombre,
        servicio: cita.servicio.nombre,
        profesional: cita.profesional.nombre,
        confirmada: cita.estado === "confirmada",
      }
    : null;

  return (
    <div className="space-y-4">
      <h1 className="text-[32px] font-semibold leading-tight tracking-[-0.5px]">Agenda</h1>
      <AgendaCalendar events={events} negocio={negocio.nombre} proxima={proxima} />
    </div>
  );
}

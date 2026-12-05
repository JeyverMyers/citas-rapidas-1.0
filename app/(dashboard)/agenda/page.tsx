import { prisma } from "@/lib/prisma";
import { getDashboardContext } from "@/lib/dashboard";
import { AgendaCalendar } from "@/components/dashboard/agenda-calendar";
import { BotonRecordatorios } from "@/components/dashboard/boton-recordatorios";
import { instanteCita, toMinutes } from "@/lib/utils";

// Marca de cada profesional en el borde del evento (§12): todos ≥ 3:1 sobre el fondo del evento (#313131).
// El cornflower queda fuera: es el acento funcional del panel.
const COLORS = ["#4fd1c5", "#f6ad55", "#f687b3", "#b794f4", "#9ae6b4"];

export default async function AgendaPage() {
  const { session, negocio } = await getDashboardContext();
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
      // D-107: en el evento solo el cliente; servicio y profesional van en el detalle.
      title: c.cliente.nombre,
      cliente: c.cliente.nombre,
      servicio: c.servicio.nombre,
      profesional: c.profesional.nombre,
      start,
      end,
      telefono: c.cliente.telefono,
      estado: c.estado,
      color: COLORS[profesionalIndex.get(c.profesionalId)! % COLORS.length],
    };
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[32px] font-semibold leading-tight tracking-[-0.5px]">Agenda</h1>
        {session.rol === "admin_negocio" && <BotonRecordatorios />}
      </div>
      <AgendaCalendar events={events} negocio={negocio.nombre} />
    </div>
  );
}

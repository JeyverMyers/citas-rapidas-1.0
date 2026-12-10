"use client";

import { useEffect, useMemo, useState } from "react";
import { Calendar, dateFnsLocalizer, type Formats, type Messages, type View } from "react-big-calendar";
import { format, getDay, parse, startOfWeek } from "date-fns";
import { es } from "date-fns/locale";
import { toast } from "sonner";
import { Description as DialogDescription } from "@radix-ui/react-dialog";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PanelButton, panelButtonVariants } from "@/components/ui/panel/panel-button";
import { PanelEyebrow } from "@/components/ui/panel/panel-eyebrow";
import { formatHora12, whatsappLink } from "@/lib/utils";
import { AgendaDia, EstadoChip } from "@/components/dashboard/agenda-dia";
import { ProximaCita, type ProximaCitaDatos } from "@/components/dashboard/proxima-cita";
import { COLOR_ESTADO, ESTADOS, ETIQUETA_ESTADO, LEYENDA, estadoInactivo } from "@/components/dashboard/estado-cita";
import "react-big-calendar/lib/css/react-big-calendar.css";

const locales = { es };
const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek: () => startOfWeek(new Date(), { locale: es }),
  getDay,
  locales,
});

// D-107: la barra del calendario venía en inglés porque no recibía `messages`.
const MENSAJES: Messages = {
  date: "Fecha",
  time: "Hora",
  event: "Cita",
  allDay: "Todo el día",
  week: "Semana",
  work_week: "Semana laboral",
  day: "Día",
  month: "Mes",
  previous: "Atrás",
  next: "Siguiente",
  yesterday: "Ayer",
  tomorrow: "Mañana",
  today: "Hoy",
  agenda: "Agenda",
  noEventsInRange: "No hay citas en estas fechas.",
  showMore: (total) => `+${total} más`,
};

export type CitaEvent = {
  id: string;
  /** Solo el nombre del cliente (D-107): el servicio y el profesional van en el detalle. */
  title: string;
  cliente: string;
  servicio: string;
  profesional: string;
  start: Date;
  end: Date;
  telefono: string;
  estado: string;
};

const VISTAS_ESCRITORIO: View[] = ["month", "week", "day", "agenda"];

// Mismo estilo que el resto del producto ("3:00 p. m."); date-fns en español daba "3:00 PM".
const horaCorta = (d: Date) => formatHora12(format(d, "HH:mm"));
const rangoHoras = ({ start, end }: { start: Date; end: Date }) => `${horaCorta(start)} – ${horaCorta(end)}`;
// La hora corta de date-fns en español es 24 h ("14:00"); el producto muestra siempre 12 h.
const FORMATOS: Formats = {
  timeGutterFormat: (d: Date) => horaCorta(d),
  eventTimeRangeFormat: rangoHoras,
  selectRangeFormat: rangoHoras,
  agendaTimeFormat: (d: Date) => horaCorta(d),
  agendaTimeRangeFormat: rangoHoras,
};

/** Mensaje de recordatorio listo para enviar por WhatsApp (el envío lo hace el negocio, sin API). */
const mensajeRecordatorio = (c: CitaEvent, negocio: string) =>
  `Hola ${c.cliente}, te recordamos tu cita de ${c.servicio} con ${c.profesional} el ` +
  `${format(c.start, "EEEE d 'de' MMMM", { locale: es })} a las ${horaCorta(c.start)} en ${negocio}. ` +
  "Si no puedes asistir, avísanos por aquí para liberar el espacio.";

// Una hora = 4 franjas de 15 min a 22 px (.agenda-panel): una cita de 25 min mide ~37 px y se lee entera.
const PASO_MIN = 15;
const FRANJAS = 4;
const HORA_MIN = 7;
const HORA_MAX = 21;
const enHora = (h: number) => new Date(1970, 0, 1, h);

/** Contenido de la cita en Semana/Día: hora y cliente arriba (lo que el profesional busca), quién la atiende abajo. */
function EventoCita({ event }: { event: CitaEvent }) {
  return (
    <span className="block leading-tight" title={`${horaCorta(event.start)} · ${event.cliente} · ${event.servicio} · ${event.profesional}`}>
      <span className="block truncate text-[11px] font-semibold tabular-nums">{horaCorta(event.start)}</span>
      <span className={`block truncate text-[12px] font-medium ${estadoInactivo(event.estado) ? "line-through" : ""}`}>{event.cliente}</span>
      <span className="block truncate text-[11px] opacity-75">{event.profesional}</span>
    </span>
  );
}

type Props = { events: CitaEvent[]; negocio: string; proxima: ProximaCitaDatos | null };

export function AgendaCalendar({ events, negocio, proxima }: Props) {
  const [selected, setSelected] = useState<CitaEvent | null>(null);
  const [view, setView] = useState<View>("week");
  const [esMovil, setEsMovil] = useState(false);

  // Móvil: "week" y "month" necesitan ~700px y rompen el layout a 393px (D-108). Post-mount (evita
  // hydration mismatch con el SSR) pasamos a "agenda" y dejamos solo las vistas que caben.
  useEffect(() => {
    if (window.matchMedia("(max-width: 767px)").matches) {
      setEsMovil(true);
    }
  }, []);
  const [date, setDate] = useState(new Date());
  // El rango visible se abre si hay citas fuera de 7 a. m. – 9 p. m.; nunca se corta una cita.
  const { min, max } = useMemo(() => {
    const desde = Math.min(HORA_MIN, ...events.map((e) => e.start.getHours()));
    const hasta = Math.max(HORA_MAX, ...events.map((e) => e.end.getHours() + (e.end.getMinutes() ? 1 : 0)));
    return { min: enHora(desde), max: enHora(Math.min(hasta, 23)) };
  }, [events]);
  const [scrollA] = useState(() => {
    const d = new Date();
    return enHora(Math.max(HORA_MIN, d.getHours() - 1));
  });

  async function changeEstado(estado: (typeof ESTADOS)[number]) {
    if (!selected) return;
    if (!navigator.onLine) {
      toast.error("Sin conexión: cambiar el estado de una cita necesita internet");
      return;
    }
    const res = await fetch(`/api/citas/${selected.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ estado }),
    });
    if (!res.ok) {
      toast.error("No se pudo actualizar");
      return;
    }
    toast.success("Estado actualizado");
    window.location.reload();
  }

  return (
    <div className="space-y-4">
      {proxima && <ProximaCita cita={proxima} />}
      {esMovil ? (
        <AgendaDia events={events} fecha={date} onFecha={setDate} onSelect={setSelected} horaCorta={horaCorta} />
      ) : (
        <div className="agenda-panel h-[760px] rounded-pd border border-pd-border-subtle bg-pd-surface-1 p-3">
          <Calendar
            localizer={localizer}
            events={events}
            startAccessor="start"
            endAccessor="end"
            view={view}
            views={VISTAS_ESCRITORIO}
            onView={setView}
            date={date}
            onNavigate={setDate}
            culture="es"
            messages={MENSAJES}
            formats={FORMATOS}
            length={7}
            step={PASO_MIN}
            timeslots={FRANJAS}
            min={min}
            max={max}
            scrollToTime={scrollA}
            // Citas simultáneas de distintos profesionales van lado a lado, sin taparse.
            dayLayoutAlgorithm="no-overlap"
            components={{ event: EventoCita }}
            onSelectEvent={(ev) => setSelected(ev as CitaEvent)}
            eventPropGetter={(event) => {
              const { estado } = event as CitaEvent;
              const color = COLOR_ESTADO[estado] ?? "#a7a7a7";
              return {
                className: `cita-${estado}`,
                style: {
                  backgroundColor: `color-mix(in srgb, ${color} 16%, #1e1e1e)`,
                  border: `1px solid color-mix(in srgb, ${color} 60%, transparent)`,
                  color: "#ffffff",
                  borderRadius: 6,
                  opacity: estadoInactivo(estado) ? 0.6 : 1,
                },
              };
            }}
          />
        </div>
      )}
      <ul aria-label="Colores por estado" className="hidden flex-wrap md:flex gap-x-5 gap-y-1">
        {LEYENDA.map((e) => (
          <li key={e}>
            <EstadoChip estado={e} />
          </li>
        ))}
      </ul>
      <Dialog open={!!selected} onOpenChange={() => setSelected(null)}>
        <DialogContent className="border-pd-border-medium bg-pd-surface-2 font-pd text-pd-text-primary">
          <DialogHeader>
            <DialogTitle className="font-pd text-lg font-semibold tracking-[-0.19px]">{selected?.cliente}</DialogTitle>
            <DialogDescription className="text-sm text-pd-text-secondary">
              {selected?.servicio} · {selected?.profesional}
              {selected ? ` · ${horaCorta(selected.start)} – ${horaCorta(selected.end)}` : null}
            </DialogDescription>
            {selected ? <EstadoChip estado={selected.estado} /> : null}
          </DialogHeader>
          <div className="space-y-2">
            <PanelEyebrow>Estado</PanelEyebrow>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Cambiar estado de la cita">
              {ESTADOS.map((estado) => {
                const actual = selected?.estado === estado;
                return (
                  <PanelButton
                    key={estado}
                    variant={actual ? "primary" : "secondary"}
                    aria-pressed={actual}
                    className="px-3 py-2 text-xs"
                    onClick={() => void changeEstado(estado)}
                  >
                    {ETIQUETA_ESTADO[estado]}
                  </PanelButton>
                );
              })}
            </div>
          </div>
          {selected?.telefono ? (
            <div className="flex flex-col gap-2 sm:flex-row">
            <a
              className={panelButtonVariants({ variant: "primary" })}
              href={whatsappLink(selected.telefono, mensajeRecordatorio(selected, negocio))}
              target="_blank"
              rel="noreferrer"
            >
              Enviar recordatorio
            </a>
            <a
              className={panelButtonVariants({ variant: "secondary" })}
              href={whatsappLink(
                selected.telefono,
                `Hola, te escribimos por tu cita: ${selected.cliente} · ${selected.servicio} · ${selected.profesional}`,
              )}
              target="_blank"
              rel="noreferrer"
            >
              WhatsApp directo
            </a>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}

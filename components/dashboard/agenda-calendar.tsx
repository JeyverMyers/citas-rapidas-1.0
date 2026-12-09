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
  color: string;
};

const ESTADOS = ["pendiente", "confirmada", "en_silla", "completada", "cancelada", "no_show"] as const;
const ETIQUETA_ESTADO: Record<string, string> = {
  pendiente: "Pendiente",
  confirmada: "Confirmada",
  en_silla: "En silla",
  completada: "Completada",
  cancelada: "Cancelada",
  no_show: "No asistió",
};

const VISTAS_MOVIL: View[] = ["agenda", "day"];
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

export function AgendaCalendar({ events, negocio }: { events: CitaEvent[]; negocio: string }) {
  const [selected, setSelected] = useState<CitaEvent | null>(null);
  const [view, setView] = useState<View>("week");
  const [esMovil, setEsMovil] = useState(false);

  // Móvil: "week" y "month" necesitan ~700px y rompen el layout a 393px (D-108). Post-mount (evita
  // hydration mismatch con el SSR) pasamos a "agenda" y dejamos solo las vistas que caben.
  useEffect(() => {
    if (window.matchMedia("(max-width: 767px)").matches) {
      setEsMovil(true);
      setView("agenda");
    }
  }, []);
  const [date, setDate] = useState(new Date());
  const mapped = useMemo(() => events, [events]);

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
      <div
        className={`agenda-panel overflow-x-auto rounded-pd border border-pd-border-subtle bg-pd-surface-1 p-3 ${
          esMovil ? "h-[70vh] min-h-[480px]" : "h-[720px]"
        }`}
      >
        <Calendar
          localizer={localizer}
          events={mapped}
          startAccessor="start"
          endAccessor="end"
          view={view}
          views={esMovil ? VISTAS_MOVIL : VISTAS_ESCRITORIO}
          onView={setView}
          date={date}
          onNavigate={setDate}
          culture="es"
          messages={MENSAJES}
          formats={FORMATOS}
          length={7}
          onSelectEvent={(ev) => setSelected(ev as CitaEvent)}
          eventPropGetter={(event) => ({
            style: {
              backgroundColor: "#313131",
              color: "#ffffff",
              borderRadius: 4,
              border: "none",
              borderLeft: `3px solid ${(event as CitaEvent).color}`,
            },
          })}
        />
      </div>
      <Dialog open={!!selected} onOpenChange={() => setSelected(null)}>
        <DialogContent className="border-pd-border-medium bg-pd-surface-2 font-pd text-pd-text-primary">
          <DialogHeader>
            <DialogTitle className="font-pd text-lg font-semibold tracking-[-0.19px]">{selected?.cliente}</DialogTitle>
            <DialogDescription className="text-sm text-pd-text-secondary">
              {selected?.servicio} · {selected?.profesional}
              {selected ? ` · ${horaCorta(selected.start)} – ${horaCorta(selected.end)}` : null}
            </DialogDescription>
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

"use client";

import { useEffect, useMemo, useState } from "react";
import { Calendar, dateFnsLocalizer, View } from "react-big-calendar";
import { format, getDay, parse, startOfWeek } from "date-fns";
import { es } from "date-fns/locale";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { whatsappLink } from "@/lib/utils";
import "react-big-calendar/lib/css/react-big-calendar.css";

const locales = { es };
const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek: () => startOfWeek(new Date(), { locale: es }),
  getDay,
  locales,
});

export type CitaEvent = {
  id: string;
  title: string;
  start: Date;
  end: Date;
  telefono: string;
  estado: string;
  color: string;
};

const ESTADOS = ["pendiente", "confirmada", "en_silla", "completada", "cancelada", "no_show"] as const;

export function AgendaCalendar({ events }: { events: CitaEvent[] }) {
  const [selected, setSelected] = useState<CitaEvent | null>(null);
  const [view, setView] = useState<View>("week");

  // Móvil: la vista "week" necesita ~700px y rompe el layout a 393px.
  // Post-mount (evita hydration mismatch con el SSR) cambiamos a "agenda".
  useEffect(() => {
    if (window.matchMedia("(max-width: 767px)").matches) setView("agenda");
  }, []);
  const [date, setDate] = useState(new Date());
  const mapped = useMemo(() => events, [events]);

  async function changeEstado(estado: (typeof ESTADOS)[number]) {
    if (!selected) return;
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
      {/* overflow-x-auto: contención extra en month/week si se eligen a mano desde mobile */}
      <div className="h-[720px] overflow-x-auto rounded-xl border border-white/10 bg-[#141414] p-3">
        <Calendar
          localizer={localizer}
          events={mapped}
          startAccessor="start"
          endAccessor="end"
          view={view}
          onView={setView}
          date={date}
          onNavigate={setDate}
          culture="es"
          onSelectEvent={(ev) => setSelected(ev as CitaEvent)}
          eventPropGetter={(event) => ({
            style: {
              backgroundColor: (event as CitaEvent).color,
              color: "#0F0F0F",
              borderRadius: 8,
              border: "none",
            },
          })}
        />
      </div>
      <Dialog open={!!selected} onOpenChange={() => setSelected(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{selected?.title}</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-white/60">Estado: {selected?.estado}</p>
          <div className="flex flex-wrap gap-2">
            {ESTADOS.map((estado) => (
              <Button key={estado} size="sm" variant="outline" onClick={() => void changeEstado(estado)}>
                {estado}
              </Button>
            ))}
          </div>
          {selected?.telefono ? (
            <Button asChild variant="gold">
              <a href={whatsappLink(selected.telefono, `Hola, te escribimos por tu cita: ${selected.title}`)} target="_blank" rel="noreferrer">
                WhatsApp directo
              </a>
            </Button>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}

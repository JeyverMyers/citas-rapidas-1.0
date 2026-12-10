"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { addDays, format, isSameDay } from "date-fns";
import { es } from "date-fns/locale";
import { PanelButton } from "@/components/ui/panel/panel-button";
import { COLOR_ESTADO, ETIQUETA_ESTADO, estadoInactivo } from "@/components/dashboard/estado-cita";
import type { CitaEvent } from "@/components/dashboard/agenda-calendar";

type Props = {
  events: CitaEvent[];
  fecha: Date;
  onFecha: (d: Date) => void;
  onSelect: (c: CitaEvent) => void;
  horaCorta: (d: Date) => string;
};

/** Celular: la agenda de un día como lista, hora primero (la semana no cabe en 393 px, D-108). */
export function AgendaDia({ events, fecha, onFecha, onSelect, horaCorta }: Props) {
  const delDia = events
    .filter((e) => isSameDay(e.start, fecha))
    .sort((a, b) => a.start.getTime() - b.start.getTime());
  const esHoy = isSameDay(fecha, new Date());
  const titulo = format(fecha, "EEEE d 'de' MMMM", { locale: es });

  return (
    <section aria-labelledby="agenda-dia" className="rounded-pd border border-pd-border-subtle bg-pd-surface-1 font-pd">
      <header className="flex items-center gap-2 border-b border-pd-border-medium p-3">
        <PanelButton variant="secondary" className="h-10 w-10 shrink-0 p-0" aria-label="Día anterior" onClick={() => onFecha(addDays(fecha, -1))}>
          <ChevronLeft aria-hidden="true" className="h-4 w-4" />
        </PanelButton>
        <h2 id="agenda-dia" className="min-w-0 flex-1 text-center text-[15px] font-semibold first-letter:uppercase">
          {titulo}
        </h2>
        <PanelButton variant="secondary" className="h-10 w-10 shrink-0 p-0" aria-label="Día siguiente" onClick={() => onFecha(addDays(fecha, 1))}>
          <ChevronRight aria-hidden="true" className="h-4 w-4" />
        </PanelButton>
      </header>
      {!esHoy && (
        <div className="border-b border-pd-border-medium px-3 py-2 text-center">
          <button type="button" className="text-sm font-medium text-pd-accent" onClick={() => onFecha(new Date())}>
            Volver a hoy
          </button>
        </div>
      )}
      {delDia.length === 0 ? (
        <p className="px-4 py-10 text-center text-sm text-pd-text-secondary">No hay citas este día.</p>
      ) : (
        <ol className="divide-y divide-pd-border-medium">
          {delDia.map((c) => {
            const inactiva = estadoInactivo(c.estado);
            return (
              <li key={c.id}>
                <button
                  type="button"
                  onClick={() => onSelect(c)}
                  className="flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-pd-surface-2 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-pd-accent"
                >
                  <span className="w-[84px] shrink-0 whitespace-nowrap pt-0.5 text-sm font-semibold tabular-nums text-pd-text-primary">
                    {horaCorta(c.start)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className={`block truncate text-[15px] font-medium ${inactiva ? "text-pd-text-secondary line-through" : "text-pd-text-primary"}`}>
                      {c.cliente}
                    </span>
                    <span className="block truncate text-sm text-pd-text-secondary">
                      {c.servicio} · {c.profesional}
                    </span>
                    <EstadoChip estado={c.estado} />
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}

export function EstadoChip({ estado }: { estado: string }) {
  return (
    <span className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-medium" style={{ color: COLOR_ESTADO[estado] }}>
      <span aria-hidden="true" className="h-2 w-2 rounded-full" style={{ backgroundColor: COLOR_ESTADO[estado] }} />
      {ETIQUETA_ESTADO[estado] ?? estado}
    </span>
  );
}

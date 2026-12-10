"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { CalendarClock, Check } from "lucide-react";
import { toast } from "sonner";
import {
  PanelButton,
  panelButtonVariants,
} from "@/components/ui/panel/panel-button";
import { formatHora12 } from "@/lib/utils";

export type ProximaCitaDatos = {
  id: string;
  hora: string; // "HH:MM" 24h
  dia: string; // "Hoy", "Mañana" o "Jue 11"
  cliente: string;
  servicio: string;
  profesional: string;
  confirmada: boolean;
};

// La próxima cita del negocio arriba del Dashboard: lo primero que el dueño necesita entre cliente y cliente.
export function ProximaCita({ cita }: { cita: ProximaCitaDatos | null }) {
  const router = useRouter();
  const [enviando, setEnviando] = useState(false);

  async function confirmar() {
    if (!cita) return;
    if (!navigator.onLine) {
      toast.error("Sin conexión: confirmar la cita necesita internet");
      return;
    }
    setEnviando(true);
    try {
      const res = await fetch(`/api/citas/${cita.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ estado: "confirmada" }),
      });
      if (!res.ok) throw new Error(String(res.status));
      toast.success(`Cita de ${cita.cliente} confirmada`);
      router.refresh();
    } catch {
      toast.error(
        "No se pudo confirmar la cita. Inténtalo de nuevo o hazlo desde la agenda.",
      );
    } finally {
      setEnviando(false);
    }
  }

  return (
    <section
      aria-labelledby="proxima-cita"
      className="flex flex-col gap-4 rounded-pd border border-pd-border-medium bg-pd-surface-2 p-5 font-pd sm:flex-row sm:items-center sm:gap-5 sm:p-6"
    >
      <div className="flex min-w-0 flex-1 items-start gap-4 sm:items-center sm:gap-5">
        <span
          aria-hidden="true"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-pd bg-pd-surface-3 text-pd-accent"
        >
          <CalendarClock className="h-5 w-5" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 id="proxima-cita" className="text-sm text-pd-text-secondary">
            Próxima cita
          </h2>
          {cita ? (
            <p className="mt-1 text-lg font-semibold leading-snug tracking-[-0.2px] text-pd-text-primary sm:text-xl">
              <span className="tabular-nums">
                {cita.dia} · {formatHora12(cita.hora)}
              </span>{" "}
              <span className="text-pd-text-secondary">—</span> {cita.cliente}
              <span className="block text-sm font-normal tracking-normal text-pd-text-secondary sm:text-base">
                {cita.servicio} con {cita.profesional}
              </span>
            </p>
          ) : (
            <p className="mt-1 text-base text-pd-text-primary">
              No tienes citas por delante. Las nuevas reservas aparecen aquí.
            </p>
          )}
        </div>
      </div>
      {cita &&
        (cita.confirmada ? (
          <span className="inline-flex items-center gap-2 self-start text-sm text-pd-text-primary sm:self-center">
            <Check aria-hidden="true" className="h-4 w-4 text-pd-accent" />
            Confirmada
          </span>
        ) : (
          <PanelButton
            onClick={confirmar}
            loading={enviando}
            className="w-full sm:w-auto"
          >
            Confirmar
          </PanelButton>
        ))}
      {!cita && (
        <Link
          href="/agenda"
          className={panelButtonVariants({ variant: "secondary" })}
        >
          Ver agenda
        </Link>
      )}
    </section>
  );
}

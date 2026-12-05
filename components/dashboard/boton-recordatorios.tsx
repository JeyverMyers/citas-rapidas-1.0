"use client";

import { useState } from "react";
import { toast } from "sonner";
import { PanelButton } from "@/components/ui/panel/panel-button";
import { extractErrorMessage } from "@/lib/utils";

type Resumen = { total: number; enviados: number; fallidos: number; errores: string[] };

const plural = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`;

/** Envía por WhatsApp (Cloud API) el recordatorio de las citas de mañana que aún no lo tienen. */
export function BotonRecordatorios() {
  const [enviando, setEnviando] = useState(false);

  async function enviar() {
    setEnviando(true);
    try {
      const res = await fetch("/api/recordatorios", { method: "POST" });
      const data: unknown = await res.json().catch(() => null);
      if (!res.ok) {
        toast.error(extractErrorMessage(data, "No se pudieron enviar los recordatorios"));
        return;
      }
      const r = data as Resumen;
      if (r.total === 0) {
        toast.info("No hay citas de mañana pendientes de recordatorio");
        return;
      }
      if (r.enviados > 0) toast.success(`${plural(r.enviados, "recordatorio enviado", "recordatorios enviados")} por WhatsApp`);
      if (r.fallidos > 0) {
        toast.warning(plural(r.fallidos, "no se pudo enviar", "no se pudieron enviar"), { description: r.errores.join(" · ") });
      }
    } catch {
      toast.error("Sin conexión. Intenta de nuevo.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <PanelButton variant="secondary" onClick={() => void enviar()} loading={enviando}>
      {enviando ? "Enviando…" : "Enviar recordatorios de mañana"}
    </PanelButton>
  );
}

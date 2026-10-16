"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { PanelButton } from "@/components/ui/panel/panel-button";
import { PanelCard } from "@/components/ui/panel/panel-card";
import { HorariosFields, type HorarioDia } from "@/components/horarios-fields";
export type { HorarioDia } from "@/components/horarios-fields";

export function HorariosEditor({ initialHorarios }: { initialHorarios: HorarioDia[] }) {
  const [horarios, setHorarios] = useState<HorarioDia[]>(initialHorarios);
  const [isSaving, setIsSaving] = useState(false);
  const router = useRouter();

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const res = await fetch("/api/horarios", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(horarios),
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || "Error al guardar los horarios");
      }

      toast.success("Horarios actualizados correctamente");
      router.refresh();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Error al guardar";
      toast.error(message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <PanelCard title="Horario de atención" description="Define el horario general del negocio.">
      <HorariosFields value={horarios} onChange={setHorarios} />
      <div className="flex justify-end pt-4">
        <PanelButton variant="secondary" onClick={() => void handleSave()} loading={isSaving}>
          Guardar horario
        </PanelButton>
      </div>
    </PanelCard>
  );
}

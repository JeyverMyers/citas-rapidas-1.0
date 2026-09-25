"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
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
    <Card className="mt-6">
      <CardHeader>
        <CardTitle>Horario de Atención</CardTitle>
        <CardDescription>Define el horario general de la barbería.</CardDescription>
      </CardHeader>
      <CardContent>
        <HorariosFields value={horarios} onChange={setHorarios} />
        <div className="pt-4 flex justify-end">
            <Button onClick={handleSave} disabled={isSaving}>
              {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Guardar Cambios
            </Button>
        </div>
      </CardContent>
    </Card>
  );
}

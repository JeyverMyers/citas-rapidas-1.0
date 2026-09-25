"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2 } from "lucide-react";

export type HorarioDia = {
  diaSemana: number;
  horaInicio: string; // "HH:MM"
  horaFin: string; // "HH:MM"
  activo: boolean;
};

const NOMBRES_DIAS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
const VISUAL_ORDER = [1, 2, 3, 4, 5, 6, 0];

export function HorariosEditor({ initialHorarios }: { initialHorarios: HorarioDia[] }) {
  const [horarios, setHorarios] = useState<HorarioDia[]>(initialHorarios);
  const [isSaving, setIsSaving] = useState(false);
  const router = useRouter();

  const updateDia = (diaSemana: number, field: keyof HorarioDia, value: string | boolean) => {
    setHorarios((prev) =>
      prev.map((h) => (h.diaSemana === diaSemana ? { ...h, [field]: value } : h))
    );
  };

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
        <div className="space-y-4">
          {VISUAL_ORDER.map((diaIndex) => {
            const h = horarios.find((x) => x.diaSemana === diaIndex)!;
            return (
              <div key={diaIndex} className="flex items-center gap-4 p-2 rounded-md hover:bg-muted/50">
                <div className="w-24">
                  <Label className="font-semibold">{NOMBRES_DIAS[diaIndex]}</Label>
                </div>
                <Switch
                  checked={h.activo}
                  onCheckedChange={(c) => updateDia(diaIndex, "activo", c)}
                />
                <Label className="w-16 text-sm">{h.activo ? "Abierto" : "Cerrado"}</Label>
                <div className="flex items-center gap-2 flex-1">
                  <Input
                    type="time"
                    value={h.horaInicio}
                    onChange={(e) => updateDia(diaIndex, "horaInicio", e.target.value)}
                    disabled={!h.activo}
                    className="w-32"
                  />
                  <span>-</span>
                  <Input
                    type="time"
                    value={h.horaFin}
                    onChange={(e) => updateDia(diaIndex, "horaFin", e.target.value)}
                    disabled={!h.activo}
                    className="w-32"
                  />
                </div>
              </div>
            );
          })}
          <div className="pt-4 flex justify-end">
            <Button onClick={handleSave} disabled={isSaving}>
              {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Guardar Cambios
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

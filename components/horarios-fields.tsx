"use client";

import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export type HorarioDia = {
  diaSemana: number;
  horaInicio: string; // "HH:MM"
  horaFin: string; // "HH:MM"
  activo: boolean;
};

const NOMBRES_DIAS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
const VISUAL_ORDER = [1, 2, 3, 4, 5, 6, 0];

export function HorariosFields({
  value,
  onChange,
}: {
  value: HorarioDia[];
  onChange: (next: HorarioDia[]) => void;
}) {
  const updateDia = (diaSemana: number, field: keyof HorarioDia, v: string | boolean) => {
    onChange(value.map((h) => (h.diaSemana === diaSemana ? { ...h, [field]: v } : h)));
  };

  return (
    <div className="space-y-4">
      {VISUAL_ORDER.map((diaIndex) => {
        const h = value.find((x) => x.diaSemana === diaIndex)!;
        return (
          <div key={diaIndex} className="flex items-center gap-4 p-2 rounded-md hover:bg-muted/50">
            <div className="w-24">
              <Label className="font-semibold">{NOMBRES_DIAS[diaIndex]}</Label>
            </div>
            <Switch checked={h.activo} onCheckedChange={(c) => updateDia(diaIndex, "activo", c)} />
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
    </div>
  );
}

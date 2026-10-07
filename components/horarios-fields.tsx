"use client";

import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { formatHora12 } from "@/lib/utils";

export type HorarioDia = {
  diaSemana: number;
  horaInicio: string; // "HH:MM"
  horaFin: string; // "HH:MM"
  activo: boolean;
};

const NOMBRES_DIAS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
const VISUAL_ORDER = [1, 2, 3, 4, 5, 6, 0];

// 48 opciones cada 30 min: value "HH:MM" 24h (wire intacto), label 12h (display).
function buildTimeOptions(): { value: string; label: string }[] {
  const opts: { value: string; label: string }[] = [];
  for (let m = 0; m < 24 * 60; m += 30) {
    const h = Math.floor(m / 60);
    const mm = m % 60;
    const value = `${String(h).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
    opts.push({ value, label: formatHora12(value) });
  }
  return opts;
}
const TIME_OPTIONS = buildTimeOptions();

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
          <div
            key={diaIndex}
            className="flex flex-col items-start gap-2 rounded-md p-2 hover:bg-muted/50 sm:flex-row sm:items-center sm:gap-4"
          >
            <div className="sm:w-24">
              <Label className="font-semibold">{NOMBRES_DIAS[diaIndex]}</Label>
            </div>
            <div className="flex items-center gap-3">
              <Switch checked={h.activo} onCheckedChange={(c) => updateDia(diaIndex, "activo", c)} />
              <Label className="text-sm">{h.activo ? "Abierto" : "Cerrado"}</Label>
            </div>
            <div className="flex w-full items-center gap-2 sm:w-auto sm:flex-1">
              <Select
                value={h.horaInicio}
                onValueChange={(v) => updateDia(diaIndex, "horaInicio", v)}
                disabled={!h.activo}
              >
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TIME_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <span>-</span>
              <Select
                value={h.horaFin}
                onValueChange={(v) => updateDia(diaIndex, "horaFin", v)}
                disabled={!h.activo}
              >
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TIME_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        );
      })}
    </div>
  );
}

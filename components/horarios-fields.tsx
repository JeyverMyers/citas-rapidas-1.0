"use client";

import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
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

// D-133: solo se usa en los dos paneles (negocio y super-admin), los dos en el mundo Dovetail (§12). Los
// menús se abren en un portal fuera de `.panel-dovetail`: las clases pd-* traen valor de respaldo.
const SELECTOR =
  "w-32 rounded-pd border-pd-border-input bg-pd-canvas text-sm text-pd-text-primary focus:ring-1 focus:ring-pd-accent focus:ring-offset-0 disabled:border-pd-border-subtle disabled:bg-pd-surface-1 disabled:text-pd-text-disabled disabled:opacity-100";
const MENU = "max-h-72 rounded-pd border-pd-border-medium bg-pd-surface-2 font-pd text-pd-text-primary";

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
    <div className="divide-y divide-pd-border-subtle">
      {VISUAL_ORDER.map((diaIndex) => {
        const h = value.find((x) => x.diaSemana === diaIndex)!;
        return (
          <div
            key={diaIndex}
            className="flex flex-col items-start gap-2 py-3 sm:flex-row sm:items-center sm:gap-4"
          >
            <div className="sm:w-24">
              <span className="text-sm font-medium text-pd-text-primary">{NOMBRES_DIAS[diaIndex]}</span>
            </div>
            <div className="flex items-center gap-3">
              <Switch
                checked={h.activo}
                onCheckedChange={(c) => updateDia(diaIndex, "activo", c)}
                aria-label={`Abierto el ${NOMBRES_DIAS[diaIndex].toLowerCase()}`}
                className="data-[state=checked]:bg-pd-accent data-[state=unchecked]:bg-pd-surface-3 focus-visible:ring-pd-accent"
              />
              <span className={h.activo ? "text-sm text-pd-text-primary" : "text-sm text-pd-text-secondary"}>
                {h.activo ? "Abierto" : "Cerrado"}
              </span>
            </div>
            <div className="flex w-full items-center gap-2 sm:w-auto sm:flex-1">
              <Select
                value={h.horaInicio}
                onValueChange={(v) => updateDia(diaIndex, "horaInicio", v)}
                disabled={!h.activo}
              >
                <SelectTrigger className={SELECTOR} aria-label={`Apertura del ${NOMBRES_DIAS[diaIndex].toLowerCase()}`}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className={MENU}>
                  {TIME_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <span aria-hidden="true" className="text-pd-text-secondary">–</span>
              <Select
                value={h.horaFin}
                onValueChange={(v) => updateDia(diaIndex, "horaFin", v)}
                disabled={!h.activo}
              >
                <SelectTrigger className={SELECTOR} aria-label={`Cierre del ${NOMBRES_DIAS[diaIndex].toLowerCase()}`}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className={MENU}>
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

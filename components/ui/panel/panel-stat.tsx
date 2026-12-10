import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

// Panel "Dovetail" (D-57, §12): un indicador. Ícono en acento arriba, valor 40/600 con números tabulares,
// etiqueta 14 en gris. Sin sombra ni elevación al pasar el mouse: es un instrumento, no un botón.
type Props = {
  /** Ícono de línea de 16-20px (lucide). Decorativo: la etiqueta ya dice qué es. */
  icon?: ReactNode;
  value: ReactNode;
  label: string;
  /** Contexto corto bajo la etiqueta (p. ej. "vs. semana pasada"). */
  hint?: ReactNode;
  className?: string;
};

export function PanelStat({ icon, value, label, hint, className }: Props) {
  return (
    <div className={cn("flex flex-col rounded-pd border border-pd-border-subtle bg-pd-surface-2 p-4 font-pd sm:p-6", className)}>
      {icon && (
        <span aria-hidden="true" className="mb-4 text-pd-accent [&_svg]:h-5 [&_svg]:w-5">
          {icon}
        </span>
      )}
      <span className="text-[26px] font-semibold leading-none tracking-[-0.5px] sm:text-[40px] sm:tracking-[-0.84px] text-pd-text-primary tabular-nums">{value}</span>
      <span className="mt-2 text-sm text-pd-text-secondary">{label}</span>
      {hint && <span className="mt-2 text-xs text-pd-text-secondary">{hint}</span>}
    </div>
  );
}

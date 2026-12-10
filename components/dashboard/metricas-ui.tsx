import { ArrowDown, ArrowUp, Minus } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Participacion, Variacion } from "@/lib/metricas";

// Piezas de lectura del Dashboard y Finanzas (panel Dovetail). El acento marca datos; el rojo solo
// aparece cuando el cambio es malo para el negocio.

type DeltaProps = {
  variacion: Variacion;
  /** Diferencia absoluta para mostrar en conteos ("+3"); sin ella se muestra el porcentaje. */
  diferencia?: number;
  /** Texto de comparación, p. ej. "vs ayer". */
  contra: string;
  /** Para métricas donde subir es malo (no-shows). */
  subirEsMalo?: boolean;
};

export function Delta({ variacion, diferencia, contra, subirEsMalo = false }: DeltaProps) {
  const { tipo, porcentaje } = variacion;
  const Icono = tipo === "sube" ? ArrowUp : tipo === "baja" ? ArrowDown : Minus;
  const malo = tipo !== "igual" && (tipo === "sube") === subirEsMalo;
  const signo = tipo === "sube" ? "+" : "";
  const cifra =
    diferencia !== undefined ? `${signo}${diferencia}` : porcentaje !== null ? `${signo}${porcentaje}%` : tipo === "igual" ? "Igual" : "Nuevo";
  return (
    <span className={cn("inline-flex items-center gap-1 text-sm tabular-nums", malo ? "text-pd-danger" : "text-pd-text-secondary")}>
      <Icono aria-hidden="true" className={cn("h-3.5 w-3.5", !malo && tipo !== "igual" && "text-pd-accent")} />
      <span className={cn(!malo && "text-pd-text-primary")}>{cifra}</span>
      <span>{contra}</span>
    </span>
  );
}

type ListaProps = {
  filas: Participacion[];
  formato: (n: number) => string;
  /** Muestra el porcentaje junto al valor. */
  conPorcentaje?: boolean;
  max?: number;
};

/** Ranking con barra proporcional al mayor: se compara de un vistazo sin leer cifras. */
export function ListaParticipacion({ filas, formato, conPorcentaje = true, max = 5 }: ListaProps) {
  const visibles = filas.slice(0, max);
  const mayor = visibles[0]?.total ?? 0;
  return (
    <ul className="space-y-4">
      {visibles.map((f) => (
        <li key={f.clave} className="space-y-2">
          <div className="flex items-baseline justify-between gap-4 text-sm">
            <span className="min-w-0 truncate text-pd-text-primary">{f.nombre}</span>
            <span className="shrink-0 tabular-nums text-pd-text-primary">
              {formato(f.total)}
              {conPorcentaje && <span className="ml-2 text-pd-text-secondary">{f.porcentaje}%</span>}
            </span>
          </div>
          <div className="h-1.5 rounded-full bg-pd-surface-3" aria-hidden="true">
            <div className="h-full rounded-full bg-pd-accent" style={{ width: `${mayor > 0 ? Math.max(2, Math.round((f.total / mayor) * 100)) : 0}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Texto para tarjetas sin datos todavía. */
export function SinDatos({ children }: { children: string }) {
  return <p className="text-sm text-pd-text-secondary">{children}</p>;
}

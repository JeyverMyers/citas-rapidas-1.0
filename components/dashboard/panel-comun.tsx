import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

// D-57 Sesión 2 (§12): piezas que repiten todas las pantallas del dashboard del dueño. Los componentes
// base viven en components/ui/panel/; esto es su uso específico en las páginas del negocio.

/** Diálogos de shadcn dentro del panel: se montan en un portal fuera de `.panel-dovetail`, por eso
 * llevan las clases `pd-*` explícitas (traen valor de respaldo). */
export const DIALOGO_PANEL = "border-pd-border-medium bg-pd-surface-2 font-pd text-pd-text-primary";
export const DIALOGO_PANEL_TITULO = "font-pd text-lg font-semibold tracking-[-0.19px]";

export function EncabezadoPagina({
  titulo,
  descripcion,
  accion,
}: {
  titulo: string;
  descripcion?: string;
  accion?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-[32px] font-semibold leading-tight tracking-[-0.5px]">{titulo}</h1>
        {descripcion && <p className="mt-1 text-sm text-pd-text-secondary">{descripcion}</p>}
      </div>
      {accion && <div className="shrink-0">{accion}</div>}
    </div>
  );
}

export function EstadoVacio({ titulo, detalle, accion }: { titulo: string; detalle?: string; accion?: ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-3 rounded-pd border border-dashed border-pd-border-medium bg-pd-surface-1 p-6">
      <div>
        <p className="text-sm font-medium text-pd-text-primary">{titulo}</p>
        {detalle && <p className="mt-1 text-sm text-pd-text-secondary">{detalle}</p>}
      </div>
      {accion}
    </div>
  );
}

/** Etiqueta de estado en mono (§12.4). `activo` pone el punto en acento; si no, gris. */
export function EtiquetaEstado({ activo, children }: { activo: boolean; children: ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-pd-tag border px-2 py-1 font-pd-mono text-xs uppercase leading-none tracking-[0.85px]",
        activo ? "border-pd-border-strong text-pd-text-primary" : "border-pd-border-medium text-pd-text-secondary",
      )}
    >
      <span aria-hidden="true" className={cn("h-1.5 w-1.5 rounded-full", activo ? "bg-pd-accent" : "bg-pd-text-secondary")} />
      {children}
    </span>
  );
}

"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

// Panel "Dovetail" (D-57, §12). Borde en --pd-border-input (3,7:1 sobre el canvas, 3,1:1 sobre tarjeta):
// cierra D-73 para los campos del panel. El error se anuncia con aria-invalid y aria-describedby.
export type PanelInputProps = React.InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
  /** Texto de ayuda bajo el campo; se oculta mientras hay error. */
  hint?: string;
  /** Mensaje de error: marca el campo como inválido y lo lee el lector de pantalla. */
  error?: string;
};

export const PanelInput = React.forwardRef<HTMLInputElement, PanelInputProps>(
  ({ label, hint, error, id, className, "aria-describedby": describedBy, ...props }, ref) => {
    const generado = React.useId();
    const campoId = id ?? generado;
    const ayudaId = `${campoId}-ayuda`;
    const errorId = `${campoId}-error`;
    const descripcion = [describedBy, error ? errorId : hint ? ayudaId : undefined].filter(Boolean).join(" ") || undefined;

    return (
      <div className="grid gap-2 font-pd">
        {label && (
          <label htmlFor={campoId} className="text-sm font-medium tracking-[-0.17px] text-pd-text-primary">
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={campoId}
          aria-invalid={error ? true : undefined}
          aria-describedby={descripcion}
          className={cn(
            "h-10 w-full rounded-pd border bg-pd-canvas px-3 py-2 text-sm text-pd-text-primary caret-pd-accent transition-colors duration-fast placeholder:text-pd-text-secondary",
            "focus-visible:border-pd-accent focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-pd-accent",
            "disabled:cursor-not-allowed disabled:border-pd-border-subtle disabled:bg-pd-surface-1 disabled:text-pd-text-disabled",
            error ? "border-pd-danger" : "border-pd-border-input hover:border-pd-text-secondary",
            className,
          )}
          {...props}
        />
        {error ? (
          <p id={errorId} className="text-sm text-pd-danger">
            {error}
          </p>
        ) : (
          hint && (
            <p id={ayudaId} className="text-sm text-pd-text-secondary">
              {hint}
            </p>
          )
        )}
      </div>
    );
  },
);
PanelInput.displayName = "PanelInput";

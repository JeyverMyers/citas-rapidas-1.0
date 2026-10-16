import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

// Panel "Dovetail" (D-57, docs/DESIGN.md §12). Primario blanco relleno, secundario con borde, fantasma
// sin chrome, peligro en rojo oscuro. El acento cornflower NUNCA rellena un botón: solo marca el foco.
const panelButtonVariants = cva(
  "inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-pd px-4 py-2.5 font-pd text-sm font-medium leading-none tracking-[-0.17px] transition-colors duration-fast focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pd-accent focus-visible:ring-offset-2 focus-visible:ring-offset-pd-canvas disabled:cursor-not-allowed aria-busy:cursor-progress",
  {
    variants: {
      variant: {
        primary:
          "bg-white text-pd-canvas hover:bg-[#e6e6e6] active:bg-[#d1d1d1] disabled:bg-pd-surface-3 disabled:text-pd-text-disabled",
        secondary:
          "border border-pd-border-default bg-transparent text-pd-text-primary hover:bg-pd-surface-2 active:bg-pd-surface-3 disabled:border-pd-border-subtle disabled:bg-transparent disabled:text-pd-text-disabled",
        ghost:
          "bg-transparent text-pd-text-primary hover:bg-pd-surface-2 active:bg-pd-surface-3 disabled:bg-transparent disabled:text-pd-text-disabled",
        danger:
          "bg-pd-danger-fill text-white hover:bg-[#991b1b] active:bg-[#6b1717] disabled:bg-pd-surface-3 disabled:text-pd-text-disabled",
      },
    },
    defaultVariants: { variant: "primary" },
  },
);

export type PanelButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof panelButtonVariants> & {
    /** Muestra un indicador, anuncia "ocupado" y bloquea nuevos clics mientras dura la acción. */
    loading?: boolean;
  };

export const PanelButton = React.forwardRef<HTMLButtonElement, PanelButtonProps>(
  ({ className, variant, loading = false, disabled, children, type = "button", ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(panelButtonVariants({ variant }), className)}
      {...props}
    >
      {loading && (
        <span aria-hidden="true" className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-r-transparent" />
      )}
      {children}
    </button>
  ),
);
PanelButton.displayName = "PanelButton";

export { panelButtonVariants };

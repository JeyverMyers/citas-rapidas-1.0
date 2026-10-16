import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

// Panel "Dovetail" (D-57, §12): superficie de tarjeta, borde fino, sin sombra. La jerarquía va por
// tono (canvas → tarjeta) y por tipo: título 16/600 en blanco, descripción 14/400 en gris.
type Props = {
  title?: string;
  description?: string;
  /** Acción alineada a la derecha del título (un botón o un enlace). */
  action?: ReactNode;
  /** Nivel del encabezado según dónde vive la tarjeta en la página. */
  as?: "h2" | "h3";
  className?: string;
  children?: ReactNode;
};

export function PanelCard({ title, description, action, as: Titulo = "h2", className, children }: Props) {
  const conEncabezado = Boolean(title || description || action);
  return (
    <section className={cn("rounded-pd border border-pd-border-subtle bg-pd-surface-2 p-6 font-pd", className)}>
      {conEncabezado && (
        <header className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            {title && <Titulo className="text-base font-semibold tracking-[-0.19px] text-pd-text-primary">{title}</Titulo>}
            {description && <p className="mt-1 text-sm leading-relaxed text-pd-text-secondary">{description}</p>}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </header>
      )}
      {children && <div className={conEncabezado ? "mt-5" : undefined}>{children}</div>}
    </section>
  );
}

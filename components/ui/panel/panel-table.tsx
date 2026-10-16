import type { ReactNode, TdHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

// Panel "Dovetail" (D-57, §12). El contenedor tiene su propio scroll horizontal (D-108: en el celular la
// tabla se desplaza dentro de su caja en vez de romper la página) y es enfocable para moverla con el
// teclado. Sin filas alternadas: las separa una línea fina y el fondo al pasar el mouse.
export type PanelColumn = {
  key: string;
  label: string;
  align?: "left" | "right" | "center";
  /** Para columnas de números (montos, conteos): alinea a la derecha y usa cifras tabulares. */
  numeric?: boolean;
};

type Props = {
  columns: PanelColumn[];
  /** Nombre de la tabla para lectores de pantalla y para el contenedor con scroll. */
  caption: string;
  children: ReactNode;
  className?: string;
};

const alineacion = (c: Pick<PanelColumn, "align" | "numeric">) =>
  c.numeric || c.align === "right" ? "text-right" : c.align === "center" ? "text-center" : "text-left";

export function PanelTable({ columns, caption, children, className }: Props) {
  return (
    <div
      role="region"
      aria-label={caption}
      tabIndex={0}
      className={cn(
        "overflow-x-auto rounded-pd border border-pd-border-subtle font-pd focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pd-accent",
        className,
      )}
    >
      <table className="w-full min-w-max border-collapse text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-pd-border-subtle">
            {columns.map((c) => (
              <th
                key={c.key}
                scope="col"
                className={cn("whitespace-nowrap px-4 py-3 text-xs font-medium uppercase tracking-[0.5px] text-pd-text-secondary", alineacion(c))}
              >
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

export function PanelTableRow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <tr className={cn("border-b border-pd-border-subtle transition-colors duration-fast last:border-b-0 hover:bg-pd-surface-1", className)}>
      {children}
    </tr>
  );
}

type CellProps = TdHTMLAttributes<HTMLTableCellElement> & Pick<PanelColumn, "align" | "numeric">;

export function PanelTableCell({ align, numeric, className, children, ...props }: CellProps) {
  return (
    <td className={cn("px-4 py-3 text-pd-text-primary", alineacion({ align, numeric }), numeric && "tabular-nums", className)} {...props}>
      {children}
    </td>
  );
}

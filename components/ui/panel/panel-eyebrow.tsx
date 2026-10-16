import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

// Panel "Dovetail" (D-57, §12): etiqueta técnica en JetBrains Mono (estados, códigos, "BETA", rótulos de
// tabla de datos). No reemplaza títulos: un encabezado se sostiene solo, sin etiqueta encima.
export function PanelEyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn("font-pd-mono text-xs uppercase leading-none tracking-[0.85px] text-pd-text-secondary", className)}>
      {children}
    </span>
  );
}

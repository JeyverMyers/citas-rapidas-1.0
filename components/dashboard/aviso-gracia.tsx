"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AlertTriangle } from "lucide-react";

const SUSCRIPCION_PATH = "/configuracion/suscripcion";

/** D-98: aviso de días de gracia. En la pantalla de suscripción no se muestra: ahí ya está el estado. */
export function AvisoGracia({ dias }: { dias: number }) {
  const pathname = usePathname();
  if (pathname === SUSCRIPCION_PATH) return null;
  return (
    <div
      role="status"
      className="mb-6 flex items-start gap-3 rounded-pd border border-pd-border-medium border-l-amber-400 bg-pd-surface-2 p-4 text-sm text-pd-text-primary"
      style={{ borderLeftWidth: 3 }}
    >
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
      <p>
        Tu suscripción venció. {dias === 1 ? "Te queda 1 día" : `Te quedan ${dias} días`} de acceso completo.{" "}
        <Link
          href={SUSCRIPCION_PATH}
          className="font-medium underline underline-offset-4 hover:text-pd-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pd-accent"
        >
          Renovar ahora
        </Link>
      </p>
    </div>
  );
}

import type { InputHTMLAttributes } from "react";
import Link from "next/link";
import { RUTA_PRIVACIDAD } from "@/lib/legal";

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  // Para qué y quién trata los datos, p. ej. "Autorizo a Barbería X a tratar mis datos para gestionar mi cita".
  finalidad: string;
};

// D-47 (Ley 1581): autorización previa, expresa e informada. Obligatoria y sin marcar por defecto.
export function CasillaDatos({ finalidad, className = "", ...input }: Props) {
  return (
    <label className={`flex items-start gap-3 text-sm leading-relaxed text-muted-foreground ${className}`}>
      <input
        type="checkbox"
        required
        className="mt-1 h-4 w-4 shrink-0 accent-brand focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        {...input}
      />
      <span>
        {finalidad}, según la{" "}
        <Link href={RUTA_PRIVACIDAD} target="_blank" className="text-foreground underline underline-offset-4 hover:text-brand">
          Política de tratamiento de datos
        </Link>
        .
      </span>
    </label>
  );
}

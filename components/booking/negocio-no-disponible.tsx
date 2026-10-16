import Link from "next/link";
import { CalendarOff } from "lucide-react";
import { pildoraFantasma } from "@/components/landing/dock/estilos";
import { MundoDock } from "@/components/landing/dock/mundo-dock";

type Props = {
  nombre: string;
};

// Página pública de un negocio que no está operando (suscripción vencida sin gracia, pausado, etc.).
// No explica el motivo al visitante: es un asunto entre el negocio y la plataforma.
export function NegocioNoDisponible({ nombre }: Props) {
  return (
    <MundoDock conMarco={false}>
      <main id="contenido" className="flex min-h-screen items-center px-4 py-16 md:px-8">
        <div className="mx-auto flex w-full max-w-md flex-col items-center text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-dock-lavender text-dock-violet">
            <CalendarOff aria-hidden="true" className="h-6 w-6" />
          </span>
          <h1 className="mt-6 text-balance text-[clamp(2rem,6vw,2.75rem)] font-semibold leading-[1.08] text-dock-ink">{nombre}</h1>
          <p className="mt-3 text-[18px] font-medium text-dock-ink">Servicio temporalmente no disponible</p>
          <p className="mt-2 text-[15px] leading-relaxed text-dock-slate">
            Por ahora no es posible reservar en línea. Comunícate directamente con el negocio o vuelve a intentarlo más
            tarde.
          </p>
          <Link href="/negocios" className={`${pildoraFantasma} mt-8`}>
            Ver otros negocios
          </Link>
        </div>
      </main>
    </MundoDock>
  );
}

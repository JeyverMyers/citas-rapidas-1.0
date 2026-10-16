import Link from "next/link";
import { CreditCard, KeyRound } from "lucide-react";
import { getDashboardContext } from "@/lib/dashboard";
import { ConfigForm } from "@/components/dashboard/config-form";
import { HorariosEditor, HorarioDia } from "@/components/dashboard/horarios-editor";
import { EncabezadoPagina } from "@/components/dashboard/panel-comun";
import { PanelCard } from "@/components/ui/panel/panel-card";
import { panelButtonVariants } from "@/components/ui/panel/panel-button";
import { formatTimeLabel } from "@/lib/utils";
import { prisma } from "@/lib/prisma";

export default async function ConfiguracionPage() {
  const { negocio } = await getDashboardContext();

  const horariosDb = await prisma.horario.findMany({
    where: { negocioId: negocio.id, profesionalId: null },
    orderBy: { diaSemana: "asc" },
  });

  const initialHorarios: HorarioDia[] = Array.from({ length: 7 }).map((_, i) => {
    const dbHorario = horariosDb.find((h) => h.diaSemana === i);
    return {
      diaSemana: i,
      horaInicio: dbHorario ? formatTimeLabel(dbHorario.horaInicio) : "09:00",
      horaFin: dbHorario ? formatTimeLabel(dbHorario.horaFin) : "19:00",
      activo: dbHorario ? dbHorario.activo : true,
    };
  });

  return (
    <div className="space-y-6">
      <EncabezadoPagina titulo="Configuración" />
      <ConfigForm
        initial={{
          id: negocio.id,
          nombre: negocio.nombre,
          logoUrl: negocio.logoUrl,
          colorPrimario: negocio.colorPrimario,
          whatsapp: negocio.whatsapp,
          instagram: negocio.instagram,
          direccion: negocio.direccion,
        }}
      />
      <HorariosEditor initialHorarios={initialHorarios} />
      <PanelCard
        title="Seguridad"
        description="Cambia la contraseña con la que entras al panel."
        action={
          <Link href="/configuracion/seguridad" className={panelButtonVariants({ variant: "secondary" })}>
            <KeyRound className="h-4 w-4" aria-hidden="true" />
            Cambiar contraseña
          </Link>
        }
      />
      <PanelCard
        title="Suscripción y pagos"
        description="Tu plan, la fecha de vencimiento y el historial de pagos."
        action={
          <Link href="/configuracion/suscripcion" className={panelButtonVariants({ variant: "secondary" })}>
            <CreditCard className="h-4 w-4" aria-hidden="true" />
            Ver suscripción
          </Link>
        }
      />
    </div>
  );
}

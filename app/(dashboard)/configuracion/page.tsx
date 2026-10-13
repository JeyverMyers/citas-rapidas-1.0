import Link from "next/link";
import { getDashboardContext } from "@/lib/dashboard";
import { ConfigForm } from "@/components/dashboard/config-form";
import { HorariosEditor, HorarioDia } from "@/components/dashboard/horarios-editor";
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
      <Link href="/configuracion/suscripcion" className="inline-block text-sm text-gold underline-offset-4 hover:underline">
        Ver mi suscripción y pagos →
      </Link>
    </div>
  );
}

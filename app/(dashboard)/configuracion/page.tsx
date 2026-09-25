import { getDashboardContext } from "@/lib/dashboard";
import { ConfigForm } from "@/components/dashboard/config-form";
import { HorariosEditor, HorarioDia } from "@/components/dashboard/horarios-editor";
import { formatTimeLabel } from "@/lib/utils";
import { prisma } from "@/lib/prisma";

export default async function ConfiguracionPage() {
  const { barberia } = await getDashboardContext();

  const horariosDb = await prisma.horario.findMany({
    where: { barberiaId: barberia.id, barberoId: null },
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
          id: barberia.id,
          nombre: barberia.nombre,
          logoUrl: barberia.logoUrl,
          colorPrimario: barberia.colorPrimario,
          whatsapp: barberia.whatsapp,
          instagram: barberia.instagram,
          direccion: barberia.direccion,
        }}
      />
      <HorariosEditor initialHorarios={initialHorarios} />
    </div>
  );
}

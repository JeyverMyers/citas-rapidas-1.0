import { CalendarCheck, Gauge, UserX, Wallet } from "lucide-react";
import { PanelStat } from "@/components/ui/panel/panel-stat";
import { Delta } from "@/components/dashboard/metricas-ui";
import { variacion } from "@/lib/metricas";
import { formatCOP } from "@/lib/utils";

// D-57 §12: los 4 indicadores del día, cada uno contra ayer para responder "¿voy mejor o peor?".
type Par = { hoy: number; ayer: number };

type Props = {
  citas: Par;
  ingresos: Par;
  /** null = ese día no había horario de atención. */
  ocupacion: { hoy: number | null; ayer: number | null };
  noShows: Par;
};

export function KpiGrid({ citas, ingresos, ocupacion, noShows }: Props) {
  const ocupacionHoy = ocupacion.hoy ?? 0;
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
      <PanelStat
        icon={<CalendarCheck />}
        value={citas.hoy}
        label="Citas hoy"
        hint={<Delta variacion={variacion(citas.hoy, citas.ayer)} diferencia={citas.hoy - citas.ayer} contra="vs ayer" />}
      />
      <PanelStat
        icon={<Wallet />}
        value={formatCOP(ingresos.hoy)}
        label="Ingresos hoy"
        hint={<Delta variacion={variacion(ingresos.hoy, ingresos.ayer)} contra="vs ayer" />}
      />
      <PanelStat
        icon={<Gauge />}
        value={ocupacion.hoy === null ? "—" : `${ocupacion.hoy}%`}
        label="Ocupación"
        hint={
          ocupacion.hoy === null ? (
            "Hoy no hay horario de atención"
          ) : (
            <Delta
              variacion={variacion(ocupacionHoy, ocupacion.ayer ?? 0)}
              diferencia={ocupacion.ayer === null ? undefined : ocupacionHoy - ocupacion.ayer}
              contra={ocupacion.ayer === null ? "ayer cerrado" : "pts vs ayer"}
            />
          )
        }
      />
      <PanelStat
        icon={<UserX />}
        value={noShows.hoy}
        label="No-Shows"
        hint={<Delta variacion={variacion(noShows.hoy, noShows.ayer)} diferencia={noShows.hoy - noShows.ayer} contra="vs ayer" subirEsMalo />}
      />
    </div>
  );
}

import { getDashboardContext } from "@/lib/dashboard";
import { ConfigForm } from "@/components/dashboard/config-form";

export default async function ConfiguracionPage() {
  const { barberia } = await getDashboardContext();
  return (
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
  );
}

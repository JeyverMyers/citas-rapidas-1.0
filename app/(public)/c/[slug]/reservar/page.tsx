import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { BookingWizard } from "@/components/booking/booking-wizard";

export default async function ReservarPage({ params }: { params: { slug: string } }) {
  const barberia = await prisma.barberia.findUnique({
    where: { slug: params.slug },
    include: {
      servicios: { where: { activo: true }, orderBy: { nombre: "asc" } },
      barberos: { where: { activo: true }, orderBy: { nombre: "asc" } },
    },
  });
  if (!barberia) notFound();

  return (
    <BookingWizard
      barberia={{
        id: barberia.id,
        slug: barberia.slug,
        nombre: barberia.nombre,
        colorPrimario: barberia.colorPrimario,
        whatsapp: barberia.whatsapp,
      }}
      servicios={barberia.servicios.map((s) => ({
        id: s.id,
        nombre: s.nombre,
        duracion: s.duracion,
        precio: Number(s.precio),
      }))}
      barberos={barberia.barberos.map((b) => ({
        id: b.id,
        nombre: b.nombre,
        fotoUrl: b.fotoUrl,
      }))}
    />
  );
}

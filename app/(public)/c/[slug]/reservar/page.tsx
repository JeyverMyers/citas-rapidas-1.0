import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { BookingWizard } from "@/components/booking/booking-wizard";

export default async function ReservarPage({ params }: { params: { slug: string } }) {
  const negocio = await prisma.negocio.findUnique({
    where: { slug: params.slug },
    include: {
      servicios: { where: { activo: true }, orderBy: { nombre: "asc" } },
      profesionales: { where: { activo: true }, orderBy: { nombre: "asc" } },
    },
  });
  if (!negocio) notFound();

  return (
    <BookingWizard
      negocio={{
        id: negocio.id,
        slug: negocio.slug,
        nombre: negocio.nombre,
        colorPrimario: negocio.colorPrimario,
        whatsapp: negocio.whatsapp,
      }}
      tipoNegocio={negocio.tipoNegocio}
      servicios={negocio.servicios.map((s) => ({
        id: s.id,
        nombre: s.nombre,
        duracion: s.duracion,
        precio: Number(s.precio),
      }))}
      profesionales={negocio.profesionales.map((b) => ({
        id: b.id,
        nombre: b.nombre,
        fotoUrl: b.fotoUrl,
      }))}
    />
  );
}

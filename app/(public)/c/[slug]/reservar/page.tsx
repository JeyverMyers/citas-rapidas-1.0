import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { BookingWizard } from "@/components/booking/booking-wizard";
import { NegocioNoDisponible } from "@/components/booking/negocio-no-disponible";
import { MundoDock } from "@/components/landing/dock/mundo-dock";
import { negocioAtiendePublico } from "@/lib/suscripciones";

export async function generateMetadata({ params: p }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const params = await p;
  const negocio = await prisma.negocio.findUnique({ where: { slug: params.slug }, select: { nombre: true } });
  if (!negocio) return {};
  return {
    title: `Reservar en ${negocio.nombre} — Citas Rápidas`,
    description: `Elige servicio, profesional, día y hora, y reserva tu turno en ${negocio.nombre}.`,
    alternates: { canonical: `/c/${params.slug}/reservar` },
  };
}

export default async function ReservarPage({
  params: p,
  searchParams: sp,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ servicio?: string | string[] }>;
}) {
  const params = await p;
  const { servicio } = await sp;
  const negocio = await prisma.negocio.findUnique({
    where: { slug: params.slug },
    include: {
      servicios: { where: { activo: true }, orderBy: { nombre: "asc" } },
      profesionales: { where: { activo: true }, orderBy: { nombre: "asc" } },
    },
  });
  if (!negocio) notFound();
  if (!negocioAtiendePublico(negocio)) return <NegocioNoDisponible nombre={negocio.nombre} />;

  return (
    <MundoDock conMarco={false}>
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
      cargadoEn={Date.now()}
      // Solo se acepta un servicio activo de ESTE negocio; cualquier otro valor se ignora.
      servicioInicial={negocio.servicios.find((s) => s.id === servicio)?.id}
    />
    </MundoDock>
  );
}

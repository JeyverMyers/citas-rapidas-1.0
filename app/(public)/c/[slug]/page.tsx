import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Clock, Instagram, MapPin, Phone } from "lucide-react";
import { colorNegocio } from "@/components/booking/color-negocio";
import { AvatarNegocio, PieNegocio } from "@/components/booking/marco-negocio";
import { NegocioNoDisponible } from "@/components/booking/negocio-no-disponible";
import { pildora, tarjeta } from "@/components/landing/dock/estilos";
import { MundoDock } from "@/components/landing/dock/mundo-dock";
import { getResumenHorarioNegocio } from "@/lib/availability";
import { getLabels } from "@/lib/nicho";
import { prisma } from "@/lib/prisma";
import { negocioAtiendePublico } from "@/lib/suscripciones";
import { formatCOP, numeroWhatsapp } from "@/lib/utils";

export async function generateMetadata({ params: p }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const params = await p;
  const negocio = await prisma.negocio.findUnique({
    where: { slug: params.slug },
    select: { nombre: true, direccion: true, logoUrl: true },
  });
  if (!negocio) return {};
  const title = `${negocio.nombre} — Reserva tu cita`;
  const description = [`Reserva tu cita en ${negocio.nombre}.`, negocio.direccion?.trim()].filter(Boolean).join(" ");
  return {
    title,
    description,
    alternates: { canonical: `/c/${params.slug}` },
    // Imagen: el logo del negocio si tiene; si no, la de la plataforma (app/opengraph-image.tsx).
    // Una imagen propia con nombre y color queda pendiente (D-116).
    openGraph: { title, description, type: "website", locale: "es_CO", images: negocio.logoUrl ? [negocio.logoUrl] : "/opengraph-image" },
  };
}

export const viewport: Viewport = { themeColor: "#faf9f7" };

// Fase 1.5 (opción A): mundo Dock con el color del negocio solo como superficie (botón, avatar, tinte);
// el texto va en tinta. Ver components/booking/color-negocio.ts.
export default async function NegocioLanding({ params: p }: { params: Promise<{ slug: string }> }) {
  const params = await p;
  const negocio = await prisma.negocio.findUnique({
    where: { slug: params.slug },
    include: {
      servicios: { where: { activo: true }, orderBy: { precio: "asc" } },
      profesionales: { where: { activo: true }, orderBy: { nombre: "asc" } },
    },
  });
  if (!negocio) notFound();
  if (!negocioAtiendePublico(negocio)) return <NegocioNoDisponible nombre={negocio.nombre} />;

  const horario = await getResumenHorarioNegocio(negocio.id);
  const color = colorNegocio(negocio.colorPrimario);
  const reservar = `/c/${negocio.slug}/reservar`;
  const botonNegocio = `${pildora} hover:brightness-95`;
  const L = getLabels(negocio.tipoNegocio);

  return (
    <MundoDock conMarco={false} saltarA="#servicios">
      <header className="sticky top-0 z-40 border-b border-dock-hairline bg-white/90 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-between gap-3 px-4 md:px-8">
          <span className="flex min-w-0 items-center gap-3">
            <AvatarNegocio nombre={negocio.nombre} logoUrl={negocio.logoUrl} color={color} tamano="sm" />
            <span className="truncate text-[16px] font-semibold text-dock-ink">{negocio.nombre}</span>
          </span>
          <Link href={reservar} className={`${botonNegocio} h-10 shrink-0 px-5`} style={{ backgroundColor: color.fondo, color: color.texto }}>
            Reservar
          </Link>
        </div>
      </header>

      <main>
        <section
          className="border-b border-dock-hairline"
          style={{ background: `linear-gradient(180deg, #faf9f7 0%, #faf9f7 35%, ${color.fondo}1f 100%)` }}
        >
          <div className="mx-auto max-w-3xl px-4 pb-14 pt-12 md:px-8 md:pb-20 md:pt-16">
            <AvatarNegocio nombre={negocio.nombre} logoUrl={negocio.logoUrl} color={color} />
            <h1 className="mt-6 text-balance text-[clamp(2.5rem,7vw,4rem)] font-semibold leading-[1.06] text-dock-ink">{negocio.nombre}</h1>
            <p className="mt-2 text-[16px] text-dock-slate">{L.negocioSingular}</p>

            <ul className="mt-8 grid gap-3 text-[15px] text-dock-ink">
              {negocio.direccion && (
                <li className="flex items-start gap-3">
                  <MapPin aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-dock-slate" />
                  {negocio.direccion}
                </li>
              )}
              <li className="flex items-start gap-3">
                <Clock aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-dock-slate" />
                <span>
                  {horario.length === 0 ? (
                    <span className="text-dock-slate">Sin horario de atención publicado</span>
                  ) : (
                    horario.map((tramo) => (
                      <span key={tramo.dias} className="block">
                        {tramo.dias} · <span className="tabular-nums">{tramo.horas}</span>
                      </span>
                    ))
                  )}
                </span>
              </li>
              {negocio.whatsapp && (
                <li>
                  <a
                    href={`https://wa.me/${numeroWhatsapp(negocio.whatsapp)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 underline-offset-4 hover:underline"
                  >
                    <Phone aria-hidden="true" className="h-4 w-4 shrink-0 text-dock-slate" />
                    {negocio.whatsapp}
                  </a>
                </li>
              )}
              {negocio.instagram && (
                <li>
                  <a
                    href={`https://instagram.com/${negocio.instagram}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 underline-offset-4 hover:underline"
                  >
                    <Instagram aria-hidden="true" className="h-4 w-4 shrink-0 text-dock-slate" />@{negocio.instagram}
                  </a>
                </li>
              )}
            </ul>

            <Link
              href={reservar}
              className={`${botonNegocio} group mt-10 w-full sm:w-auto sm:px-8`}
              style={{ backgroundColor: color.fondo, color: color.texto }}
            >
              Reservar ahora
              <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform duration-fast group-hover:translate-x-0.5" />
            </Link>
          </div>
        </section>

        <section id="servicios" aria-labelledby="servicios-titulo" className="mx-auto max-w-3xl scroll-mt-20 px-4 py-14 md:px-8 md:py-16">
          <h2 id="servicios-titulo" className="text-[28px] font-semibold leading-tight text-dock-ink">
            Servicios
          </h2>
          {negocio.servicios.length === 0 ? (
            <p className="mt-4 text-[15px] text-dock-slate">Este negocio todavía no publicó sus servicios.</p>
          ) : (
            <ul className={`${tarjeta} mt-6 divide-y divide-dock-hairline`}>
              {negocio.servicios.map((s) => (
                <li key={s.id} className="flex items-center justify-between gap-4 px-5 py-4">
                  <span className="min-w-0">
                    <span className="block text-[16px] font-medium text-dock-ink">{s.nombre}</span>
                    <span className="text-[14px] tabular-nums text-dock-slate">{s.duracion} min</span>
                  </span>
                  <span className="shrink-0 text-[16px] font-semibold tabular-nums text-dock-ink">{formatCOP(Number(s.precio))}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        {negocio.profesionales.length > 0 && (
          <section aria-labelledby="equipo-titulo" className="mx-auto max-w-3xl px-4 pb-16 md:px-8">
            <h2 id="equipo-titulo" className="text-[28px] font-semibold leading-tight text-dock-ink">
              El equipo
            </h2>
            <ul className="mt-6 flex flex-wrap gap-5">
              {negocio.profesionales.map((p) => (
                <li key={p.id} className="flex w-20 flex-col items-center gap-2 text-center">
                  <Image
                    src={
                      p.fotoUrl ||
                      `https://ui-avatars.com/api/?name=${encodeURIComponent(p.nombre)}&background=${color.fondo.slice(1)}&color=${color.texto.slice(1)}&size=128`
                    }
                    alt={p.nombre}
                    width={80}
                    height={80}
                    className="h-20 w-20 rounded-full object-cover ring-1 ring-dock-hairline"
                  />
                  <span className="text-[14px] text-dock-ink">{p.nombre.split(" ")[0]}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>

      <PieNegocio nombre={negocio.nombre} />
    </MundoDock>
  );
}

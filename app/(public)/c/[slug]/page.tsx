import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, CalendarCheck, Clock, Instagram, MapPin, MessageCircle } from "lucide-react";
import { colorNegocio, type ColorNegocio } from "@/components/booking/color-negocio";
import { AvatarNegocio, PieNegocio } from "@/components/booking/marco-negocio";
import { NegocioNoDisponible } from "@/components/booking/negocio-no-disponible";
import { pildora, tarjeta } from "@/components/landing/dock/estilos";
import { MundoDock } from "@/components/landing/dock/mundo-dock";
import { getHorarioHoyNegocio, getResumenHorarioNegocio } from "@/lib/availability";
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

/** Tinte suave de un color, para fondos de íconos y chips. */
const tinte = (hex: string, pct: number) => `color-mix(in srgb, ${hex} ${pct}%, transparent)`;

type Dato = { icono: ReactNode; titulo: ReactNode; detalle: ReactNode; href?: string; color: ColorNegocio };

/** Tarjeta de dato del negocio (dirección, horario, contacto). Con `href` toda la tarjeta es el enlace. */
function TarjetaDato({ icono, titulo, detalle, href, color }: Dato) {
  const contenido = (
    <>
      <span
        aria-hidden="true"
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-dock-ink"
        style={{ backgroundColor: tinte(color.fondo, 16) }}
      >
        {icono}
      </span>
      <span className="min-w-0">
        <span className="block break-words text-[15px] font-medium leading-snug text-dock-ink">{titulo}</span>
        <span className="mt-0.5 flex items-center gap-1 text-[14px] text-dock-slate">{detalle}</span>
      </span>
    </>
  );
  const base = `${tarjeta} flex items-start gap-3 p-4`;
  if (!href) return <div className={base}>{contenido}</div>;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`${base} group transition-colors duration-fast hover:border-dock-faint focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dock-cobalt`}
    >
      {contenido}
    </a>
  );
}

const flecha = <ArrowRight aria-hidden="true" className="h-3.5 w-3.5 transition-transform duration-fast group-hover:translate-x-0.5" />;

// Fase 1.5 (opción A): mundo Dock con el color del negocio solo como superficie (botón, avatar, tinte);
// el texto sobre ese color lo elige colorNegocio por contraste. Solo datos reales del negocio: sin
// reseñas ni calificaciones inventadas.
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

  const [horario, horarioHoy] = await Promise.all([getResumenHorarioNegocio(negocio.id), getHorarioHoyNegocio(negocio.id)]);
  const color = colorNegocio(negocio.colorPrimario);
  const reservar = `/c/${negocio.slug}/reservar`;
  const botonNegocio = `${pildora} hover:brightness-95`;
  const rellenoNegocio = { backgroundColor: color.fondo, color: color.texto };
  const L = getLabels(negocio.tipoNegocio);

  return (
    <MundoDock conMarco={false} saltarA="#servicios">
      <header className="sticky top-0 z-40 border-b border-dock-hairline bg-white/90 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-between gap-3 px-4 md:px-8">
          <span className="flex min-w-0 items-center gap-3">
            <AvatarNegocio nombre={negocio.nombre} logoUrl={negocio.logoUrl} color={color} tamano="sm" />
            <span className="truncate text-[16px] font-semibold text-dock-ink">{negocio.nombre}</span>
          </span>
          <Link href={reservar} className={`${botonNegocio} h-10 shrink-0 px-5`} style={rellenoNegocio}>
            Reservar
          </Link>
        </div>
      </header>

      <main>
        <div className="mx-auto max-w-3xl px-4 pt-5 md:px-8 md:pt-8">
          {/* Portada: el color del negocio con profundidad; su logo y su nombre mandan. */}
          <section
            aria-labelledby="negocio-nombre"
            className="relative overflow-hidden rounded-[28px] px-6 pb-8 pt-10 shadow-[0_1px_1px_rgba(0,0,0,0.07),0_24px_40px_-16px_rgba(0,0,0,0.25)] md:px-10 md:pb-10 md:pt-14"
            style={{
              ...rellenoNegocio,
              backgroundImage: `radial-gradient(120% 90% at 100% 0%, ${tinte("#ffffff", 16)} 0%, transparent 55%), radial-gradient(90% 70% at 0% 100%, ${tinte("#000000", 14)} 0%, transparent 60%)`,
            }}
          >
            {/* Marco tintado: sin logo, el avatar tiene el mismo color que la portada y se perdería. */}
            <span className="inline-flex rounded-[24px] p-1" style={{ backgroundColor: tinte(color.texto, 14) }}>
              <AvatarNegocio nombre={negocio.nombre} logoUrl={negocio.logoUrl} color={color} />
            </span>
            <h1
              id="negocio-nombre"
              className="mt-8 text-balance text-[clamp(2.5rem,8vw,4.25rem)] font-semibold leading-[1.02] tracking-[-0.02em]"
            >
              {negocio.nombre}
            </h1>
            <p className="mt-2 text-[16px] opacity-80">{L.negocioSingular}</p>

            <p
              className="mt-6 inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[14px] font-medium tabular-nums"
              style={{ backgroundColor: tinte(color.texto, 12) }}
            >
              <span aria-hidden="true" className={`h-2 w-2 rounded-full ${horarioHoy ? "bg-emerald-500" : "bg-red-500"}`} />
              {horarioHoy ? `Abierto hoy · ${horarioHoy}` : "Hoy cerrado"}
            </p>
          </section>

          <section aria-label="Información del negocio" className="mt-4 grid gap-3 sm:grid-cols-2">
            {negocio.direccion && (
              <TarjetaDato
                color={color}
                icono={<MapPin className="h-[18px] w-[18px]" />}
                titulo={negocio.direccion}
                detalle={<>Cómo llegar {flecha}</>}
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(negocio.direccion)}`}
              />
            )}
            <TarjetaDato
              color={color}
              icono={<Clock className="h-[18px] w-[18px]" />}
              titulo={
                horario.length === 0 ? (
                  "Sin horario publicado"
                ) : (
                  horario.map((tramo) => (
                    <span key={tramo.dias} className="block">
                      {tramo.dias} · <span className="tabular-nums">{tramo.horas}</span>
                    </span>
                  ))
                )
              }
              detalle="Horario de atención"
            />
            {negocio.whatsapp && (
              <TarjetaDato
                color={color}
                icono={<MessageCircle className="h-[18px] w-[18px]" />}
                titulo={<span className="tabular-nums">{negocio.whatsapp}</span>}
                detalle={<>Escribir por WhatsApp {flecha}</>}
                href={`https://wa.me/${numeroWhatsapp(negocio.whatsapp)}`}
              />
            )}
            {negocio.instagram && (
              <TarjetaDato
                color={color}
                icono={<Instagram className="h-[18px] w-[18px]" />}
                titulo={`@${negocio.instagram}`}
                detalle={<>Ver Instagram {flecha}</>}
                href={`https://instagram.com/${encodeURIComponent(negocio.instagram)}`}
              />
            )}
          </section>

          <Link href={reservar} className={`${botonNegocio} group mt-4 h-14 w-full text-[16px]`} style={rellenoNegocio}>
            <CalendarCheck aria-hidden="true" className="h-5 w-5" />
            Reservar ahora
            <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform duration-fast group-hover:translate-x-0.5" />
          </Link>
        </div>

        <section id="servicios" aria-labelledby="servicios-titulo" className="mx-auto max-w-3xl scroll-mt-20 px-4 pt-14 md:px-8 md:pt-16">
          <h2 id="servicios-titulo" className="text-[28px] font-semibold leading-tight text-dock-ink">
            Servicios
          </h2>
          {negocio.servicios.length === 0 ? (
            <p className="mt-4 text-[15px] text-dock-slate">Este negocio todavía no publicó sus servicios.</p>
          ) : (
            <ul className="mt-5 grid gap-3">
              {negocio.servicios.map((s) => (
                <li key={s.id} className={`${tarjeta} flex items-center gap-4 p-4 pl-5`}>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[16px] font-semibold text-dock-ink">{s.nombre}</span>
                    <span className="mt-0.5 block text-[14px] tabular-nums text-dock-slate">
                      {s.duracion} min · <span className="font-medium text-dock-ink">{formatCOP(Number(s.precio))}</span>
                    </span>
                  </span>
                  <Link
                    href={`${reservar}?servicio=${s.id}`}
                    aria-label={`Reservar ${s.nombre}`}
                    className={`${botonNegocio} h-10 shrink-0 px-5 text-[14px]`}
                    style={rellenoNegocio}
                  >
                    Reservar
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        {negocio.profesionales.length > 0 && (
          <section aria-labelledby="equipo-titulo" className="mx-auto max-w-3xl px-4 pb-16 pt-14 md:px-8 md:pt-16">
            <h2 id="equipo-titulo" className="text-[28px] font-semibold leading-tight text-dock-ink">
              {L.profesionalPlural}
            </h2>
            <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {negocio.profesionales.map((p) => (
                <li key={p.id} className={`${tarjeta} flex flex-col items-center gap-3 px-3 py-5 text-center`}>
                  <Image
                    src={
                      p.fotoUrl ||
                      `https://ui-avatars.com/api/?name=${encodeURIComponent(p.nombre)}&background=${color.fondo.slice(1)}&color=${color.texto.slice(1)}&size=160`
                    }
                    alt={p.nombre}
                    width={80}
                    height={80}
                    className="h-20 w-20 rounded-full object-cover ring-1 ring-dock-hairline"
                  />
                  <span className="text-[15px] font-medium text-dock-ink">{p.nombre}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>

      <PieNegocio nombre={negocio.nombre} />
      {/* Reserva el alto de la barra fija para que no tape el pie en el celular. */}
      <div aria-hidden="true" className="h-[88px] md:hidden" />

      {/* En el celular la acción principal queda siempre a un toque. */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-dock-hairline bg-white/90 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-sm md:hidden">
        <Link href={reservar} className={`${botonNegocio} h-12 w-full`} style={rellenoNegocio}>
          <CalendarCheck aria-hidden="true" className="h-5 w-5" />
          Reservar ahora
        </Link>
      </div>
    </MundoDock>
  );
}

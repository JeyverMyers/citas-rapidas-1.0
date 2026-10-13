import { notFound } from "next/navigation";
import Link from "next/link";
import { MapPin, Star, Instagram, Clock, ChevronRight, Phone } from "lucide-react";
import { getResumenHorarioNegocio } from "@/lib/availability";
import { prisma } from "@/lib/prisma";
import { formatCOP } from "@/lib/utils";
import Image from "next/image";

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const negocio = await prisma.negocio.findUnique({ where: { slug: params.slug } });
  if (!negocio) return {};
  return {
    title: `${negocio.nombre} — Reserva tu cita`,
    description: `Reserva tu cita en ${negocio.nombre}. ${negocio.direccion ?? ""}`,
  };
}

export default async function NegocioLanding({ params }: { params: { slug: string } }) {
  const negocio = await prisma.negocio.findUnique({
    where: { slug: params.slug },
    include: {
      servicios: { where: { activo: true }, orderBy: { precio: "asc" } },
      profesionales: { where: { activo: true }, orderBy: { nombre: "asc" } },
    },
  });
  if (!negocio) notFound();

  const horario = await getResumenHorarioNegocio(negocio.id);
  const color = negocio.colorPrimario || "#C5A880";

  return (
    <main className="min-h-screen bg-[#0F0F0F] text-[#F4EDE1]">
      {/* ── HERO ─────────────────────────────────────────────── */}
      <section className="relative overflow-hidden">
        {/* Background gradient */}
        <div
          className="absolute inset-0"
          style={{
            background: `radial-gradient(ellipse 80% 60% at 50% 0%, ${color}22 0%, transparent 65%)`,
          }}
        />
        {/* Noise texture overlay */}
        <div className="absolute inset-0 opacity-[0.03]"
          style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='1'/%3E%3C/svg%3E\")" }}
        />

        <div className="relative mx-auto max-w-2xl px-5 pb-20 pt-14">
          {/* Logo / Badge */}
          {negocio.logoUrl ? (
            <Image
              src={negocio.logoUrl}
              alt={negocio.nombre}
              width={64}
              height={64}
              className="mb-6 h-16 w-16 rounded-2xl object-cover"
            />
          ) : (
            <div
              className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl text-2xl font-bold text-[#0F0F0F]"
              style={{ backgroundColor: color }}
            >
              {negocio.nombre.charAt(0).toUpperCase()}
            </div>
          )}

          {/* Rating */}
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-sm backdrop-blur-sm">
            {[1, 2, 3, 4, 5].map((i) => (
              <Star
                key={i}
                className={`h-3.5 w-3.5 ${i <= 4 ? "fill-current" : "fill-none"}`}
                style={{ color }}
              />
            ))}
            <span className="font-semibold" style={{ color }}>4.9</span>
            <span className="text-white/50">· 128 reseñas</span>
          </div>

          {/* Title */}
          <h1
            className="mb-2 font-display text-5xl uppercase leading-[0.95] tracking-tight md:text-7xl"
          >
            {negocio.nombre}
          </h1>

          {/* Meta info */}
          <div className="mb-8 mt-4 flex flex-col gap-2 text-sm text-white/60">
            {negocio.direccion && (
              <p className="flex items-center gap-2">
                <MapPin className="h-4 w-4 shrink-0" style={{ color }} />
                {negocio.direccion}
              </p>
            )}
            <div className="flex items-start gap-2">
              <Clock className="mt-0.5 h-4 w-4 shrink-0" style={{ color }} />
              <div>
                {horario.length === 0 ? (
                  <p>Sin horario de atención publicado</p>
                ) : (
                  horario.map((tramo) => (
                    <p key={tramo.dias}>
                      {tramo.dias} · {tramo.horas}
                    </p>
                  ))
                )}
              </div>
            </div>
            {negocio.whatsapp && (
              <a
                href={`https://wa.me/${negocio.whatsapp.replace(/\D/g, "")}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 hover:text-white transition-colors"
              >
                <Phone className="h-4 w-4 shrink-0" style={{ color }} />
                {negocio.whatsapp}
              </a>
            )}
            {negocio.instagram && (
              <a
                className="flex items-center gap-2 hover:text-white transition-colors"
                href={`https://instagram.com/${negocio.instagram}`}
                target="_blank"
                rel="noreferrer"
              >
                <Instagram className="h-4 w-4 shrink-0" style={{ color }} />
                @{negocio.instagram}
              </a>
            )}
          </div>

          {/* CTA Button */}
          <Link
            href={`/c/${negocio.slug}/reservar`}
            className="group inline-flex w-full items-center justify-center gap-2 rounded-xl px-8 py-4 text-base font-bold text-[#0F0F0F] transition-all hover:scale-[1.02] active:scale-[0.98] md:w-auto"
            style={{ backgroundColor: color }}
          >
            Reservar ahora
            <ChevronRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </section>

      {/* ── SERVICIOS ─────────────────────────────────────────── */}
      <section className="mx-auto max-w-2xl px-5 pb-12">
        <h2 className="mb-6 font-display text-3xl uppercase">Servicios</h2>
        <div className="grid gap-3">
          {negocio.servicios.map((s, idx) => (
            <div
              key={s.id}
              className="group relative flex items-center justify-between overflow-hidden rounded-2xl border border-white/8 bg-[#161616] p-5 transition-all hover:border-white/20 hover:bg-[#1c1c1c]"
            >
              {/* Left accent bar */}
              <div
                className="absolute left-0 top-0 h-full w-1 opacity-0 transition-opacity group-hover:opacity-100"
                style={{ backgroundColor: color }}
              />
              <div className="pl-1">
                <p className="font-display text-xl">{s.nombre}</p>
                <p className="mt-0.5 text-sm text-white/40">{s.duracion} min</p>
              </div>
              <div className="text-right">
                <p className="font-display text-xl" style={{ color }}>
                  {formatCOP(Number(s.precio))}
                </p>
                {idx === 0 && (
                  <span className="text-xs text-white/30">más popular</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── EQUIPO ─────────────────────────────────────────────── */}
      {negocio.profesionales.length > 0 && (
        <section className="mx-auto max-w-2xl px-5 pb-16">
          <h2 className="mb-6 font-display text-3xl uppercase">El equipo</h2>
          <div className="flex flex-wrap gap-4">
            {negocio.profesionales.map((b) => (
              <div key={b.id} className="flex flex-col items-center gap-2">
                <Image
                  src={
                    b.fotoUrl ||
                    `https://ui-avatars.com/api/?name=${encodeURIComponent(b.nombre)}&background=${color.replace("#", "")}&color=0F0F0F&size=128`
                  }
                  alt={b.nombre}
                  width={80}
                  height={80}
                  className="h-20 w-20 rounded-full object-cover ring-2 ring-white/10"
                />
                <p className="text-sm">{b.nombre.split(" ")[0]}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ── FOOTER ──────────────────────────────────────────────── */}
      <footer className="border-t border-white/8 py-8 text-center text-xs text-white/30">
        <p>
          Powered by{" "}
          <span style={{ color }}>Citas Rápidas</span> · SaaS multi-tenant
        </p>
      </footer>
    </main>
  );
}

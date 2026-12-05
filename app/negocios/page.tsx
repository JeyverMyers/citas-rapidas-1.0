import type { Metadata, Viewport } from "next";
import Image from "next/image";
import Link from "next/link";
import type { TipoNegocio } from "@prisma/client";
import { ArrowRight, Search, SearchX, Store } from "lucide-react";
import { campo, pildoraFantasma, pildoraPrimaria, tarjeta } from "@/components/landing/dock/estilos";
import { MundoDock } from "@/components/landing/dock/mundo-dock";
import { NICHOS_DEMO } from "@/components/landing/dock/nichos-demo";
import { ESTADOS_SUSCRIPCION_BLOQUEADOS } from "@/lib/auth";
import { getLabels, TIPO_NEGOCIO_OPCIONES } from "@/lib/nicho";
import { prisma } from "@/lib/prisma";
import { getSiteUrl, jsonLdNegocios, serializarJsonLd } from "@/lib/seo";
import { negocioAtiendePublico } from "@/lib/suscripciones";

const POR_PAGINA = 12;

export const metadata: Metadata = {
  title: "Negocios para reservar — Citas Rápidas",
  description: "Encuentra tu barbería, estudio de uñas, spa o estudio de tatuajes y reserva tu turno en línea.",
  alternates: { canonical: "/negocios" },
  openGraph: {
    title: "Negocios para reservar — Citas Rápidas",
    description: "Encuentra tu negocio y reserva tu turno en línea.",
    type: "website",
    // Un openGraph propio reemplaza el heredado: la imagen de la plataforma va explícita.
    images: "/opengraph-image",
  },
};

export const viewport: Viewport = { themeColor: "#faf9f7" };

type Props = {
  searchParams: Promise<{ tipo?: string; q?: string; pagina?: string }>;
};

function esTipoNegocio(valor: string | undefined): valor is TipoNegocio {
  return TIPO_NEGOCIO_OPCIONES.some((tipo) => tipo === valor);
}

function hrefPagina(pagina: number, tipo: string | undefined, q: string) {
  const params = new URLSearchParams();
  if (tipo) params.set("tipo", tipo);
  if (q) params.set("q", q);
  if (pagina > 1) params.set("pagina", String(pagina));
  const query = params.toString();
  return query ? `/negocios?${query}` : "/negocios";
}

// Sin nicho elegido, el degradado usa el azul neutro del mundo Dock.
const TONO_TODOS = { tono: "#d6e4f1", tonoSuave: "#eef3fb" };

export default async function NegociosPage({ searchParams: sp }: Props) {
  const searchParams = await sp;
  const tipo = esTipoNegocio(searchParams.tipo) ? searchParams.tipo : undefined;
  const q = searchParams.q?.trim().slice(0, 80) ?? "";
  const pagina = Math.max(1, Number.parseInt(searchParams.pagina ?? "1", 10) || 1);

  // Solo campos públicos. El corte por vencimiento depende de la fecha, así que se
  // termina de filtrar en memoria; con muchos negocios habrá que llevarlo a la consulta.
  const candidatos = await prisma.negocio.findMany({
    where: {
      activo: true,
      estadoSuscripcion: { notIn: ESTADOS_SUSCRIPCION_BLOQUEADOS },
      tipoNegocio: tipo,
      nombre: q ? { contains: q, mode: "insensitive" } : undefined,
    },
    orderBy: { nombre: "asc" },
    select: {
      slug: true,
      nombre: true,
      logoUrl: true,
      tipoNegocio: true,
      direccion: true,
      activo: true,
      estadoSuscripcion: true,
      fechaVencimiento: true,
    },
  });
  const negocios = candidatos.filter((negocio) => negocioAtiendePublico(negocio));
  const totalPaginas = Math.max(1, Math.ceil(negocios.length / POR_PAGINA));
  const paginaActual = Math.min(pagina, totalPaginas);
  const visibles = negocios.slice((paginaActual - 1) * POR_PAGINA, paginaActual * POR_PAGINA);
  // serializarJsonLd escapa "<": los nombres los escribe cada negocio.
  const jsonLd = serializarJsonLd(jsonLdNegocios(getSiteUrl(), visibles));
  const tono = tipo ? NICHOS_DEMO[tipo] : TONO_TODOS;
  const conFiltros = Boolean(tipo || q);

  return (
    <MundoDock>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <main id="contenido">
        <section
          aria-labelledby="directorio-titulo"
          className="border-b border-dock-hairline"
          style={{ background: `linear-gradient(180deg, #faf9f7 0%, ${tono.tonoSuave} 55%, ${tono.tono} 100%)` }}
        >
          <div className="mx-auto max-w-[1200px] px-4 pb-12 pt-14 md:px-8 md:pb-16 md:pt-20">
            <h1 id="directorio-titulo" className="max-w-[16ch] text-balance text-[clamp(2.5rem,6vw,4rem)] font-semibold leading-[1.06] text-dock-ink">
              Elige dónde reservar.
            </h1>
            <p className="mt-4 max-w-[48ch] text-lg leading-relaxed text-dock-slate">
              Busca por tipo de negocio o por nombre. Reservas en línea, sin llamar y sin crear cuenta.
            </p>

            {/* Seis opciones no caben en 375 px: en el celular la barra pasa a dos filas en vez de esconder "Otro". */}
            <nav aria-label="Tipo de negocio" className="mt-10 flex w-fit max-w-full flex-wrap gap-1 rounded-[24px] border border-dock-hairline bg-white/80 p-1 sm:flex-nowrap sm:rounded-[48px]">
              {[undefined, ...TIPO_NEGOCIO_OPCIONES].map((opcion) => {
                const activo = opcion === tipo;
                return (
                  <Link
                    key={opcion ?? "todos"}
                    href={hrefPagina(1, opcion, q)}
                    aria-current={activo ? "page" : undefined}
                    className={`shrink-0 rounded-[48px] px-3 py-2 text-[14px] font-medium transition-colors duration-fast sm:px-4 sm:text-[15px] ${
                      activo ? "bg-dock-ink text-white" : "text-dock-ink hover:bg-dock-surface"
                    }`}
                  >
                    {opcion ? NICHOS_DEMO[opcion].pestana : "Todos"}
                  </Link>
                );
              })}
            </nav>

            <form action="/negocios" method="get" role="search" className="mt-4 flex max-w-xl gap-2">
              {tipo && <input type="hidden" name="tipo" value={tipo} />}
              <label className="relative flex-1">
                <span className="sr-only">Nombre del negocio</span>
                <Search aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-dock-slate" />
                <input type="search" name="q" defaultValue={q} placeholder="Nombre del negocio" className={`${campo} rounded-[48px] pl-11`} />
              </label>
              <button type="submit" className={pildoraPrimaria}>
                Buscar
              </button>
            </form>
          </div>
        </section>

        <section aria-label="Resultados" className="mx-auto max-w-[1200px] px-4 py-12 md:px-8 md:py-16">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <p className="text-[15px] text-dock-slate" aria-live="polite">
              <span className="font-semibold tabular-nums text-dock-ink">{negocios.length}</span>{" "}
              {negocios.length === 1 ? "negocio" : "negocios"}
              {tipo ? ` · ${getLabels(tipo).negocioPlural.toLowerCase()}` : ""}
              {q ? ` · “${q}”` : ""}
            </p>
            {conFiltros && (
              <Link href="/negocios" className="text-[15px] font-medium text-dock-cobalt underline-offset-4 hover:underline">
                Quitar filtros
              </Link>
            )}
          </div>

          {visibles.length === 0 ? (
            <div className={`${tarjeta} mt-6 flex flex-col items-start gap-4 p-8 md:p-10`}>
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-dock-lavender text-dock-violet">
                <SearchX aria-hidden="true" className="h-5 w-5" />
              </span>
              <p className="text-[22px] font-semibold text-dock-ink">No encontramos negocios con esa búsqueda.</p>
              <p className="max-w-[48ch] text-[15px] leading-relaxed text-dock-slate">
                Prueba con otro nombre o con otro tipo de negocio. Si buscas uno en particular, puede que todavía no
                reciba reservas en línea.
              </p>
              <Link href="/negocios" className={pildoraFantasma}>
                Ver todos los negocios
              </Link>
            </div>
          ) : (
            <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {visibles.map((negocio) => (
                <li key={negocio.slug}>
                  <TarjetaNegocio negocio={negocio} />
                </li>
              ))}
            </ul>
          )}

          {totalPaginas > 1 && (
            <nav aria-label="Páginas del directorio" className="mt-10 flex items-center justify-between gap-3">
              {paginaActual > 1 ? (
                <Link href={hrefPagina(paginaActual - 1, tipo, q)} className={pildoraFantasma}>
                  Anteriores
                </Link>
              ) : (
                <span />
              )}
              <span className="text-[14px] tabular-nums text-dock-slate">
                Página {paginaActual} de {totalPaginas}
              </span>
              {paginaActual < totalPaginas ? (
                <Link href={hrefPagina(paginaActual + 1, tipo, q)} className={pildoraFantasma}>
                  Siguientes
                </Link>
              ) : (
                <span />
              )}
            </nav>
          )}

          <div className="mt-16 flex flex-col gap-5 rounded-[16px] bg-dock-surface p-6 md:flex-row md:items-center md:justify-between md:p-8">
            <p className="flex items-center gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-dock-ink">
                <Store aria-hidden="true" className="h-5 w-5" />
              </span>
              <span>
                <span className="block text-[18px] font-semibold text-dock-ink">¿Tu negocio no aparece?</span>
                <span className="text-[15px] text-dock-slate">Recibe reservas en tu propia página, con tu nombre y tu color.</span>
              </span>
            </p>
            <Link href="/#pide" className={`${pildoraPrimaria} shrink-0`}>
              Pedir mi página
            </Link>
          </div>
        </section>
      </main>
    </MundoDock>
  );
}

type NegocioPublico = { slug: string; nombre: string; logoUrl: string | null; tipoNegocio: TipoNegocio; direccion: string | null };

function TarjetaNegocio({ negocio }: { negocio: NegocioPublico }) {
  const tono = NICHOS_DEMO[negocio.tipoNegocio];
  return (
    <Link
      href={`/c/${negocio.slug}`}
      className={`${tarjeta} group flex h-full flex-col p-5 transition-[transform,box-shadow] duration-base ease-out hover:-translate-y-0.5 hover:shadow-[0_1px_1px_rgba(0,0,0,0.07),0_20px_20px_-8px_rgba(0,0,0,0.08)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dock-cobalt`}
    >
      <span className="flex items-center gap-4">
        {negocio.logoUrl ? (
          <Image src={negocio.logoUrl} alt="" width={56} height={56} className="h-14 w-14 shrink-0 rounded-[14px] object-cover" />
        ) : (
          <span
            aria-hidden="true"
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[14px] text-[22px] font-semibold"
            style={{ backgroundColor: tono.tonoSuave, color: tono.color }}
          >
            {negocio.nombre.charAt(0).toUpperCase()}
          </span>
        )}
        <span className="min-w-0">
          <span className="block truncate text-[19px] font-semibold leading-tight text-dock-ink">{negocio.nombre}</span>
          <span className="mt-1 block text-[14px] text-dock-slate">{getLabels(negocio.tipoNegocio).negocioSingular}</span>
        </span>
      </span>
      {negocio.direccion && <span className="mt-4 line-clamp-2 text-[14px] leading-relaxed text-dock-slate">{negocio.direccion}</span>}
      <span className="mt-auto flex items-center gap-1.5 pt-5 text-[15px] font-medium text-dock-cobalt">
        Reservar turno
        <ArrowRight aria-hidden="true" className="h-4 w-4 transition-transform duration-fast group-hover:translate-x-0.5" />
      </span>
    </Link>
  );
}

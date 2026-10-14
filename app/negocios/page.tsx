import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import type { TipoNegocio } from "@prisma/client";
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

type Props = {
  searchParams: { tipo?: string; q?: string; pagina?: string };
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

export default async function NegociosPage({ searchParams }: Props) {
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

  return (
    <main className="min-h-screen bg-background text-foreground">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <div className="mx-auto max-w-4xl px-5 py-10 md:px-8 md:py-16">
        <Link href="/" className="font-display text-lg uppercase tracking-wide text-brand">
          Citas Rápidas
        </Link>
        <h1 className="mt-8 text-balance font-display text-4xl uppercase leading-none md:text-6xl">
          Elige dónde reservar
        </h1>

        <form action="/negocios" method="get" className="mt-8 grid gap-3 md:grid-cols-[14rem_1fr_auto]">
          <label className="grid gap-1 text-sm text-muted-foreground">
            Tipo de negocio
            <select
              name="tipo"
              defaultValue={tipo ?? ""}
              className="h-12 rounded-md border border-border-strong bg-surface-1 px-3 text-base text-foreground"
            >
              <option value="">Todos</option>
              {TIPO_NEGOCIO_OPCIONES.map((opcion) => (
                <option key={opcion} value={opcion}>
                  {getLabels(opcion).negocioPlural}
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-1 text-sm text-muted-foreground">
            Nombre
            <input
              type="search"
              name="q"
              defaultValue={q}
              placeholder="Nombre del negocio"
              className="h-12 rounded-md border border-border-strong bg-surface-1 px-3 text-base text-foreground placeholder:text-subtle-foreground"
            />
          </label>
          <button
            type="submit"
            className="h-12 self-end rounded-md bg-brand px-6 font-display text-lg uppercase tracking-wide text-brand-foreground transition-transform duration-fast active:scale-[0.98]"
          >
            Buscar
          </button>
        </form>

        {visibles.length === 0 ? (
          <div className="mt-12 border-t border-dashed border-border-strong pt-8">
            <p className="text-lg">No encontramos negocios con esa búsqueda.</p>
            <p className="mt-2 text-muted-foreground">
              Prueba con otro nombre o{" "}
              <Link href="/negocios" className="text-brand underline underline-offset-4">
                mira todos los negocios
              </Link>
              .
            </p>
          </div>
        ) : (
          <ul className="mt-12 border-t border-dashed border-border-strong">
            {visibles.map((negocio) => (
              <li key={negocio.slug} className="border-b border-border">
                <Link
                  href={`/c/${negocio.slug}`}
                  className="group grid grid-cols-[3.5rem_1fr] items-center gap-4 py-5 transition-colors duration-fast hover:bg-surface-1 md:grid-cols-[3.5rem_1fr_auto] md:px-3"
                >
                  {negocio.logoUrl ? (
                    <Image
                      src={negocio.logoUrl}
                      alt=""
                      width={56}
                      height={56}
                      className="h-14 w-14 rounded-md object-cover"
                    />
                  ) : (
                    <span
                      aria-hidden="true"
                      className="flex h-14 w-14 items-center justify-center rounded-md bg-surface-3 font-display text-2xl text-brand"
                    >
                      {negocio.nombre.charAt(0).toUpperCase()}
                    </span>
                  )}
                  <span>
                    <span className="block font-display text-2xl uppercase leading-tight">{negocio.nombre}</span>
                    <span className="block text-sm text-muted-foreground">
                      {getLabels(negocio.tipoNegocio).negocioSingular}
                      {negocio.direccion ? ` · ${negocio.direccion}` : ""}
                    </span>
                  </span>
                  <span className="col-start-2 text-sm font-semibold text-brand underline-offset-4 group-hover:underline md:col-start-3">
                    Reservar turno
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}

        {totalPaginas > 1 && (
          <nav aria-label="Páginas del directorio" className="mt-8 flex items-center justify-between text-sm">
            {paginaActual > 1 ? (
              <Link href={hrefPagina(paginaActual - 1, tipo, q)} className="text-brand underline underline-offset-4">
                Anteriores
              </Link>
            ) : (
              <span />
            )}
            <span className="text-muted-foreground">
              Página {paginaActual} de {totalPaginas}
            </span>
            {paginaActual < totalPaginas ? (
              <Link href={hrefPagina(paginaActual + 1, tipo, q)} className="text-brand underline underline-offset-4">
                Siguientes
              </Link>
            ) : (
              <span />
            )}
          </nav>
        )}
      </div>
    </main>
  );
}

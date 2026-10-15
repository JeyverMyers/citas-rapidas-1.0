export const dynamic = 'force-dynamic';
export const revalidate = 0;
import type { Metadata } from "next";
import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { ContactoForm } from "@/components/landing/contacto-form";
import { TurnoReverso } from "@/components/landing/turno-reverso";
import { getLabels, TIPO_NEGOCIO_OPCIONES } from "@/lib/nicho";
import { prisma } from "@/lib/prisma";
import { getSiteUrl, jsonLdLanding, serializarJsonLd } from "@/lib/seo";
import { enlaceWhatsappPlataforma, formatCOP } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Citas Rápidas — Reserva tu turno o recibe reservas en tu negocio",
  description:
    "Saca tu cita en barberías, estudios de uñas, spas y más, sin llamar a nadie. Si tienes un negocio, recibe reservas en tu propia página.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "Citas Rápidas",
    description: "Tu próxima cita, sin llamar a nadie. Reservas en línea para negocios que trabajan con turnos.",
    type: "website",
    locale: "es_CO",
  },
};

const PASOS = [
  { titulo: "Servicio", detalle: "Eliges qué te vas a hacer y ves cuánto dura y cuánto cuesta." },
  { titulo: "Profesional", detalle: "Escoges con quién, o cualquiera que esté disponible." },
  { titulo: "Día y hora", detalle: "Solo aparecen los horarios que de verdad están libres." },
  { titulo: "Tus datos", detalle: "Nombre y WhatsApp. El negocio recibe tu turno al momento." },
];

const INCLUYE = [
  { titulo: "Tu página de reservas", detalle: "Con el nombre, el logo y el color de tu negocio. Citas Rápidas solo aparece al pie." },
  { titulo: "Agenda", detalle: "Cada reserva entra sola. Confirmas, completas o cancelas desde el celular." },
  { titulo: "Profesionales y servicios", detalle: "Quién atiende qué, cuánto dura y cuánto cuesta." },
  { titulo: "Horarios", detalle: "Los días y horas que abres. Fuera de eso nadie puede reservar." },
  { titulo: "Clientes", detalle: "Quién ha venido, cuántas veces y cuándo fue la última." },
  { titulo: "Finanzas básicas", detalle: "Lo que entra por tus citas, sin hojas de cálculo." },
];

const boton =
  "inline-flex h-12 items-center justify-center rounded-md px-6 font-display text-lg uppercase tracking-wide transition-transform duration-fast active:scale-[0.98]";
const renglon =
  "h-12 w-full border-0 border-b border-border-strong bg-transparent px-0 text-base text-foreground placeholder:text-subtle-foreground focus-visible:border-brand focus-visible:outline-none";

// Línea de corte del turno: vertical en escritorio, horizontal en el celular, con sus dos muescas.
function Corte() {
  const muesca = "absolute h-6 w-6 rounded-full bg-background";
  return (
    <div aria-hidden="true" className="relative border-t border-dashed border-border-strong md:border-l md:border-t-0">
      <span className={`${muesca} -left-3 -top-3 md:-left-3 md:-top-3`} />
      <span className={`${muesca} -right-3 -top-3 md:-bottom-3 md:-left-3 md:right-auto md:top-auto`} />
    </div>
  );
}

export default async function HomePage() {
  const plan = await prisma.planSuscripcion.findFirst({ where: { activo: true }, orderBy: { precio: "asc" } });
  const precio = plan ? formatCOP(Number(plan.precio)) : null;
  // Sin NEXT_PUBLIC_WHATSAPP_PLATFORM no se muestra el enlace (mejor nada que un WhatsApp roto).
  const whatsapp = enlaceWhatsappPlataforma();
  const jsonLd = jsonLdLanding(getSiteUrl(), plan ? { precio: Number(plan.precio), duracionDias: plan.duracionDias } : null);

  return (
    <main className="min-h-screen bg-background text-foreground">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializarJsonLd(jsonLd) }} />
      {/* D-86: primer elemento enfocable; solo se ve al recibir el foco. */}
      <a
        href="#turno"
        className="sr-only rounded-md bg-brand text-sm font-semibold text-brand-foreground focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:px-4 focus:py-3"
      >
        Saltar al contenido
      </a>
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-5 md:px-8">
        <Link href="/" className="font-display text-xl uppercase tracking-wide text-brand">
          Citas Rápidas
        </Link>
        <nav aria-label="Principal" className="flex items-center gap-5 text-sm">
          <a href="#para-negocios" className="hidden underline-offset-4 hover:underline sm:inline">
            Para negocios
          </a>
          <a href="#precio" className="hidden underline-offset-4 hover:underline sm:inline">
            Precio
          </a>
          <Link href="/login" className="underline-offset-4 hover:underline">
            Entrar
          </Link>
        </nav>
      </header>

      {/* El turno: cuerpo para quien reserva, talón para quien tiene un negocio. */}
      <section id="turno" tabIndex={-1} className="mx-auto max-w-6xl px-5 pb-16 pt-4 focus:outline-none md:px-8 md:pb-28 md:pt-8">
        <div className="grid overflow-hidden rounded-xl border border-border-strong bg-surface-2 shadow-3 md:grid-cols-[minmax(0,2fr)_auto_minmax(0,1fr)]">
          <div className="flex flex-col p-6 md:p-12">
            <h1 className="text-balance font-display text-[clamp(2.75rem,7.5vw,5.75rem)] uppercase leading-[0.92]">
              Tu próxima cita, sin llamar a nadie
            </h1>
            <p className="mt-5 max-w-[46ch] text-lg text-muted-foreground">
              Busca el negocio, elige servicio y hora desde el celular. Cuatro pasos y el turno es tuyo.
            </p>
            <form action="/negocios" method="get" className="mt-8 grid max-w-xl gap-5">
              <label className="grid gap-1 text-sm text-muted-foreground">
                ¿Qué buscas?
                <select name="tipo" defaultValue="" className={renglon}>
                  <option value="">Cualquier negocio</option>
                  {TIPO_NEGOCIO_OPCIONES.map((tipo) => (
                    <option key={tipo} value={tipo}>
                      {getLabels(tipo).negocioPlural}
                    </option>
                  ))}
                </select>
              </label>
              <label className="grid gap-1 text-sm text-muted-foreground">
                ¿Dónde?
                <input type="search" name="q" placeholder="Nombre del negocio (opcional)" className={renglon} />
              </label>
              <button type="submit" className={`${boton} mt-2 w-full bg-brand text-brand-foreground sm:w-fit`}>
                Buscar turno
              </button>
            </form>
            <p className="mt-10 font-display text-sm uppercase tracking-[0.2em] text-subtle-foreground md:mt-auto md:pt-10">
              Turno N.º 0001
            </p>
          </div>

          <Corte />

          <aside aria-labelledby="talon-titulo" className="flex flex-col gap-6 p-6 md:p-10">
            <h2 id="talon-titulo" className="font-display text-3xl uppercase leading-none">
              Para tu negocio
            </h2>
            {precio && plan && (
              <p>
                <span className="block font-display text-6xl leading-none text-brand">{precio}</span>
                <span className="mt-2 block text-sm text-muted-foreground">
                  cada {plan.duracionDias} días · acceso completo
                </span>
              </p>
            )}
            <p className="text-muted-foreground">
              Tu página de reservas con tu nombre y tu color, y un panel para manejar la agenda.
            </p>
            <a href="#contacto" className={`${boton} border border-brand text-brand md:mt-auto`}>
              Quiero mi página
            </a>
          </aside>
        </div>
      </section>

      {/* El reverso: lo que ve el negocio. */}
      <section className="mx-auto grid max-w-6xl gap-10 px-5 pb-20 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:items-center md:gap-16 md:px-8 md:pb-32">
        <div>
          <h2 className="text-balance font-display text-4xl uppercase leading-none md:text-6xl">
            El mismo turno, del otro lado
          </h2>
          <p className="mt-5 max-w-[44ch] text-lg text-muted-foreground">
            Lo que el cliente reservó aparece en la agenda del negocio. Nadie tuvo que contestar el teléfono ni
            revisar el chat.
          </p>
        </div>
        <TurnoReverso />
      </section>

      {/* Los cuatro pasos de la reserva: una tira de talones, en orden. */}
      <section className="mx-auto max-w-6xl px-5 pb-20 md:px-8 md:pb-32">
        <h2 className="max-w-[18ch] text-balance font-display text-4xl uppercase leading-none md:text-6xl">
          Cuatro pasos y el turno es tuyo
        </h2>
        <ol className="mt-10 grid rounded-xl border border-border-strong bg-surface-1 md:grid-cols-4">
          {PASOS.map((paso, index) => (
            <li
              key={paso.titulo}
              className="border-b border-dashed border-border-strong p-6 last:border-b-0 md:border-b-0 md:border-r md:p-8 md:last:border-r-0"
            >
              <span className="font-display text-5xl leading-none text-brand">{index + 1}</span>
              <h3 className="mt-4 font-display text-2xl uppercase">{paso.titulo}</h3>
              <p className="mt-2 text-muted-foreground">{paso.detalle}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="para-negocios" className="mx-auto grid max-w-6xl gap-10 px-5 pb-20 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-16 md:px-8 md:pb-32">
        <div>
          <h2 className="text-balance font-display text-4xl uppercase leading-none md:text-6xl">
            Lo que recibe tu negocio
          </h2>
          <p className="mt-5 max-w-[44ch] text-lg text-muted-foreground">
            Sirve para cualquier negocio que trabaje con turnos: barberías, estudios de uñas, spas, estudios de
            tatuajes y los que vengan.
          </p>
        </div>
        <dl className="border-t border-border-strong">
          {INCLUYE.map((item) => (
            <div key={item.titulo} className="grid gap-1 border-b border-border py-5 md:grid-cols-[14rem_1fr] md:gap-6">
              <dt className="font-display text-xl uppercase">{item.titulo}</dt>
              <dd className="text-muted-foreground">{item.detalle}</dd>
            </div>
          ))}
        </dl>
      </section>

      {precio && plan && (
        <section id="precio" className="mx-auto max-w-6xl px-5 pb-20 md:px-8 md:pb-32">
          <div className="mx-auto max-w-2xl rounded-xl border border-border-strong bg-surface-2 p-6 md:p-12">
            <h2 className="font-display text-4xl uppercase leading-none md:text-5xl">Un solo plan</h2>
            <p className="mt-6 flex flex-wrap items-baseline gap-x-3">
              <span className="font-display text-7xl leading-none text-brand md:text-8xl">{precio}</span>
              <span className="text-muted-foreground">cada {plan.duracionDias} días</span>
            </p>
            <ul className="mt-8 border-t border-dashed border-border-strong">
              <li className="border-b border-border py-4">Acceso completo. No hay niveles ni funciones bloqueadas.</li>
              <li className="border-b border-border py-4">Los primeros 20 negocios conservan este precio.</li>
              <li className="py-4">Se paga cada mes por Wompi, en pesos.</li>
            </ul>
            <a href="#contacto" className={`${boton} mt-8 w-full bg-brand text-brand-foreground sm:w-fit`}>
              Quiero mi página
            </a>
          </div>
        </section>
      )}

      <section id="contacto" className="mx-auto grid max-w-6xl scroll-mt-8 gap-10 px-5 pb-20 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-16 md:px-8 md:pb-32">
        <div>
          <h2 className="text-balance font-display text-4xl uppercase leading-none md:text-6xl">Pide tu página</h2>
          <p className="mt-5 max-w-[44ch] text-lg text-muted-foreground">
            Déjanos tus datos y te escribimos por WhatsApp. Nosotros creamos tu negocio en la plataforma y te
            entregamos el acceso.
          </p>
          {/* Contacto comercial secundario: un enlace, no un botón flotante que compita con el formulario. */}
          {whatsapp && (
            <div className="mt-10 border-t border-dashed border-border-strong pt-6">
              <p className="text-muted-foreground">¿Prefieres hablar?</p>
              <a
                href={whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Escríbenos por WhatsApp (abre en una pestaña nueva)"
                className={`${boton} mt-3 gap-2 border border-border-strong text-foreground hover:border-brand hover:text-brand`}
              >
                <MessageCircle aria-hidden="true" className="h-5 w-5" />
                Escríbenos por WhatsApp <span aria-hidden="true">→</span>
              </a>
              <p className="mt-3 text-sm text-muted-foreground">Lun-Vie · 9 a. m. a 6 p. m. (Bogotá)</p>
            </div>
          )}
        </div>
        <ContactoForm tipos={TIPO_NEGOCIO_OPCIONES.map((tipo) => ({ valor: tipo, etiqueta: getLabels(tipo).negocioSingular }))} />
      </section>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-8 text-sm text-muted-foreground md:px-8">
          <p className="font-display text-base uppercase tracking-wide text-foreground">Citas Rápidas</p>
          <nav aria-label="Pie de página" className="flex gap-5">
            <Link href="/negocios" className="underline-offset-4 hover:underline">
              Negocios
            </Link>
            <Link href="/login" className="underline-offset-4 hover:underline">
              Entrar al panel
            </Link>
            <Link href="/privacidad" className="underline-offset-4 hover:underline">
              Datos personales
            </Link>
            <Link href="/terminos" className="underline-offset-4 hover:underline">
              Términos
            </Link>
          </nav>
        </div>
      </footer>
    </main>
  );
}

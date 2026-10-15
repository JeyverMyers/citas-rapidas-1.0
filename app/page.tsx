export const dynamic = 'force-dynamic';
export const revalidate = 0;
import type { Metadata, Viewport } from "next";
import { MessageCircle } from "lucide-react";
import { ContactoForm } from "@/components/landing/contacto-form";
import { pildoraFantasma, tituloSeccion } from "@/components/landing/dock/estilos";
import { HeroNichos } from "@/components/landing/dock/hero-nichos";
import { InstalarApp } from "@/components/landing/dock/instalar-app";
import { MundoDock } from "@/components/landing/dock/mundo-dock";
import { CtaFinal, SobreNosotros } from "@/components/landing/dock/secciones-cierre";
import { ComoFunciona, Multiproposito, ParaNegocios } from "@/components/landing/dock/secciones-producto";
import { getLabels, TIPO_NEGOCIO_OPCIONES } from "@/lib/nicho";
import { prisma } from "@/lib/prisma";
import { getSiteUrl, jsonLdLanding, serializarJsonLd } from "@/lib/seo";
import { enlaceWhatsappPlataforma, formatCOP } from "@/lib/utils";

// D-56: la landing estrena el mundo Dock (papel crema, cobalto, una sola sans). El panel conserva
// el tema oscuro; los tokens claros viven en `.mundo-dock` (app/globals.css) vía <MundoDock>.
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

export const viewport: Viewport = { themeColor: "#faf9f7" };

export default async function HomePage() {
  const plan = await prisma.planSuscripcion.findFirst({ where: { activo: true }, orderBy: { precio: "asc" } });
  // Sin NEXT_PUBLIC_WHATSAPP_PLATFORM no se muestra el enlace (mejor nada que un WhatsApp roto).
  const whatsapp = enlaceWhatsappPlataforma();
  const jsonLd = jsonLdLanding(getSiteUrl(), plan ? { precio: Number(plan.precio), duracionDias: plan.duracionDias } : null);
  const tipos = TIPO_NEGOCIO_OPCIONES.map((tipo) => ({ valor: tipo, etiqueta: getLabels(tipo).negocioSingular }));

  return (
    <MundoDock saltarA="#inicio">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializarJsonLd(jsonLd) }} />
      <main>
        <HeroNichos />
        <ParaNegocios plan={plan ? { precio: formatCOP(Number(plan.precio)), duracionDias: plan.duracionDias } : null} />
        <ComoFunciona />
        <Multiproposito />

        <section id="instalar" aria-labelledby="instalar-titulo" className="scroll-mt-20 pb-20 md:pb-28">
          <div className="mx-auto max-w-[1200px] px-4 md:px-8">
            <h2 id="instalar-titulo" className={tituloSeccion}>
              Llévala en el celular, como una app.
            </h2>
            <p className="mb-10 mt-5 max-w-[52ch] text-lg leading-relaxed text-dock-slate">
              Para reservar o para manejar tu negocio. Se instala desde el navegador: sin tiendas y sin
              ocupar casi espacio.
            </p>
            <InstalarApp />
          </div>
        </section>

        <section id="pide" aria-labelledby="pide-titulo" className="scroll-mt-20 border-t border-dock-hairline bg-dock-surface py-20 md:py-28">
          <div className="mx-auto max-w-[1200px] px-4 md:px-8">
            <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
              <div>
                <h2 id="pide-titulo" className={tituloSeccion}>
                  Pide tu página.
                </h2>
                <p className="mt-5 max-w-[48ch] text-lg leading-relaxed text-dock-slate">
                  Escribe el nombre de tu negocio y mira cómo queda. Te escribimos por WhatsApp, la creamos
                  contigo y te entregamos el acceso.
                </p>
              </div>
              {whatsapp && (
                <a
                  href={whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Prefiero hablar por WhatsApp (abre en una pestaña nueva)"
                  className={`${pildoraFantasma} shrink-0`}
                >
                  <MessageCircle aria-hidden="true" className="h-4 w-4 text-dock-forest" />
                  Prefiero hablar por WhatsApp
                </a>
              )}
            </div>
            <div className="mt-10">
              <ContactoForm tipos={tipos} />
            </div>
          </div>
        </section>

        <SobreNosotros />
        <CtaFinal />
      </main>
    </MundoDock>
  );
}

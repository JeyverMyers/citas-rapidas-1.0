import Image from "next/image";
import Link from "next/link";
import type { TipoNegocio } from "@prisma/client";
import { CalendarClock, LockKeyhole, MessageCircle } from "lucide-react";
import { getLabels } from "@/lib/nicho";
import { pildora, tarjeta, tituloSeccion } from "./estilos";
import { NICHOS_DEMO } from "./nichos-demo";

export { pildora };

export function Encabezado() {
  return (
    <header className="sticky top-0 z-40 border-b border-dock-hairline bg-white/90 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-4 md:px-8">
        <Link href="/" className="flex items-center gap-2.5 whitespace-nowrap rounded-[8px] text-[16px] font-semibold text-dock-ink sm:text-[17px]">
          <span aria-hidden="true" className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-dock-ink text-[13px] font-bold text-white">
            CR
          </span>
          Citas Rápidas
        </Link>
        <nav aria-label="Principal" className="hidden items-center gap-1 text-[15px] font-medium text-dock-ink lg:flex">
          {[
            // Absolutos: el encabezado también se usa en /negocios, /login y las páginas legales.
            ["/#negocios", "Para negocios"],
            ["/#como-funciona", "Cómo funciona"],
            ["/#instalar", "Instalar"],
            ["/#nosotros", "Nosotros"],
          ].map(([href, texto]) => (
            <a key={href} href={href} className="rounded-[48px] px-3.5 py-2 hover:bg-dock-surface">
              {texto}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-1 sm:gap-2">
          <Link href="/login" className="whitespace-nowrap rounded-[48px] px-2.5 py-2 text-[15px] font-medium text-dock-ink hover:bg-dock-surface sm:px-3">
            Entrar
          </Link>
          <Link href="/negocios" className={`${pildora} h-10 whitespace-nowrap bg-dock-cobalt px-4 text-white hover:bg-dock-cobalt-deep sm:px-5`}>
            Sacar cita
          </Link>
        </div>
      </div>
    </header>
  );
}

const AGENDA = [
  { hora: "9:00 a. m.", cliente: "Laura M.", servicio: "Corte y barba", estado: "Completada", tono: "bg-[#e6f2ec] text-dock-forest" },
  { hora: "10:30 a. m.", cliente: "Julián R.", servicio: "Corte clásico", estado: "Confirmada", tono: "bg-[#e8f0ff] text-dock-cobalt-deep" },
  { hora: "4:30 p. m.", cliente: "Nueva reserva", servicio: "Perfilado de barba", estado: "Pendiente", tono: "bg-dock-lavender text-dock-violet" },
];

const MAS = ["Tu página con tu nombre, logo y color", "Profesionales y servicios", "Horarios por día", "Clientes y sus visitas", "Finanzas básicas"];

type Plan = { precio: string; duracionDias: number } | null;

export function ParaNegocios({ plan }: { plan: Plan }) {
  return (
    <section id="negocios" aria-labelledby="negocios-titulo" className="scroll-mt-20 py-20 md:py-28">
      <div className="mx-auto max-w-[1200px] px-4 md:px-8">
        <h2 id="negocios-titulo" className={tituloSeccion}>
          Hecho para que no se te escape una cita.
        </h2>
        <p className="mt-5 max-w-[52ch] text-lg leading-relaxed text-dock-slate">
          Tus clientes reservan solos a cualquier hora y tú lo manejas todo desde el celular, entre un
          cliente y otro.
        </p>

        <div className="mt-12 grid gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
          <div className={`${tarjeta} p-6 md:p-8 lg:row-span-2`}>
            <div className="flex items-center justify-between gap-3">
              <p className="flex items-center gap-2 text-[15px] font-semibold text-dock-ink">
                <CalendarClock aria-hidden="true" className="h-5 w-5 text-dock-cobalt" />
                Tu agenda de hoy
              </p>
              <span className="rounded-[100px] bg-dock-lavender px-2.5 py-0.5 text-[12px] font-medium text-dock-violet">Ejemplo</span>
            </div>
            <ul className="mt-6 divide-y divide-dock-hairline">
              {AGENDA.map((cita) => (
                <li key={cita.hora} className="grid grid-cols-[5.5rem_1fr_auto] items-center gap-3 py-4">
                  <span className="text-[15px] font-semibold tabular-nums text-dock-ink">{cita.hora}</span>
                  <span className="min-w-0">
                    <span className="block truncate text-[15px] text-dock-ink">{cita.cliente}</span>
                    <span className="block truncate text-[13px] text-dock-slate">{cita.servicio}</span>
                  </span>
                  <span className={`rounded-[100px] px-2.5 py-1 text-[12px] font-medium ${cita.tono}`}>{cita.estado}</span>
                </li>
              ))}
            </ul>
            <p className="mt-6 border-t border-dock-hairline pt-6 text-[15px] leading-relaxed text-dock-slate">
              Cada reserva entra sola. Confirmas, completas o cancelas con un toque, y el horario se libera
              para otro cliente.
            </p>
          </div>

          <div className={`${tarjeta} p-6 md:p-8`}>
            <LockKeyhole aria-hidden="true" className="h-6 w-6 text-dock-cobalt" />
            <h3 className="mt-4 text-[22px] font-semibold leading-tight text-dock-ink">Sin choques de horario</h3>
            <p className="mt-2 text-[15px] leading-relaxed text-dock-slate">
              Si dos personas eligen la misma hora al mismo tiempo, solo una se queda con el turno. La otra
              ve los horarios que siguen libres.
            </p>
          </div>
          <div className={`${tarjeta} p-6 md:p-8`}>
            <MessageCircle aria-hidden="true" className="h-6 w-6 text-dock-forest" />
            <h3 className="mt-4 text-[22px] font-semibold leading-tight text-dock-ink">Confirmación por WhatsApp</h3>
            <p className="mt-2 text-[15px] leading-relaxed text-dock-slate">
              Al reservar, tu cliente te escribe con la cita lista: servicio, día y hora. Respondes desde tu
              WhatsApp de siempre.
            </p>
          </div>
        </div>

        <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
          <ul className="flex flex-wrap content-start gap-2 rounded-[16px] bg-dock-surface p-6 md:p-8">
            <li className="w-full pb-2 text-[15px] font-semibold text-dock-ink">También incluye</li>
            {MAS.map((item) => (
              <li key={item} className="rounded-[100px] border border-dock-hairline bg-white px-3.5 py-1.5 text-[14px] text-dock-ink">
                {item}
              </li>
            ))}
          </ul>
          {plan && (
            <div id="precio" className={`${tarjeta} flex flex-col p-6 md:p-8`}>
              <p className="text-[15px] font-semibold text-dock-ink">Un solo plan, acceso completo</p>
              <p className="mt-3 flex flex-wrap items-baseline gap-x-2">
                <span className="text-[clamp(2.5rem,5vw,3rem)] font-semibold leading-none tabular-nums text-dock-cobalt">{plan.precio}</span>
                <span className="text-[15px] text-dock-slate">cada {plan.duracionDias} días</span>
              </p>
              <p className="mt-3 text-[15px] leading-relaxed text-dock-slate">
                Sin niveles ni funciones bloqueadas. Los primeros 20 negocios conservan este precio. Se paga
                por Wompi, en pesos.
              </p>
              <a href="#pide" className={`${pildora} mt-6 bg-dock-cobalt text-white hover:bg-dock-cobalt-deep sm:w-fit`}>
                Pedir mi página
              </a>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

const PASOS_CLIENTE = [
  ["Servicio", "Ve qué se puede hacer, cuánto dura y cuánto cuesta."],
  ["Profesional", "Escoge con quién, o cualquiera que esté disponible."],
  ["Día y hora", "Solo aparecen los horarios que de verdad están libres."],
  ["Sus datos", "Nombre y WhatsApp, sin crear cuenta. Confirma por WhatsApp."],
];
const PASOS_NEGOCIO = [
  ["La reserva entra a tu agenda", "Con el servicio, el profesional y la hora."],
  ["La manejas desde el celular", "Confirmas, completas o cancelas. El horario se libera solo."],
  ["Conoces a tus clientes", "Quién vino, cuántas veces y cuánto entró por tus citas."],
];

function Pasos({ titulo, pasos, color }: { titulo: string; pasos: string[][]; color: string }) {
  return (
    <div>
      <h3 className="text-[15px] font-semibold text-dock-slate">{titulo}</h3>
      <ol className="mt-5 grid gap-6">
        {pasos.map(([nombre, detalle], i) => (
          <li key={nombre} className="grid grid-cols-[2.25rem_1fr] gap-4">
            <span className={`flex h-9 w-9 items-center justify-center rounded-full text-[14px] font-semibold ${color}`}>{i + 1}</span>
            <span>
              <span className="block text-[18px] font-semibold text-dock-ink">{nombre}</span>
              <span className="mt-1 block text-[15px] leading-relaxed text-dock-slate">{detalle}</span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function ComoFunciona() {
  return (
    <section id="como-funciona" aria-labelledby="como-titulo" className="scroll-mt-20 border-y border-dock-hairline bg-white py-20 md:py-28">
      <div className="mx-auto max-w-[1200px] px-4 md:px-8">
        <h2 id="como-titulo" className={`${tituloSeccion} max-w-[22ch]`}>
          Cuatro pasos de un lado, cero llamadas del otro.
        </h2>
        <div className="mt-12 grid gap-12 md:grid-cols-2 lg:gap-20">
          <Pasos titulo="Tu cliente" pasos={PASOS_CLIENTE} color="bg-[#e8f0ff] text-dock-cobalt-deep" />
          <Pasos titulo="Tu negocio" pasos={PASOS_NEGOCIO} color="bg-[#e6f2ec] text-dock-forest" />
        </div>
      </div>
    </section>
  );
}

const NICHOS_CON_FOTO: Exclude<TipoNegocio, "otro">[] = ["barberia", "unas", "spa", "tatuajes"];

export function Multiproposito() {
  return (
    <section aria-labelledby="nichos-titulo" className="py-20 md:py-28">
      <div className="mx-auto max-w-[1200px] px-4 md:px-8">
        <h2 id="nichos-titulo" className={tituloSeccion}>
          Un mismo sistema, en el idioma de tu negocio.
        </h2>
        <p className="mt-5 max-w-[52ch] text-lg leading-relaxed text-dock-slate">
          El panel llama a cada cosa por su nombre. Cambias logo, color y servicios cuando quieras; la
          agenda funciona igual.
        </p>
        {/* Fotos de ambiente generadas con Masonry (ilustrativas, sin personas identificables). */}
        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {NICHOS_CON_FOTO.map((tipo) => {
            const labels = getLabels(tipo);
            return (
              <li key={tipo} className="group relative overflow-hidden rounded-[20px] bg-dock-ink">
                <Image
                  src={`/landing/nicho-${tipo}.webp`}
                  alt=""
                  width={800}
                  height={1000}
                  sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                  className="aspect-[4/5] h-full w-full object-cover transition-transform duration-slow ease-enter group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-5 pt-16 text-white">
                  <p className="text-[22px] font-semibold leading-tight">{labels.negocioPlural}</p>
                  <p className="mt-1 text-[14px] text-white/85">
                    {labels.profesionalPlural} · {NICHOS_DEMO[tipo].servicios[0].nombre.toLowerCase()}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
        <p className="mt-6 text-[15px] text-dock-slate">¿Tu negocio también trabaja con citas? Funciona igual para cualquier negocio con turnos.</p>
      </div>
    </section>
  );
}

"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import Link from "next/link";
import type { TipoNegocio } from "@prisma/client";
import { ArrowRight, CalendarCheck, Check, MessageCircle } from "lucide-react";
import { NICHOS_DEMO, precioCorto, type NichoDemo } from "./nichos-demo";

const ORDEN: TipoNegocio[] = ["barberia", "unas", "spa", "tatuajes", "otro"];
const HORAS = ["9:00 a. m.", "10:00 a. m.", "11:00 a. m.", "3:00 p. m.", "4:30 p. m.", "6:00 p. m."];
const OCUPADAS = new Set(["10:00 a. m.", "3:00 p. m."]);

const pildora =
  "inline-flex h-12 items-center justify-center gap-2 rounded-[48px] px-6 text-[15px] font-medium transition-colors duration-fast focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dock-cobalt";

function slug(texto: string) {
  return texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

// D-122: el nicho elegido re-tiñe el fondo y re-arma la maqueta. Hover previsualiza, clic fija.
export function HeroNichos() {
  const [fijo, setFijo] = useState<TipoNegocio>("barberia");
  const [vista, setVista] = useState<TipoNegocio | null>(null);
  const pestanas = useRef<(HTMLButtonElement | null)[]>([]);
  const activo = vista ?? fijo;
  const demo = NICHOS_DEMO[activo];

  function moverConTeclado(event: KeyboardEvent<HTMLDivElement>) {
    const actual = ORDEN.indexOf(fijo);
    const destinos: Record<string, number> = {
      ArrowRight: (actual + 1) % ORDEN.length,
      ArrowLeft: (actual - 1 + ORDEN.length) % ORDEN.length,
      Home: 0,
      End: ORDEN.length - 1,
    };
    const siguiente = destinos[event.key];
    if (siguiente === undefined) return;
    event.preventDefault();
    setFijo(ORDEN[siguiente]);
    pestanas.current[siguiente]?.focus();
  }

  return (
    <section id="inicio" aria-labelledby="hero-titulo" className="relative isolate overflow-hidden">
      {/* Un degradado por nicho, apilados: cambiar de nicho solo cruza opacidades. */}
      {ORDEN.map((tipo) => (
        <div
          key={tipo}
          aria-hidden="true"
          className="absolute inset-0 -z-10 transition-opacity duration-slow ease-out"
          style={{
            opacity: tipo === activo ? 1 : 0,
            // Papel crema hasta los botones; el tono del nicho empieza justo arriba de las pestañas
            // (~45 % de la sección en escritorio y en celular).
            background: `linear-gradient(180deg, #faf9f7 0%, #faf9f7 40%, ${NICHOS_DEMO[tipo].tonoSuave} 49%, ${NICHOS_DEMO[tipo].tono} 72%, ${NICHOS_DEMO[tipo].tono} 100%)`,
          }}
        />
      ))}

      <div className="mx-auto max-w-[1200px] px-4 pb-20 pt-12 text-center md:px-8 md:pb-28 md:pt-16">
        <h1
          id="hero-titulo"
          className="mx-auto max-w-[14ch] text-balance text-[clamp(2.75rem,8vw,5.25rem)] font-semibold leading-[1.06] text-dock-ink"
        >
          Tu próxima cita, sin llamar a nadie.
        </h1>
        <p className="mx-auto mt-6 max-w-[40ch] text-lg leading-relaxed text-dock-slate">
          Elige el negocio, el servicio y la hora desde el celular. Cuatro pasos, sin crear cuenta, y
          confirmas por WhatsApp.
        </p>
        <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link href={`/negocios?tipo=${activo}`} className={`${pildora} w-full bg-dock-cobalt text-white hover:bg-dock-cobalt-deep sm:w-auto`}>
            Sacar cita
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
          <a href="#negocios" className={`${pildora} w-full border border-dock-hairline bg-white text-dock-ink hover:border-dock-faint sm:w-auto`}>
            Tengo un negocio
          </a>
        </div>

        <div
          role="tablist"
          aria-label="Tipo de negocio"
          onKeyDown={moverConTeclado}
          onMouseLeave={() => setVista(null)}
          className="mx-auto mt-16 flex w-fit max-w-full gap-1 overflow-x-auto rounded-[48px] border border-dock-hairline bg-white/70 p-1 [scrollbar-width:none] md:mt-12"
        >
          {ORDEN.map((tipo, i) => {
            const seleccionado = tipo === fijo;
            return (
              <button
                key={tipo}
                ref={(el) => {
                  pestanas.current[i] = el;
                }}
                type="button"
                role="tab"
                id={`pestana-${tipo}`}
                aria-selected={seleccionado}
                aria-controls="maqueta-nicho"
                tabIndex={seleccionado ? 0 : -1}
                onClick={() => setFijo(tipo)}
                onMouseEnter={() => setVista(tipo)}
                onFocus={() => setVista(null)}
                className={`shrink-0 rounded-[48px] px-3 py-2 text-[14px] sm:px-4 sm:text-[15px] font-medium transition-colors duration-fast focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dock-cobalt ${
                  seleccionado ? "bg-dock-ink text-white" : tipo === vista ? "bg-dock-surface text-dock-ink" : "text-dock-ink hover:bg-dock-surface"
                }`}
              >
                {NICHOS_DEMO[tipo].pestana}
              </button>
            );
          })}
        </div>

        <div id="maqueta-nicho" role="tabpanel" aria-labelledby={`pestana-${fijo}`} className="relative mx-auto mt-8 max-w-[960px] text-left">
          {/* El fundido de entrada solo al fijar un nicho; el hover cambia el contenido sin remontar. */}
          <Maqueta key={fijo} demo={demo} />
        </div>
      </div>
    </section>
  );
}

function Maqueta({ demo }: { demo: NichoDemo }) {
  const servicio = demo.servicios[0];
  const iniciales = demo.negocio
    .split(" ")
    .filter((p) => !["El", "La", "Los", "Las", "de"].includes(p))
    .slice(0, 2)
    .map((p) => p[0])
    .join("");

  return (
    <div className="dock-aparece">
      <div className="overflow-hidden rounded-[16px] border border-dock-hairline bg-white shadow-[0_1px_1px_rgba(0,0,0,0.07),0_20px_20px_-8px_rgba(0,0,0,0.06)]">
        <div className="flex items-center gap-3 border-b border-dock-hairline bg-dock-surface px-4 py-3">
          <span aria-hidden="true" className="flex gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-dock-faint" />
            <span className="h-2.5 w-2.5 rounded-full bg-dock-faint" />
            <span className="h-2.5 w-2.5 rounded-full bg-dock-faint" />
          </span>
          <span className="min-w-0 flex-1 truncate rounded-[48px] bg-white px-3 py-1 text-[13px] text-dock-slate">
            /c/{slug(demo.negocio)}
          </span>
          <span className="rounded-[100px] bg-dock-lavender px-2.5 py-0.5 text-[12px] font-medium text-dock-violet">Ejemplo</span>
        </div>

        <div className="grid gap-6 p-5 md:grid-cols-2 md:gap-8 md:p-8">
          <div>
            <div className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="flex h-11 w-11 items-center justify-center rounded-full text-sm font-semibold text-white"
                style={{ backgroundColor: demo.color }}
              >
                {iniciales}
              </span>
              <div>
                <p className="font-semibold text-dock-ink">{demo.negocio}</p>
                <p className="text-[13px] text-dock-slate">Reserva tu turno · paso 3 de 4</p>
              </div>
            </div>
            <ul className="mt-6 divide-y divide-dock-hairline rounded-[12px] border border-dock-hairline">
              {demo.servicios.map((s, i) => (
                <li key={s.nombre} className="flex items-center justify-between gap-3 px-4 py-3">
                  <span>
                    <span className="block text-[15px] text-dock-ink">{s.nombre}</span>
                    <span className="text-[13px] text-dock-slate">{s.minutos} min</span>
                  </span>
                  <span className="flex items-center gap-2 text-[15px] font-medium tabular-nums text-dock-ink">
                    {precioCorto(s.precio)}
                    {i === 0 && (
                      <span className="flex h-5 w-5 items-center justify-center rounded-full text-white" style={{ backgroundColor: demo.color }}>
                        <Check aria-hidden="true" className="h-3 w-3" />
                      </span>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-[13px] font-medium text-dock-slate">Hoy con {demo.profesional}</p>
            <ul className="mt-3 grid grid-cols-3 gap-2">
              {HORAS.map((hora) => {
                const elegida = hora === demo.hora;
                const ocupada = !elegida && OCUPADAS.has(hora);
                return (
                  <li
                    key={hora}
                    className={`rounded-[48px] border px-2 py-2 text-center text-[13px] ${
                      elegida ? "border-transparent font-semibold text-white" : ocupada ? "border-dock-hairline text-dock-steel line-through" : "border-dock-hairline text-dock-ink"
                    }`}
                    style={elegida ? { backgroundColor: demo.color } : undefined}
                  >
                    {hora}
                  </li>
                );
              })}
            </ul>
            <div className="mt-6 rounded-[12px] bg-dock-surface p-4 text-[14px] text-dock-ink">
              {servicio.nombre} · {servicio.minutos} min · {precioCorto(servicio.precio)}
              <br />
              <span className="text-dock-slate">Hoy, {demo.hora}</span>
            </div>
            <span
              className="mt-4 flex h-11 items-center justify-center gap-2 rounded-[48px] text-[15px] font-medium text-white"
              style={{ backgroundColor: demo.color }}
            >
              <MessageCircle aria-hidden="true" className="h-4 w-4" />
              Confirmar por WhatsApp
            </span>
          </div>
        </div>
      </div>

      {/* El otro lado: la misma cita entra en la agenda del negocio. */}
      <div className="mx-auto mt-4 flex max-w-sm items-start gap-3 rounded-[16px] border border-dock-hairline bg-white p-4 shadow-[0_20px_20px_-8px_rgba(0,0,0,0.08)] md:absolute md:-left-10 md:-top-6 md:mt-0 md:w-72">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#e6f2ec] text-dock-forest">
          <CalendarCheck aria-hidden="true" className="h-4 w-4" />
        </span>
        <span className="text-[14px] leading-snug">
          <span className="block font-semibold text-dock-ink">Nueva reserva en tu agenda</span>
          <span className="text-dock-slate">
            {demo.hora} · {servicio.nombre} con {demo.profesional}
          </span>
        </span>
      </div>
    </div>
  );
}

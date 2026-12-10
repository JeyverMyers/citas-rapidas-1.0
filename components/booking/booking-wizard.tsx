"use client";

import { useMemo, useState } from "react";
import { addDays, format } from "date-fns";
import { es } from "date-fns/locale";
import { toast } from "sonner";
import { ChevronLeft, ChevronRight, Check, Users } from "lucide-react";
import Image from "next/image";
import { CasillaDatos } from "@/components/legal/casilla-datos";
import { colorNegocio } from "@/components/booking/color-negocio";
import { campo, etiquetaCampo, pildora, pildoraFantasma, tarjeta } from "@/components/landing/dock/estilos";
import { cn, extractErrorMessage, formatCOP, formatHora12, whatsappLink } from "@/lib/utils";
import { getLabels } from "@/lib/nicho";
import type { TipoNegocio } from "@prisma/client";

type Servicio = { id: string; nombre: string; duracion: number; precio: number };
type Profesional = { id: string; nombre: string; fotoUrl: string | null };
type Slot = { horaInicio: string; horaFin: string };

const ANY = "any";

// Fase 1.5 (mundo Dock, opción A): el color del negocio es SUPERFICIE (botón, elegido, check) con el texto
// encima elegido por contraste; lo elegido además lleva borde de tinta y check, no depende solo del color.
const opcion = (activa: boolean) =>
  cn(
    "rounded-[16px] border bg-white text-left text-dock-ink transition-colors duration-fast focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dock-cobalt",
    activa ? "border-dock-ink ring-1 ring-dock-ink" : "border-dock-hairline hover:border-dock-faint",
  );

export function BookingWizard({
  negocio,
  tipoNegocio,
  servicios,
  profesionales,
  cargadoEn,
  servicioInicial,
}: {
  negocio: { id: string; slug: string; nombre: string; colorPrimario: string; whatsapp: string | null };
  tipoNegocio: TipoNegocio;
  servicios: Servicio[];
  profesionales: Profesional[];
  /** D-111: instante (ms) en que el servidor sirvió la página; el anti-spam mide desde ahí. */
  cargadoEn: number;
  /** Servicio elegido desde la página del negocio (`?servicio=`), ya validado por el servidor. */
  servicioInicial?: string;
}) {
  const color = colorNegocio(negocio.colorPrimario);
  const relleno = { backgroundColor: color.fondo, color: color.texto };
  const L = getLabels(tipoNegocio);
  const STEPS = ["Servicio", L.profesionalSingular, "Hora", "Confirmar"];
  const [step, setStep] = useState(1);
  const [servicioId, setServicioId] = useState<string>(servicioInicial ?? servicios[0]?.id ?? "");
  const [profesionalId, setProfesionalId] = useState<string>(ANY);
  const [fecha, setFecha] = useState(format(new Date(), "yyyy-MM-dd"));
  const [slots, setSlots] = useState<Slot[]>([]);
  const [hora, setHora] = useState("");
  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState("");
  const [website, setWebsite] = useState("");
  const [aceptaDatos, setAceptaDatos] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const servicio = servicios.find((s) => s.id === servicioId);
  const profesionalSeleccionado = profesionales.find((p) => p.id === profesionalId);
  const days = useMemo(() => Array.from({ length: 14 }, (_, i) => addDays(new Date(), i)), []);

  async function loadSlots(nextFecha = fecha, nextProfesional = profesionalId) {
    if (!servicio) return;
    setLoading(true);
    setSlots([]);
    const qs = new URLSearchParams({
      negocioId: negocio.id,
      fecha: nextFecha,
      duracion: String(servicio.duracion),
      profesionalId: nextProfesional,
      servicioId: servicio.id,
    });
    const res = await fetch(`/api/disponibilidad?${qs.toString()}`);
    const json = (await res.json()) as { slots?: Slot[] };
    setSlots(json.slots ?? []);
    setHora("");
    setLoading(false);
  }

  async function goStep3() {
    setStep(3);
    await loadSlots();
  }

  async function confirmCita(mode: "whatsapp" | "wompi") {
    if (!servicio || !hora) return;
    setLoading(true);
    const res = await fetch("/api/citas", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        negocioId: negocio.id,
        servicioId: servicio.id,
        profesionalId: profesionalId === ANY ? undefined : profesionalId,
        cualquierProfesional: profesionalId === ANY,
        fecha,
        horaInicio: hora,
        nombre,
        telefono,
        website,
        iniciadoEn: cargadoEn,
        aceptaDatos,
        metodoPago: mode === "wompi" ? "wompi" : "efectivo",
      }),
    });
    const cita = await res.json().catch(() => null);
    setLoading(false);
    if (!res.ok) {
      toast.error(extractErrorMessage(cita, "No se pudo crear la cita"));
      return;
    }
    setSubmitted(true);
    const msg = `Hola! Soy *${nombre}*. Acabo de reservar en *${negocio.nombre}*:\n📅 ${fecha} a las ${formatHora12(hora)}\n✂️ ${servicio.nombre}\nRef: ${(cita as { id?: string }).id?.slice(0, 8) ?? ""}`;
    if (mode === "whatsapp") {
      const phone = negocio.whatsapp || telefono;
      window.open(whatsappLink(phone, msg), "_blank");
    } else {
      const wompi = process.env.NEXT_PUBLIC_WOMPI_CHECKOUT_URL ?? "https://checkout.wompi.co/p/";
      window.open(
        `${wompi}?amount-in-cents=${Math.round(servicio.precio * 0.3 * 100)}&currency=COP&reference=${(cita as { id?: string }).id ?? ""}`,
        "_blank",
      );
    }
  }

  const fechaLarga = format(new Date(`${fecha}T12:00:00`), "EEEE d 'de' MMMM", { locale: es });

  if (submitted) {
    return (
      <main id="contenido" className="flex min-h-screen flex-col items-center justify-center gap-6 px-6 text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-full" style={relleno}>
          <Check className="h-10 w-10" strokeWidth={3} aria-hidden="true" />
        </div>
        <h1 className="text-[clamp(2rem,6vw,2.75rem)] font-semibold leading-tight text-dock-ink">¡Tu cita quedó reservada!</h1>
        <p className="max-w-sm text-dock-slate">
          Te esperamos en <strong className="text-dock-ink">{negocio.nombre}</strong> el{" "}
          <strong className="capitalize text-dock-ink">{fechaLarga}</strong> a las{" "}
          <strong className="text-dock-ink">{formatHora12(hora)}</strong>.
        </p>
        <a href={`/c/${negocio.slug}`} className={pildoraFantasma}>
          Volver a {negocio.nombre}
        </a>
      </main>
    );
  }

  return (
    <main id="contenido" className="min-h-screen px-4 py-8 sm:py-12">
      <div className="mx-auto max-w-lg space-y-8">
        <header className="space-y-2">
          <a href={`/c/${negocio.slug}`} className="inline-flex items-center gap-1 text-sm text-dock-slate hover:text-dock-ink">
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            {negocio.nombre}
          </a>
          <h1 className="text-[clamp(2rem,6vw,2.75rem)] font-semibold leading-tight text-dock-ink">Reserva tu cita</h1>
        </header>

        {/* Pasos */}
        <ol className="grid grid-cols-4 gap-2" aria-label="Pasos de la reserva">
          {STEPS.map((label, i) => {
            const n = i + 1;
            const active = step === n;
            const done = step > n;
            return (
              <li key={label} className="flex flex-col items-center gap-1.5" aria-current={active ? "step" : undefined}>
                <span
                  className={cn(
                    "flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold",
                    !active && !done && "border border-dock-hairline bg-white text-dock-slate",
                    done && "bg-dock-ink text-white",
                  )}
                  style={active ? relleno : undefined}
                >
                  {done ? <Check className="h-4 w-4" aria-hidden="true" /> : n}
                </span>
                <span className={cn("text-center text-[11px] leading-tight", active ? "font-semibold text-dock-ink" : "text-dock-slate")}>
                  {label}
                </span>
              </li>
            );
          })}
        </ol>

        {/* ── PASO 1: SERVICIO ──────────────────────────────────── */}
        {step === 1 && (
          <section className="space-y-4" aria-label="Elige el servicio">
            <div className="grid gap-3">
              {servicios.map((s) => {
                const selected = servicioId === s.id;
                return (
                  <button key={s.id} type="button" aria-pressed={selected} onClick={() => setServicioId(s.id)} className={cn(opcion(selected), "p-4")}>
                    <span className="flex items-center justify-between gap-3">
                      <span className="text-lg font-semibold">{s.nombre}</span>
                      <span className="flex items-center gap-2">
                        <span className="font-semibold tabular-nums">{formatCOP(s.precio)}</span>
                        {selected && (
                          <span className="flex h-5 w-5 items-center justify-center rounded-full" style={relleno}>
                            <Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" />
                          </span>
                        )}
                      </span>
                    </span>
                    <span className="mt-1 block text-sm text-dock-slate">{s.duracion} min</span>
                  </button>
                );
              })}
            </div>
            <button type="button" onClick={() => setStep(2)} disabled={!servicioId} className={cn(pildora, "w-full disabled:opacity-50")} style={relleno}>
              Continuar <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </section>
        )}

        {/* ── PASO 2: PROFESIONAL ───────────────────────────────── */}
        {step === 2 && (
          <section className="space-y-4" aria-label={`Elige ${L.profesionalSingular.toLowerCase()}`}>
            <button type="button" aria-pressed={profesionalId === ANY} onClick={() => setProfesionalId(ANY)} className={cn(opcion(profesionalId === ANY), "w-full p-4")}>
              <span className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-3">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-dock-powder text-dock-ink">
                    <Users className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block font-semibold">Cualquier {L.profesionalSingular.toLowerCase()} disponible</span>
                    <span className="block text-sm text-dock-slate">Se asigna automáticamente</span>
                  </span>
                </span>
                {profesionalId === ANY && (
                  <span className="flex h-5 w-5 items-center justify-center rounded-full" style={relleno}>
                    <Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" />
                  </span>
                )}
              </span>
            </button>

            <div className="grid grid-cols-3 gap-3">
              {profesionales.map((b) => {
                const selected = profesionalId === b.id;
                return (
                  <button
                    key={b.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setProfesionalId(b.id)}
                    className={cn(opcion(selected), "relative flex flex-col items-center gap-2 p-3")}
                  >
                    {selected && (
                      <span className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full" style={relleno}>
                        <Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" />
                      </span>
                    )}
                    {b.fotoUrl ? (
                      <Image src={b.fotoUrl} alt="" width={64} height={64} className="h-16 w-16 rounded-full object-cover" />
                    ) : (
                      <span className="flex h-16 w-16 items-center justify-center rounded-full text-xl font-semibold" style={relleno} aria-hidden="true">
                        {b.nombre.trim().charAt(0).toUpperCase()}
                      </span>
                    )}
                    <span className="text-sm font-medium">{b.nombre.split(" ")[0]}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex gap-2">
              <button type="button" onClick={() => setStep(1)} className={pildoraFantasma}>
                <ChevronLeft className="h-4 w-4" aria-hidden="true" /> Atrás
              </button>
              <button type="button" className={cn(pildora, "flex-1")} style={relleno} onClick={goStep3}>
                Continuar <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </section>
        )}

        {/* ── PASO 3: FECHA / HORA ──────────────────────────────── */}
        {step === 3 && (
          <section className="space-y-5" aria-label="Elige día y hora">
            <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2" role="group" aria-label="Día">
              {days.map((d) => {
                const key = format(d, "yyyy-MM-dd");
                const active = fecha === key;
                return (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setFecha(key);
                      void loadSlots(key);
                    }}
                    className={cn(
                      "min-w-[64px] rounded-[14px] border px-2 py-2.5 text-center transition-colors duration-fast focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dock-cobalt",
                      active ? "border-transparent" : "border-dock-hairline bg-white text-dock-ink hover:border-dock-faint",
                    )}
                    style={active ? relleno : undefined}
                  >
                    <span className="block text-xs capitalize opacity-80">{format(d, "EEE", { locale: es })}</span>
                    <span className="block text-xl font-semibold tabular-nums">{format(d, "d")}</span>
                  </button>
                );
              })}
            </div>

            <div aria-live="polite">
              {loading && (
                <div className="flex justify-center py-8">
                  <span className="h-6 w-6 animate-spin rounded-full border-2 border-dock-hairline border-t-dock-ink" aria-label="Cargando horarios" />
                </div>
              )}
              {!loading && slots.length === 0 && <p className="py-8 text-center text-dock-slate">No hay horarios disponibles este día. Prueba con otro.</p>}
              {!loading && slots.length > 0 && (
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-4" role="group" aria-label="Hora">
                  {slots.map((s) => {
                    const active = hora === s.horaInicio;
                    return (
                      <button
                        key={s.horaInicio}
                        type="button"
                        aria-pressed={active}
                        onClick={() => {
                          setHora(s.horaInicio);
                          if (profesionalId !== ANY && servicio) {
                            const qs = new URLSearchParams({
                              negocioId: negocio.id,
                              profesionalId,
                              fecha,
                              servicioId: servicio.id,
                              hold: "true",
                              slot: s.horaInicio,
                            });
                            void fetch(`/api/disponibilidad?${qs.toString()}`);
                          }
                        }}
                        className={cn(
                          "rounded-[12px] border py-3 text-sm font-medium tabular-nums transition-colors duration-fast focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dock-cobalt",
                          active ? "border-transparent" : "border-dock-hairline bg-white text-dock-ink hover:border-dock-faint",
                        )}
                        style={active ? relleno : undefined}
                      >
                        {formatHora12(s.horaInicio)}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="flex gap-2">
              <button type="button" onClick={() => setStep(2)} className={pildoraFantasma}>
                <ChevronLeft className="h-4 w-4" aria-hidden="true" /> Atrás
              </button>
              <button type="button" className={cn(pildora, "flex-1 disabled:opacity-50")} style={relleno} disabled={!hora} onClick={() => setStep(4)}>
                Continuar <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </section>
        )}

        {/* ── PASO 4: DATOS + RESUMEN ───────────────────────────── */}
        {step === 4 && servicio && (
          <section className="space-y-6" aria-label="Confirma tu reserva">
            <div className={cn(tarjeta, "space-y-3 p-5 text-sm")}>
              <h2 className="text-lg font-semibold text-dock-ink">Resumen</h2>
              <dl className="grid grid-cols-2 gap-y-2 text-dock-slate">
                <dt>Servicio</dt>
                <dd className="text-right text-dock-ink">{servicio.nombre}</dd>
                <dt>Duración</dt>
                <dd className="text-right text-dock-ink">{servicio.duracion} min</dd>
                <dt>{L.profesionalSingular}</dt>
                <dd className="text-right text-dock-ink">{profesionalSeleccionado?.nombre ?? "Cualquiera disponible"}</dd>
                <dt>Fecha</dt>
                <dd className="text-right capitalize text-dock-ink">{fechaLarga}</dd>
                <dt>Hora</dt>
                <dd className="text-right text-dock-ink">{formatHora12(hora)}</dd>
                <dt className="border-t border-dock-hairline pt-3 font-semibold text-dock-ink">Total</dt>
                <dd className="border-t border-dock-hairline pt-3 text-right font-semibold tabular-nums text-dock-ink">{formatCOP(servicio.precio)}</dd>
              </dl>
            </div>

            <div className="space-y-4">
              <label htmlFor="nombre-cliente" className={etiquetaCampo}>
                Tu nombre
                <input id="nombre-cliente" className={campo} placeholder="Ej: Juan Pérez" autoComplete="name" value={nombre} onChange={(e) => setNombre(e.target.value)} required />
              </label>
              <label htmlFor="whatsapp-cliente" className={etiquetaCampo}>
                WhatsApp
                <input
                  id="whatsapp-cliente"
                  className={campo}
                  placeholder="Ej: 3001234567"
                  inputMode="tel"
                  autoComplete="tel"
                  value={telefono}
                  onChange={(e) => setTelefono(e.target.value)}
                  required
                />
              </label>
              {/* D-111: señuelo para bots. Fuera de pantalla (no display:none) y fuera del orden de tabulación. */}
              <div aria-hidden="true" style={{ position: "absolute", left: "-9999px", top: "-9999px", width: 1, height: 1, overflow: "hidden" }}>
                <label htmlFor="website-cliente">Sitio web</label>
                <input
                  id="website-cliente"
                  type="text"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </div>
            </div>

            <CasillaDatos
              id="acepta-datos"
              checked={aceptaDatos}
              onChange={(e) => setAceptaDatos(e.target.checked)}
              finalidad={`Autorizo a ${negocio.nombre} a tratar mis datos para gestionar mi cita y escribirme por WhatsApp`}
            />

            <div className="space-y-2">
              <button
                type="button"
                className={cn(pildora, "w-full disabled:opacity-50")}
                style={relleno}
                disabled={loading || !nombre || !telefono || !aceptaDatos}
                onClick={() => void confirmCita("whatsapp")}
              >
                <Check className="h-4 w-4" aria-hidden="true" /> Confirmar por WhatsApp
              </button>
              {/* D-66: el botón de abono con Wompi vuelve en la Fase 7.2, con checkout firmado en el servidor. */}
              <button type="button" className={cn(pildoraFantasma, "w-full")} onClick={() => setStep(3)}>
                <ChevronLeft className="h-4 w-4" aria-hidden="true" /> Atrás
              </button>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}

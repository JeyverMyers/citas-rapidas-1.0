"use client";

import { useMemo, useState } from "react";
import { addDays, format } from "date-fns";
import { es } from "date-fns/locale";
import { toast } from "sonner";
import { ChevronLeft, ChevronRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CasillaDatos } from "@/components/legal/casilla-datos";
import { extractErrorMessage, formatCOP, formatHora12, whatsappLink } from "@/lib/utils";
import { getLabels } from "@/lib/nicho";
import type { TipoNegocio } from "@prisma/client";
import Image from "next/image";

type Servicio = { id: string; nombre: string; duracion: number; precio: number };
type Profesional = { id: string; nombre: string; fotoUrl: string | null };
type Slot = { horaInicio: string; horaFin: string };

const ANY = "any";

export function BookingWizard({
  negocio,
  tipoNegocio,
  servicios,
  profesionales,
  cargadoEn,
}: {
  negocio: { id: string; slug: string; nombre: string; colorPrimario: string; whatsapp: string | null };
  tipoNegocio: TipoNegocio;
  servicios: Servicio[];
  profesionales: Profesional[];
  /** D-111: instante (ms) en que el servidor sirvió la página; el anti-spam mide desde ahí. */
  cargadoEn: number;
}) {
  const color = negocio.colorPrimario || "#C5A880";
  const L = getLabels(tipoNegocio);
  const STEPS = ["Servicio", L.profesionalSingular, "Hora", "Confirmar"];
  const [step, setStep] = useState(1);
  const [servicioId, setServicioId] = useState<string>(servicios[0]?.id ?? "");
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

  if (submitted) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-[#0F0F0F] px-6 text-center text-[#F4EDE1]">
        <div
          className="flex h-20 w-20 items-center justify-center rounded-full"
          style={{ backgroundColor: color }}
        >
          <Check className="h-10 w-10 text-[#0F0F0F]" strokeWidth={3} />
        </div>
        <h1 className="font-display text-4xl uppercase">¡Listo!</h1>
        <p className="max-w-xs text-white/60">
          Tu cita fue registrada. Te esperamos el <strong>{fecha}</strong> a las <strong>{formatHora12(hora)}</strong>.
        </p>
        <a
          href={`/c/${negocio.slug}`}
          className="rounded-xl px-6 py-3 text-sm font-semibold text-[#0F0F0F]"
          style={{ backgroundColor: color }}
        >
          Volver al inicio
        </a>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#0F0F0F] px-4 py-8 text-[#F4EDE1]">
      <div className="mx-auto max-w-lg space-y-6">
        {/* Header */}
        <div>
          <p className="text-xs uppercase tracking-[0.3em]" style={{ color }}>
            {negocio.nombre}
          </p>
          <h1 className="font-display text-4xl uppercase">Reservar</h1>
        </div>

        {/* Stepper */}
        <div className="grid grid-cols-4 gap-1">
          {STEPS.map((label, i) => {
            const n = i + 1;
            const active = step === n;
            const done = step > n;
            return (
              <div key={label} className="flex flex-col items-center gap-1">
                <div
                  className="flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition-all"
                  style={{
                    backgroundColor: active ? color : done ? `${color}33` : "rgba(255,255,255,0.08)",
                    color: active ? "#0F0F0F" : done ? color : "rgba(255,255,255,0.4)",
                    border: done ? `1px solid ${color}44` : "1px solid transparent",
                  }}
                >
                  {done ? <Check className="h-4 w-4" /> : n}
                </div>
                <p
                  className="text-center text-[10px] leading-tight"
                  style={{ color: active ? color : "rgba(255,255,255,0.35)" }}
                >
                  {label}
                </p>
              </div>
            );
          })}
        </div>

        {/* ── STEP 1: SERVICIO ──────────────────────────────────── */}
        {step === 1 && (
          <div className="space-y-4">
            <div className="grid gap-3">
              {servicios.map((s) => {
                const selected = servicioId === s.id;
                return (
                  <button
                    key={s.id}
                    onClick={() => setServicioId(s.id)}
                    className="rounded-2xl border p-4 text-left transition-all"
                    style={{
                      borderColor: selected ? color : "rgba(255,255,255,0.08)",
                      backgroundColor: selected ? `${color}12` : "#161616",
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <p className="font-display text-2xl">{s.nombre}</p>
                      <div className="flex items-center gap-2">
                        <p className="font-semibold" style={{ color }}>
                          {formatCOP(s.precio)}
                        </p>
                        {selected && (
                          <div
                            className="flex h-5 w-5 items-center justify-center rounded-full"
                            style={{ backgroundColor: color }}
                          >
                            <Check className="h-3 w-3 text-[#0F0F0F]" strokeWidth={3} />
                          </div>
                        )}
                      </div>
                    </div>
                    <p className="mt-1 text-sm text-subtle-foreground">{s.duracion} min</p>
                  </button>
                );
              })}
            </div>
            <Button
              onClick={() => setStep(2)}
              disabled={!servicioId}
              className="w-full font-bold text-[#0F0F0F]"
              style={{ backgroundColor: color }}
            >
              Continuar
              <ChevronRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        )}

        {/* ── STEP 2: BARBERO ────────────────────────────────────── */}
        {step === 2 && (
          <div className="space-y-4">
            <button
              onClick={() => setProfesionalId(ANY)}
              className="w-full rounded-2xl border p-4 text-left transition-all"
              style={{
                borderColor: profesionalId === ANY ? color : "rgba(255,255,255,0.08)",
                backgroundColor: profesionalId === ANY ? `${color}12` : "#161616",
              }}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white/10 text-2xl">
                    ✂️
                  </div>
                  <div>
                    <p className="font-medium">
                      Cualquier {L.profesionalSingular.toLowerCase()} disponible
                    </p>
                    <p className="text-sm text-subtle-foreground">Se asigna automáticamente</p>
                  </div>
                </div>
                {profesionalId === ANY && (
                  <div className="flex h-5 w-5 items-center justify-center rounded-full" style={{ backgroundColor: color }}>
                    <Check className="h-3 w-3 text-[#0F0F0F]" strokeWidth={3} />
                  </div>
                )}
              </div>
            </button>

            <div className="grid grid-cols-3 gap-3">
              {profesionales.map((b) => {
                const selected = profesionalId === b.id;
                return (
                  <button
                    key={b.id}
                    onClick={() => setProfesionalId(b.id)}
                    className="relative flex flex-col items-center gap-2 rounded-2xl border p-3 transition-all"
                    style={{
                      borderColor: selected ? color : "rgba(255,255,255,0.08)",
                      backgroundColor: selected ? `${color}12` : "#161616",
                    }}
                  >
                    {selected && (
                      <div
                        className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full"
                        style={{ backgroundColor: color }}
                      >
                        <Check className="h-3 w-3 text-[#0F0F0F]" strokeWidth={3} />
                      </div>
                    )}
                    <Image
                      src={
                        b.fotoUrl ||
                        `https://ui-avatars.com/api/?name=${encodeURIComponent(b.nombre)}&background=${color.replace("#", "")}&color=0F0F0F&size=128`
                      }
                      alt={b.nombre}
                      width={64}
                      height={64}
                      className="h-16 w-16 rounded-full object-cover"
                    />
                    <span className="text-xs">{b.nombre.split(" ")[0]}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setStep(1)} className="gap-1">
                <ChevronLeft className="h-4 w-4" /> Atrás
              </Button>
              <Button
                className="flex-1 font-bold text-[#0F0F0F]"
                style={{ backgroundColor: color }}
                onClick={goStep3}
              >
                Continuar <ChevronRight className="ml-1 h-4 w-4" />
              </Button>
            </div>
          </div>
        )}

        {/* ── STEP 3: FECHA / HORA ───────────────────────────────── */}
        {step === 3 && (
          <div className="space-y-5">
            {/* Day selector */}
            <div className="flex gap-2 overflow-x-auto pb-2">
              {days.map((d) => {
                const key = format(d, "yyyy-MM-dd");
                const active = fecha === key;
                return (
                  <button
                    key={key}
                    onClick={() => {
                      setFecha(key);
                      void loadSlots(key);
                    }}
                    className="min-w-[64px] rounded-xl border px-2 py-2.5 text-center text-sm transition-all"
                    style={{
                      borderColor: active ? color : "rgba(255,255,255,0.08)",
                      backgroundColor: active ? color : "#161616",
                      color: active ? "#0F0F0F" : undefined,
                    }}
                  >
                    <div className="capitalize text-xs opacity-70">
                      {format(d, "EEE", { locale: es })}
                    </div>
                    <div className="font-display text-xl font-bold">
                      {format(d, "d")}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Time grid */}
            <div>
              {loading && (
                <div className="flex justify-center py-8">
                  <div className="h-6 w-6 animate-spin rounded-full border-2 border-white/20" style={{ borderTopColor: color }} />
                </div>
              )}
              {!loading && slots.length === 0 && (
                <p className="py-8 text-center text-subtle-foreground">
                  Sin horarios disponibles para este día
                </p>
              )}
              {!loading && slots.length > 0 && (
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                  {slots.map((s) => {
                    const active = hora === s.horaInicio;
                    return (
                      <button
                        key={s.horaInicio}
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
                        className="rounded-xl border py-3 text-sm font-medium transition-all"
                        style={{
                          borderColor: active ? color : "rgba(255,255,255,0.08)",
                          backgroundColor: active ? color : "transparent",
                          color: active ? "#0F0F0F" : undefined,
                        }}
                      >
                        {formatHora12(s.horaInicio)}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setStep(2)} className="gap-1">
                <ChevronLeft className="h-4 w-4" /> Atrás
              </Button>
              <Button
                className="flex-1 font-bold text-[#0F0F0F]"
                style={{ backgroundColor: color }}
                disabled={!hora}
                onClick={() => setStep(4)}
              >
                Continuar <ChevronRight className="ml-1 h-4 w-4" />
              </Button>
            </div>
          </div>
        )}

        {/* ── STEP 4: DATOS + RESUMEN ────────────────────────────── */}
        {step === 4 && servicio && (
          <div className="space-y-5">
            {/* Summary card */}
            <div className="rounded-2xl border border-white/10 bg-[#161616] p-5 text-sm space-y-2">
              <h3 className="font-display text-xl">Resumen</h3>
              <div className="grid grid-cols-2 gap-y-1 text-white/60">
                <span>Servicio</span>
                <span className="text-right text-white">{servicio.nombre}</span>
                <span>Duración</span>
                <span className="text-right text-white">{servicio.duracion} min</span>
                <span>{L.profesionalSingular}</span>
                <span className="text-right text-white">
                  {profesionalSeleccionado?.nombre ?? `Cualquier ${L.profesionalSingular.toLowerCase()} disponible`}
                </span>
                <span>Fecha</span>
                <span className="text-right text-white">{fecha}</span>
                <span>Hora</span>
                <span className="text-right text-white">{formatHora12(hora)}</span>
                <span className="pt-2 font-semibold text-white">Total</span>
                <span className="pt-2 text-right font-semibold" style={{ color }}>
                  {formatCOP(servicio.precio)}
                </span>
              </div>
            </div>

            {/* Form */}
            <div className="space-y-3">
              <div className="space-y-1">
                <Label htmlFor="nombre-cliente">Tu nombre</Label>
                <Input
                  id="nombre-cliente"
                  placeholder="Ej: Juan Pérez"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="whatsapp-cliente">WhatsApp</Label>
                <Input
                  id="whatsapp-cliente"
                  placeholder="Ej: 3001234567"
                  value={telefono}
                  onChange={(e) => setTelefono(e.target.value)}
                  required
                />
              </div>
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

            {/* Actions */}
            <div className="space-y-2">
              <Button
                className="w-full gap-2 font-bold text-[#0F0F0F]"
                style={{ backgroundColor: color }}
                disabled={loading || !nombre || !telefono || !aceptaDatos}
                onClick={() => void confirmCita("whatsapp")}
              >
                ✅ Confirmar por WhatsApp
              </Button>
              {/* D-66: el botón de abono con Wompi vuelve en la Fase 7.2, con checkout firmado en el servidor. */}
              <Button variant="ghost" className="w-full" onClick={() => setStep(3)}>
                <ChevronLeft className="mr-1 h-4 w-4" /> Atrás
              </Button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

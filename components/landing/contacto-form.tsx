"use client";

import { FormEvent, useState } from "react";
import type { TipoNegocio } from "@prisma/client";
import { ArrowRight, Check, Plus } from "lucide-react";
import { CasillaDatos } from "@/components/legal/casilla-datos";
import { NICHOS_DEMO, precioCorto } from "@/components/landing/dock/nichos-demo";

type Props = {
  tipos: { valor: TipoNegocio; etiqueta: string }[];
};

const ERROR_GENERICO = "No pudimos enviar tus datos. Revisa tu conexión e intenta de nuevo.";
const campo =
  "h-12 w-full rounded-[12px] border border-input bg-white px-4 text-base text-dock-ink placeholder:text-subtle-foreground transition-colors duration-fast hover:border-dock-slate focus-visible:border-dock-cobalt focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-dock-cobalt/30";
const etiqueta = "grid gap-2 text-[14px] font-medium text-dock-ink";

function slug(texto: string) {
  return texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

// "Pide tu página": formulario corto a la izquierda y, a la derecha, la página de reservas del dueño
// armándose mientras escribe (D-56). Lo que se envía no cambia: mismos campos que /api/contacto.
export function ContactoForm({ tipos }: Props) {
  const [estado, setEstado] = useState<"inicial" | "enviando" | "enviado">("inicial");
  const [error, setError] = useState("");
  const [negocio, setNegocio] = useState("");
  const [tipo, setTipo] = useState<TipoNegocio>(tipos[0]?.valor ?? "barberia");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setEstado("enviando");
    setError("");
    const form = Object.fromEntries(new FormData(event.currentTarget));
    // La casilla llega como "on"; la API exige el booleano (D-47).
    const datos = { ...form, aceptaDatos: form.aceptaDatos === "on" };
    try {
      const res = await fetch("/api/contacto", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(datos),
      });
      const json = (await res.json().catch(() => null)) as { error?: unknown } | null;
      if (!res.ok) {
        setError(typeof json?.error === "string" ? json.error : ERROR_GENERICO);
        setEstado("inicial");
        return;
      }
      setEstado("enviado");
    } catch {
      setError(ERROR_GENERICO);
      setEstado("inicial");
    }
  }

  return (
    <div className="grid overflow-hidden rounded-[16px] border border-dock-hairline bg-white shadow-[0_1px_1px_rgba(0,0,0,0.07),0_20px_20px_-8px_rgba(0,0,0,0.05)] lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]">
      <div className="p-6 md:p-10">
        {estado === "enviado" ? (
          <div role="status" className="flex h-full flex-col justify-center">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#e6f2ec] text-dock-forest">
              <Check aria-hidden="true" className="h-5 w-5" />
            </span>
            <p className="mt-5 text-[28px] font-semibold leading-tight text-dock-ink">Recibimos tus datos</p>
            <p className="mt-3 max-w-[40ch] text-dock-slate">
              Te escribimos por WhatsApp para armar la página de {negocio || "tu negocio"} y entregarte el acceso.
            </p>
          </div>
        ) : (
          <form method="post" onSubmit={handleSubmit} className="grid gap-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <label className={etiqueta}>
                Tu nombre
                <input name="nombre" required minLength={2} maxLength={80} autoComplete="name" className={campo} />
              </label>
              <label className={etiqueta}>
                WhatsApp
                <input name="whatsapp" type="tel" required inputMode="tel" autoComplete="tel" placeholder="300 123 4567" className={campo} />
              </label>
            </div>
            <label className={etiqueta}>
              Nombre de tu negocio
              <input
                name="nombreNegocio"
                required
                minLength={2}
                maxLength={80}
                autoComplete="organization"
                placeholder="Ej: Lu Nails Studio"
                value={negocio}
                onChange={(e) => setNegocio(e.target.value)}
                className={campo}
              />
            </label>
            <fieldset>
              <legend className="text-[14px] font-medium text-dock-ink">Tipo de negocio</legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {tipos.map((t) => (
                  <label
                    key={t.valor}
                    className="cursor-pointer rounded-[48px] border border-dock-hairline bg-white px-4 py-2 text-[14px] text-dock-ink transition-colors duration-fast hover:border-dock-faint has-[:checked]:border-dock-ink has-[:checked]:bg-dock-ink has-[:checked]:text-white has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-dock-cobalt"
                  >
                    <input
                      type="radio"
                      name="tipoNegocio"
                      value={t.valor}
                      checked={tipo === t.valor}
                      onChange={() => setTipo(t.valor)}
                      className="sr-only"
                    />
                    {t.etiqueta}
                  </label>
                ))}
              </div>
            </fieldset>
            {/* En el celular la vista previa va dentro del formulario, justo después de elegir el tipo. */}
            <div className="lg:hidden">
              <VistaPrevia negocio={negocio} tipo={tipo} compacta />
            </div>
            <details className="group">
              <summary className="inline-flex cursor-pointer list-none items-center gap-1.5 text-[14px] font-medium text-dock-cobalt hover:underline">
                <Plus aria-hidden="true" className="h-4 w-4 transition-transform duration-fast group-open:rotate-45" />
                Agregar un mensaje (opcional)
              </summary>
              <textarea name="mensaje" maxLength={500} rows={3} className={`${campo} mt-3 h-auto resize-none py-3`} />
            </details>
            {/* Señuelo anti-bots: fuera de pantalla y del orden de tabulación. */}
            <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
              <label>
                Sitio web
                <input name="sitioWeb" tabIndex={-1} autoComplete="off" />
              </label>
            </div>
            <CasillaDatos
              name="aceptaDatos"
              finalidad="Autorizo a Citas Rápidas a tratar mis datos para contactarme por WhatsApp sobre el servicio"
            />
            {error && (
              <p role="alert" className="rounded-[12px] border border-[#f3c4c4] bg-[#fdf1f1] p-3 text-[14px] text-[#9b1c1c]">
                {error}
              </p>
            )}
            <button
              type="submit"
              disabled={estado === "enviando"}
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-[48px] bg-dock-cobalt px-6 text-[15px] font-medium text-white transition-colors duration-fast hover:bg-dock-cobalt-deep focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dock-cobalt disabled:pointer-events-none disabled:opacity-60 sm:w-fit"
            >
              {estado === "enviando" ? "Enviando…" : "Pedir mi página"}
              {estado !== "enviando" && <ArrowRight aria-hidden="true" className="h-4 w-4" />}
            </button>
          </form>
        )}
      </div>
      <div className="hidden lg:flex">
        <VistaPrevia negocio={negocio} tipo={tipo} />
      </div>
    </div>
  );
}

function VistaPrevia({ negocio, tipo, compacta = false }: { negocio: string; tipo: TipoNegocio; compacta?: boolean }) {
  const demo = NICHOS_DEMO[tipo];
  const nombre = negocio.trim() || "Tu negocio";
  if (compacta) {
    return (
      <div aria-hidden="true" className="rounded-[16px] p-3 transition-colors duration-slow" style={{ backgroundColor: demo.tonoSuave }}>
        <div className="flex items-center justify-between gap-3 rounded-[12px] border border-dock-hairline bg-white p-4">
          <span className="min-w-0">
            <span className="block truncate text-[17px] font-semibold text-dock-ink">{nombre}</span>
            <span className="block truncate text-[12px] text-dock-slate">/c/{slug(nombre) || "tu-negocio"} · vista previa</span>
          </span>
          <span className="shrink-0 rounded-[48px] px-4 py-2 text-[13px] font-medium text-white" style={{ backgroundColor: demo.color }}>
            Reservar
          </span>
        </div>
      </div>
    );
  }
  return (
    <div
      aria-label="Vista previa de tu página de reservas"
      role="img"
      className="relative flex w-full items-center border-t border-dock-hairline p-6 transition-colors duration-slow md:p-10 lg:border-l lg:border-t-0"
      style={{ backgroundColor: demo.tonoSuave }}
    >
      <div className="w-full overflow-hidden rounded-[16px] border border-dock-hairline bg-white shadow-[0_20px_20px_-8px_rgba(0,0,0,0.06)]">
        <div className="flex items-center gap-2 border-b border-dock-hairline bg-dock-surface px-4 py-2.5">
          <span className="min-w-0 flex-1 truncate text-[13px] text-dock-slate">/c/{slug(nombre) || "tu-negocio"}</span>
          <span className="text-[12px] font-medium text-dock-violet">Vista previa</span>
        </div>
        <div className="p-5">
          <p className="truncate text-[22px] font-semibold leading-tight text-dock-ink">{nombre}</p>
          <p className="mt-1 text-[13px] text-dock-slate">Reserva tu turno en línea</p>
          <ul className="mt-5 divide-y divide-dock-hairline rounded-[12px] border border-dock-hairline">
            {demo.servicios.map((s) => (
              <li key={s.nombre} className="flex justify-between gap-3 px-4 py-2.5 text-[14px]">
                <span className="text-dock-ink">{s.nombre}</span>
                <span className="tabular-nums text-dock-slate">{precioCorto(s.precio)}</span>
              </li>
            ))}
          </ul>
          <span className="mt-5 flex h-10 items-center justify-center rounded-[48px] text-[14px] font-medium text-white" style={{ backgroundColor: demo.color }}>
            Reservar
          </span>
          <p className="mt-4 text-[12px] text-dock-slate">Servicios y precios de ejemplo: los tuyos los defines en el panel.</p>
        </div>
      </div>
    </div>
  );
}

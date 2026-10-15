"use client";

import { FormEvent, useState } from "react";
import { CasillaDatos } from "@/components/legal/casilla-datos";

type Props = {
  tipos: { valor: string; etiqueta: string }[];
};

const ERROR_GENERICO = "No pudimos enviar tus datos. Revisa tu conexión e intenta de nuevo.";
const renglon =
  "h-12 w-full border-0 border-b border-border-strong bg-transparent px-0 text-base text-foreground placeholder:text-subtle-foreground focus-visible:border-brand focus-visible:outline-none";

// Formulario "Quiero mi página": los campos son los renglones de un turno, como en el hero.
export function ContactoForm({ tipos }: Props) {
  const [estado, setEstado] = useState<"inicial" | "enviando" | "enviado">("inicial");
  const [error, setError] = useState("");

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

  if (estado === "enviado") {
    return (
      <div role="status" className="border-t border-dashed border-border-strong pt-8">
        <p className="font-display text-3xl uppercase text-brand">Recibimos tus datos</p>
        <p className="mt-3 text-muted-foreground">Te escribimos por WhatsApp para armar la página de tu negocio.</p>
      </div>
    );
  }

  return (
    <form method="post" onSubmit={handleSubmit} className="grid gap-5">
      <label className="grid gap-1 text-sm text-muted-foreground">
        Tu nombre
        <input name="nombre" required minLength={2} maxLength={80} autoComplete="name" className={renglon} />
      </label>
      <label className="grid gap-1 text-sm text-muted-foreground">
        Nombre de tu negocio
        <input name="nombreNegocio" required minLength={2} maxLength={80} autoComplete="organization" className={renglon} />
      </label>
      <label className="grid gap-1 text-sm text-muted-foreground">
        Tipo de negocio
        <select name="tipoNegocio" required defaultValue={tipos[0]?.valor} className={renglon}>
          {tipos.map((tipo) => (
            <option key={tipo.valor} value={tipo.valor}>
              {tipo.etiqueta}
            </option>
          ))}
        </select>
      </label>
      <label className="grid gap-1 text-sm text-muted-foreground">
        WhatsApp
        <input name="whatsapp" type="tel" required inputMode="tel" autoComplete="tel" placeholder="300 123 4567" className={renglon} />
      </label>
      <label className="grid gap-1 text-sm text-muted-foreground">
        Algo que quieras contarnos (opcional)
        <textarea name="mensaje" maxLength={500} rows={3} className={`${renglon} h-auto resize-none py-3`} />
      </label>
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
        <p role="alert" className="rounded-md border border-danger/30 bg-danger/10 p-3 text-sm text-danger-foreground">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={estado === "enviando"}
        className="inline-flex h-12 w-full items-center justify-center rounded-md bg-brand px-6 font-display text-lg uppercase tracking-wide text-brand-foreground transition-transform duration-fast active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 sm:w-fit"
      >
        {estado === "enviando" ? "Enviando…" : "Pedir mi página"}
      </button>
    </form>
  );
}

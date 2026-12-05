"use client";

import { FormEvent, useState } from "react";
import { signOut } from "next-auth/react";
import { toast } from "sonner";
import { PanelButton } from "@/components/ui/panel/panel-button";
import { PanelCard } from "@/components/ui/panel/panel-card";
import { PanelInput } from "@/components/ui/panel/panel-input";
import { extractErrorMessage } from "@/lib/utils";

// Misma regla que valida el servidor (app/api/usuario/cambiar-password): mínimo 8 y al menos un número.
const MINIMO = 8;
const MAX_BYTES = 72; // bcrypt solo usa los primeros 72 bytes
const errorNueva = (v: string) =>
  new TextEncoder().encode(v).length > MAX_BYTES
    ? "Demasiado larga (máximo 72 caracteres sin tildes)"
    : v.length > 0 && v.length < MINIMO
    ? `Al menos ${MINIMO} caracteres`
    : v.length > 0 && !/\d/.test(v)
      ? "Incluye al menos un número"
      : undefined;

export function CambiarPasswordForm() {
  const [actual, setActual] = useState("");
  const [nueva, setNueva] = useState("");
  const [confirmar, setConfirmar] = useState("");
  const [errorServidor, setErrorServidor] = useState<string | undefined>();
  const [guardando, setGuardando] = useState(false);

  const errNueva = errorNueva(nueva);
  const errConfirmar = confirmar.length > 0 && confirmar !== nueva ? "No coincide con la nueva contraseña" : undefined;
  const listo = actual.length > 0 && nueva.length >= MINIMO && !errNueva && confirmar === nueva;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!listo) return;
    setGuardando(true);
    setErrorServidor(undefined);
    const res = await fetch("/api/usuario/cambiar-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ passwordActual: actual, passwordNueva: nueva }),
    });
    setGuardando(false);
    if (!res.ok) {
      const data: unknown = await res.json().catch(() => null);
      setErrorServidor(extractErrorMessage(data, "No se pudo cambiar la contraseña"));
      return;
    }
    // D-132: el cambio invalida todas las sesiones, también esta: se vuelve a entrar con la nueva.
    toast.success("Contraseña actualizada. Vuelve a entrar con la nueva.");
    await signOut({ callbackUrl: "/login" });
  }

  return (
    <PanelCard title="Cambiar contraseña" description={`Usa al menos ${MINIMO} caracteres e incluye un número.`}>
      <form className="max-w-md space-y-5" onSubmit={onSubmit} noValidate>
        <PanelInput
          label="Contraseña actual"
          type="password"
          autoComplete="current-password"
          value={actual}
          onChange={(e) => {
            setActual(e.target.value);
            setErrorServidor(undefined);
          }}
          error={errorServidor}
          required
        />
        <PanelInput
          label="Nueva contraseña"
          type="password"
          autoComplete="new-password"
          value={nueva}
          onChange={(e) => setNueva(e.target.value)}
          error={errNueva}
          required
        />
        <PanelInput
          label="Confirmar nueva contraseña"
          type="password"
          autoComplete="new-password"
          value={confirmar}
          onChange={(e) => setConfirmar(e.target.value)}
          error={errConfirmar}
          required
        />
        <PanelButton type="submit" loading={guardando} disabled={!listo}>
          Cambiar contraseña
        </PanelButton>
      </form>
    </PanelCard>
  );
}

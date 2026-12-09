"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, CalendarCheck, Eye, EyeOff } from "lucide-react";
import { borrarPanelOffline } from "@/lib/panel-offline";
import { campo, etiquetaCampo, pildoraPrimaria, sombraElevada } from "@/components/landing/dock/estilos";

const AGENDA = [
  { hora: "9:00 a. m.", cliente: "Laura M.", servicio: "Corte y barba", estado: "Completada", tono: "bg-[#e6f2ec] text-dock-forest" },
  { hora: "10:30 a. m.", cliente: "Julián R.", servicio: "Corte clásico", estado: "Confirmada", tono: "bg-[#e8f0ff] text-dock-cobalt-deep" },
  { hora: "4:30 p. m.", cliente: "Nueva reserva", servicio: "Perfilado de barba", estado: "Pendiente", tono: "bg-dock-lavender text-dock-violet" },
];

function Marca() {
  return (
    <Link href="/" className="flex w-fit items-center gap-2.5 rounded-[8px] text-[17px] font-semibold text-dock-ink">
      <span aria-hidden="true" className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-dock-ink text-[13px] font-bold text-white">
        CR
      </span>
      Citas Rápidas
    </Link>
  );
}

export default function LoginPage() {
  const params = useSearchParams();
  // D-136: llegar al login (sesión vencida o cerrada en otro lado) borra la copia offline del panel.
  // Solo con red: /login también abre desde la caché sin conexión y no debe borrar la agenda guardada.
  useEffect(() => {
    if (navigator.onLine) void borrarPanelOffline().catch(() => undefined);
  }, []);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [verClave, setVerClave] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const res = await signIn("credentials", {
      email,
      password,
      redirect: false,
      callbackUrl: params.get("callbackUrl") ?? "/dashboard",
    });
    setLoading(false);
    if (res?.error) {
      setError("Credenciales inválidas. Verifica email y contraseña.");
      return;
    }
    window.location.href = res?.url ?? "/dashboard";
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      {/* Lo que espera al otro lado: la agenda del día (datos de ejemplo). Solo en escritorio. */}
      <aside
        aria-hidden="true"
        className="relative hidden flex-col justify-between overflow-hidden border-r border-dock-hairline p-10 lg:flex xl:p-14"
        style={{ background: "linear-gradient(160deg, #faf9f7 0%, #faf9f7 30%, #e3eeff 70%, #c8dcf5 100%)" }}
      >
        <Marca />
        <div className="mx-auto w-full max-w-md">
          <p className="max-w-[14ch] text-[clamp(2.25rem,3.6vw,3.25rem)] font-semibold leading-[1.08] text-dock-ink">
            Tu agenda te está esperando.
          </p>
          <div className={`mt-10 rounded-[16px] border border-dock-hairline bg-white p-6 ${sombraElevada}`}>
            <div className="flex items-center justify-between">
              <p className="text-[15px] font-semibold text-dock-ink">Hoy</p>
              <span className="rounded-[100px] bg-dock-lavender px-2.5 py-0.5 text-[12px] font-medium text-dock-violet">Ejemplo</span>
            </div>
            <ul className="mt-4 divide-y divide-dock-hairline">
              {AGENDA.map((cita) => (
                <li key={cita.hora} className="grid grid-cols-[5rem_1fr_auto] items-center gap-3 py-3">
                  <span className="text-[14px] font-semibold tabular-nums text-dock-ink">{cita.hora}</span>
                  <span className="min-w-0">
                    <span className="block truncate text-[14px] text-dock-ink">{cita.cliente}</span>
                    <span className="block truncate text-[12px] text-dock-slate">{cita.servicio}</span>
                  </span>
                  <span className={`rounded-[100px] px-2.5 py-1 text-[12px] font-medium ${cita.tono}`}>{cita.estado}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className={`-mt-4 ml-auto mr-[-1.5rem] flex w-72 items-start gap-3 rounded-[16px] border border-dock-hairline bg-white p-4 ${sombraElevada}`}>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#e6f2ec] text-dock-forest">
              <CalendarCheck className="h-4 w-4" />
            </span>
            <span className="text-[14px] leading-snug">
              <span className="block font-semibold text-dock-ink">Nueva reserva en tu agenda</span>
              <span className="text-dock-slate">4:30 p. m. · Perfilado de barba</span>
            </span>
          </div>
        </div>
        <p className="text-[14px] text-dock-slate">Agenda, clientes, servicios y finanzas desde el celular.</p>
      </aside>

      <main className="flex flex-col px-4 py-6 md:px-8">
        <div className="flex items-center justify-between gap-4">
          <span className="lg:hidden">
            <Marca />
          </span>
          <Link
            href="/"
            className="ml-auto inline-flex items-center gap-1.5 rounded-[48px] px-3 py-2 text-[15px] font-medium text-dock-ink hover:bg-dock-surface"
          >
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
            Volver al inicio
          </Link>
        </div>

        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-12">
          <h1 className="text-[clamp(2rem,5vw,2.75rem)] font-semibold leading-[1.08] text-dock-ink">Entrar al panel</h1>
          <p className="mt-3 text-[16px] leading-relaxed text-dock-slate">Administra tu negocio: agenda, clientes y finanzas.</p>

          {/* method="post": si el form se envía antes de hidratar, las credenciales no van a la URL. */}
          <form className="mt-8 grid gap-5" method="post" onSubmit={onSubmit} autoComplete="off">
            <label className={etiquetaCampo} htmlFor="login-email">
              Correo
              <input
                id="login-email"
                name="email_citas"
                type="email"
                autoComplete="email"
                placeholder="tu@correo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className={campo}
              />
            </label>
            <label className={etiquetaCampo} htmlFor="login-password">
              Contraseña
              <span className="relative">
                <input
                  id="login-password"
                  name="password_citas"
                  type={verClave ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className={`${campo} pr-12`}
                />
                <button
                  type="button"
                  onClick={() => setVerClave((v) => !v)}
                  aria-label={verClave ? "Ocultar contraseña" : "Mostrar contraseña"}
                  aria-pressed={verClave}
                  className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-dock-slate transition-colors duration-fast hover:bg-dock-surface hover:text-dock-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-dock-cobalt"
                >
                  {verClave ? <EyeOff aria-hidden="true" className="h-4 w-4" /> : <Eye aria-hidden="true" className="h-4 w-4" />}
                </button>
              </span>
            </label>
            {error && (
              <p role="alert" className="rounded-[12px] border border-[#f3c4c4] bg-[#fdf1f1] p-3 text-[14px] text-[#9b1c1c]">
                {error}
              </p>
            )}
            <button id="login-submit" type="submit" disabled={loading} className={`${pildoraPrimaria} mt-1 w-full disabled:pointer-events-none disabled:opacity-60`}>
              {loading ? (
                <>
                  <span aria-hidden="true" className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  Entrando…
                </>
              ) : (
                "Entrar al panel"
              )}
            </button>
          </form>

          <p className="mt-8 border-t border-dock-hairline pt-6 text-[15px] text-dock-slate">
            ¿Aún no tienes cuenta?{" "}
            <Link href="/#pide" className="font-medium text-dock-cobalt underline-offset-4 hover:underline">
              Pide tu página
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}

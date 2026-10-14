"use client";

import { FormEvent, useState } from "react";
import { signIn } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import { Scissors } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function LoginPage() {
  const params = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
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
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#0F0F0F] px-4">
      {/* Background glow */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="h-[600px] w-[600px] rounded-full bg-[#C5A880] opacity-[0.04] blur-[120px]" />
      </div>

      <div className="relative w-full max-w-md">
        {/* Logo */}
        <div className="mb-10 text-center">
          <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[#C5A880]">
            <Scissors className="h-7 w-7 text-[#0F0F0F]" strokeWidth={1.5} />
          </div>
          <p className="text-xs uppercase tracking-[0.35em] text-[#C5A880]">Citas Rápidas</p>
          <h1 className="mt-1 font-display text-4xl uppercase">Iniciar sesión</h1>
          <p className="mt-2 text-sm text-subtle-foreground">Administra tu negocio desde aquí</p>
        </div>

        {/* Card */}
        <div className="rounded-2xl border border-white/8 bg-[#141414] p-8">
          {/* method="post": si el form se envía antes de hidratar, las credenciales no van a la URL. */}
          <form className="space-y-5" method="post" onSubmit={onSubmit} autoComplete="off">
            <div className="space-y-2">
              <Label htmlFor="login-email">Email</Label>
              <Input
                id="login-email"
                name="email_citas"
                type="email"
                autoComplete="email"
                placeholder="tu@correo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="h-11"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="login-password">Contraseña</Label>
              <Input
                id="login-password"
                name="password_citas"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="h-11"
              />
            </div>
            {error && (
              <div className="rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
                {error}
              </div>
            )}
            <Button
              id="login-submit"
              type="submit"
              variant="gold"
              className="h-11 w-full text-base font-bold"
              disabled={loading}
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#0F0F0F]/30 border-t-[#0F0F0F]" />
                  Entrando...
                </span>
              ) : (
                "Entrar al panel"
              )}
            </Button>
          </form>
        </div>

      </div>
    </main>
  );
}

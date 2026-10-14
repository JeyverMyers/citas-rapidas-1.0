"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Props = {
  intervalMs: number;
  maxAttempts: number;
};

// Vuelve a pedir la página al servidor mientras el pago sigue sin confirmarse, con tope de intentos.
export function AutoRefresh({ intervalMs, maxAttempts }: Props) {
  const router = useRouter();
  const [attempts, setAttempts] = useState(0);

  useEffect(() => {
    if (attempts >= maxAttempts) return;
    const id = setTimeout(() => {
      setAttempts((n) => n + 1);
      router.refresh();
    }, intervalMs);
    return () => clearTimeout(id);
  }, [attempts, intervalMs, maxAttempts, router]);

  if (attempts < maxAttempts) return null;
  return (
    <p className="text-sm text-muted-foreground">
      La confirmación está tardando más de lo normal. Recarga esta página en unos minutos; si el pago se aprobó, tu
      suscripción se activará sola.
    </p>
  );
}

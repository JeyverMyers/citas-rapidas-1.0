"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

type Props = {
  planId: string;
  label: string;
};

const ERROR_GENERICO = "No se pudo iniciar el pago. Intenta de nuevo.";

// Pide al servidor la URL del checkout firmada y redirige a Wompi.
export function PagarSuscripcionButton({ planId, label }: Props) {
  const [isLoading, setIsLoading] = useState(false);

  async function handleClick() {
    setIsLoading(true);
    try {
      const res = await fetch("/api/wompi/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId }),
      });
      const json = (await res.json().catch(() => null)) as { checkoutUrl?: string; error?: unknown } | null;
      if (!res.ok || !json?.checkoutUrl) {
        toast.error(typeof json?.error === "string" ? json.error : ERROR_GENERICO);
        setIsLoading(false);
        return;
      }
      window.location.href = json.checkoutUrl;
    } catch {
      toast.error(ERROR_GENERICO);
      setIsLoading(false);
    }
  }

  return (
    <Button type="button" variant="gold" disabled={isLoading} onClick={handleClick}>
      {isLoading ? "Abriendo Wompi…" : label}
    </Button>
  );
}

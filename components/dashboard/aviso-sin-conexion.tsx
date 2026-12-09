"use client";

import { useEffect, useSyncExternalStore } from "react";
import { WifiOff } from "lucide-react";
import { guardarPanelOffline } from "@/lib/panel-offline";

function suscribirConexion(cb: () => void) {
  window.addEventListener("online", cb);
  window.addEventListener("offline", cb);
  return () => {
    window.removeEventListener("online", cb);
    window.removeEventListener("offline", cb);
  };
}

const guardar = () =>
  void guardarPanelOffline().catch((err: unknown) => console.warn("[PWA] No se guardó la copia offline", err));

/** D-136 (opción A): con red, actualiza la copia sin conexión; sin red, avisa que los datos son guardados. */
export function AvisoSinConexion() {
  const enLinea = useSyncExternalStore(suscribirConexion, () => navigator.onLine, () => true);

  // Al entrar al panel y cada vez que vuelve la red. Producción solo: en dev no hay service worker.
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    guardar();
    window.addEventListener("online", guardar);
    return () => window.removeEventListener("online", guardar);
  }, []);

  if (enLinea) return null;
  return (
    <div
      role="status"
      className="mb-6 flex items-start gap-3 rounded-pd border border-pd-border-medium border-l-amber-400 bg-pd-surface-2 p-4 text-sm text-pd-text-primary"
      style={{ borderLeftWidth: 3 }}
    >
      <WifiOff className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
      <p>
        Sin conexión. Estás viendo la agenda y los clientes guardados la última vez que hubo internet. Crear o
        cambiar citas necesita conexión.
      </p>
    </div>
  );
}

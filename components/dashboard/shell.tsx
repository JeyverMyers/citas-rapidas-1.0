"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { AvisoSinConexion } from "@/components/dashboard/aviso-sin-conexion";
import { Sidebar } from "@/components/dashboard/sidebar";
import { UserMenu } from "@/components/user-menu";
import { PanelEyebrow } from "@/components/ui/panel/panel-eyebrow";
import type { AccesoSuscripcion } from "@/lib/suscripciones";
import type { TipoNegocio } from "@prisma/client";

export function Shell({
  nombre,
  tipoNegocio,
  acceso,
  colorNegocio,
  colorNegocioTexto,
  children,
}: {
  nombre: string;
  tipoNegocio: TipoNegocio;
  acceso: AccesoSuscripcion;
  colorNegocio: string;
  colorNegocioTexto: string;
  children: React.ReactNode;
}) {
  const sidebarProps = { nombre, tipoNegocio, acceso, colorNegocio, colorNegocioTexto };
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const close = () => setOpen(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const wasOpen = useRef(false);

  // Foco del drawer (D-31): al abrir va al panel; al cerrar vuelve al botón Menú.
  useEffect(() => {
    if (open) panelRef.current?.focus();
    else if (wasOpen.current) menuButtonRef.current?.focus();
    wasOpen.current = open;
  }, [open]);

  // ESC cierra + bloqueo de scroll de fondo mientras el drawer esta abierto.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  // Cierra solo al navegar.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    // D-57 Sesión 2: mundo Dovetail (§12).
    <div className="panel-dovetail panel-grid-bg flex min-h-screen font-pd text-pd-text-primary">
      {/* Desktop: sidebar siempre visible, 256px */}
      <div className="hidden md:block">
        <Sidebar {...sidebarProps} className="w-64" />
      </div>

      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 flex h-14 items-center justify-between border-b border-pd-border-subtle bg-pd-canvas px-4 md:px-8">
          <div className="flex items-center gap-3">
            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Abrir menú"
              aria-expanded={open}
              className="-ml-2 p-2 md:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <PanelEyebrow>Citas Rápidas</PanelEyebrow>
          </div>
          <UserMenu negocioNombre={nombre} />
        </header>

        <main className="flex-1 p-4 md:p-8">
          <AvisoSinConexion />
          {children}
        </main>
      </div>

      {/* Drawer mobile: fuera del flujo, overlay + panel */}
      {open && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={close} aria-hidden="true" />
          <div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label="Menú"
            tabIndex={-1}
            className="relative flex h-full w-72 max-w-[85vw] flex-col outline-none"
          >
            <Sidebar {...sidebarProps} className="w-full" onNavigate={close} />
            <button
              type="button"
              onClick={close}
              aria-label="Cerrar menú"
              className="absolute right-2 top-2 p-2 text-white/70"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

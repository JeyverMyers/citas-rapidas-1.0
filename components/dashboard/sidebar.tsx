"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cerrarSesion } from "@/lib/panel-offline";
import {
  CalendarDays,
  LayoutDashboard,
  Scissors,
  Users,
  Wallet,
  Settings,
  LogOut,
  UserRound,
  LifeBuoy,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { getLabels } from "@/lib/nicho";
import { PanelEyebrow } from "@/components/ui/panel/panel-eyebrow";
import type { AccesoSuscripcion } from "@/lib/suscripciones";
import type { TipoNegocio } from "@prisma/client";

const SUSCRIPCION_PATH = "/configuracion/suscripcion";
const AVISO_SOLO_PAGO_ID = "sidebar-aviso-solo-pago";

const itemClase =
  "relative flex items-center gap-3 rounded-pd px-3 py-2 text-sm font-medium tracking-[-0.17px] outline-none focus-visible:ring-2 focus-visible:ring-pd-accent";

export function Sidebar({
  nombre,
  tipoNegocio,
  acceso,
  colorNegocio,
  colorNegocioTexto,
  className,
  onNavigate,
}: {
  nombre: string;
  tipoNegocio: TipoNegocio;
  acceso: AccesoSuscripcion;
  /** Color del negocio ya ajustado para el panel (lib/panel-tenant.ts): solo avatar y barra del activo. */
  colorNegocio: string;
  colorNegocioTexto: string;
  className?: string;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const L = getLabels(tipoNegocio);
  // D-97: sin acceso, solo queda la pantalla de suscripción; el resto se ve pero no se usa.
  const soloPago = acceso === "solo_pago";
  const items = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/agenda", label: "Agenda", icon: CalendarDays },
    { href: "/profesionales", label: L.profesionalPlural, icon: UserRound },
    { href: "/servicios", label: "Servicios", icon: Scissors },
    { href: "/clientes", label: "Clientes", icon: Users },
    { href: "/finanzas", label: "Finanzas", icon: Wallet },
    soloPago
      ? { href: SUSCRIPCION_PATH, label: "Suscripción", icon: Settings }
      : { href: "/configuracion", label: "Configuración", icon: Settings },
    { href: "/ayuda", label: "Ayuda", icon: LifeBuoy },
  ];
  return (
    <aside className={cn("flex h-full flex-col border-r border-pd-border-subtle bg-pd-surface-1 p-4 font-pd", className)}>
      <div className="mb-8 flex flex-col gap-3">
        <PanelEyebrow>Citas Rápidas</PanelEyebrow>
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-pd text-sm font-semibold"
            style={{ backgroundColor: colorNegocio, color: colorNegocioTexto }}
          >
            {nombre.trim().charAt(0).toUpperCase()}
          </span>
          <h2 className="text-base font-semibold leading-tight tracking-[-0.19px] text-pd-text-primary">{nombre}</h2>
        </div>
      </div>
      <nav aria-label="Navegación del panel" className="flex flex-1 flex-col gap-1">
        {items.map((item) => {
          const Icon = item.icon;
          const deshabilitado = soloPago && item.href !== SUSCRIPCION_PATH && item.href !== "/ayuda";
          if (deshabilitado) {
            return (
              <span
                key={item.href}
                aria-disabled="true"
                aria-describedby={AVISO_SOLO_PAGO_ID}
                title="Renueva tu suscripción para usar esta sección"
                className={cn(itemClase, "cursor-not-allowed text-pd-text-disabled")}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {item.label}
              </span>
            );
          }
          // Las subrutas (p. ej. /configuracion/suscripcion) marcan a su sección como activa.
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                itemClase,
                active
                  ? "bg-pd-surface-2 text-pd-text-primary"
                  : "text-pd-text-secondary hover:bg-pd-surface-2 hover:text-pd-text-primary",
              )}
            >
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute inset-y-1.5 left-0 w-0.5 rounded-full"
                  style={{ backgroundColor: colorNegocio }}
                />
              )}
              <Icon className={cn("h-4 w-4", active && "text-pd-accent")} aria-hidden="true" />
              {item.label}
            </Link>
          );
        })}
        {soloPago && (
          <p id={AVISO_SOLO_PAGO_ID} className="mt-3 px-3 text-xs leading-relaxed text-pd-text-secondary">
            Tu suscripción venció. Renuévala para volver a usar las demás secciones.
          </p>
        )}
      </nav>
      <button
        type="button"
        onClick={() => void cerrarSesion()}
        className="mt-4 flex items-center gap-2 rounded-pd px-3 py-2 text-sm text-pd-text-secondary outline-none hover:bg-pd-surface-2 hover:text-pd-text-primary focus-visible:ring-2 focus-visible:ring-pd-accent"
      >
        <LogOut className="h-4 w-4" aria-hidden="true" />
        Salir
      </button>
    </aside>
  );
}

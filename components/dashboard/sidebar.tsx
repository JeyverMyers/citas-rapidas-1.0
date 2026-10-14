"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  CalendarDays,
  LayoutDashboard,
  Scissors,
  Users,
  Wallet,
  Settings,
  LogOut,
  UserRound,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { getLabels } from "@/lib/nicho";
import type { TipoNegocio } from "@prisma/client";

export function Sidebar({ nombre, tipoNegocio, className, onNavigate }: { nombre: string; tipoNegocio: TipoNegocio; className?: string; onNavigate?: () => void }) {
  const pathname = usePathname();
  const L = getLabels(tipoNegocio);
  const items = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/agenda", label: "Agenda", icon: CalendarDays },
    { href: "/profesionales", label: L.profesionalPlural, icon: UserRound },
    { href: "/servicios", label: "Servicios", icon: Scissors },
    { href: "/clientes", label: "Clientes", icon: Users },
    { href: "/finanzas", label: "Finanzas", icon: Wallet },
    { href: "/configuracion", label: "Configuración", icon: Settings },
  ];
  return (
    <aside className={cn("flex h-full flex-col border-r border-white/10 bg-[#121212] p-4", className)}>
      <div className="mb-8">
        <p className="text-xs uppercase tracking-[0.3em] text-gold">Citas Rápidas</p>
        <h2 className="font-display text-2xl">{nombre}</h2>
      </div>
      <nav aria-label="Navegación del panel" className="flex flex-1 flex-col gap-1">
        {items.map((item) => {
          const Icon = item.icon;
          // Las subrutas (p. ej. /configuracion/suscripcion) marcan a su sección como activa.
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm",
                active ? "bg-gold text-ink" : "text-white/70 hover:bg-white/5",
              )}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <button
        type="button"
        onClick={() => void signOut({ callbackUrl: "/login" })}
        className="mt-4 flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-white/60 hover:bg-white/5"
      >
        <LogOut className="h-4 w-4" aria-hidden="true" />
        Salir
      </button>
    </aside>
  );
}

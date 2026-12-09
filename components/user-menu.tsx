"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { cerrarSesion } from "@/lib/panel-offline";
import { ChevronDown, LogOut, Settings } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const rolLabel: Record<string, string> = {
  super_admin: "Super Admin",
  admin_negocio: "Admin Negocio",
  profesional: "Profesional",
};

export function UserMenu({ negocioNombre }: { negocioNombre?: string }) {
  const { data: session } = useSession();
  const user = session?.user;
  const nombre = user?.name ?? "";
  const inicial = (nombre.trim()[0] ?? user?.email?.[0] ?? "?").toUpperCase();
  const rol = user?.rol ? (rolLabel[user.rol] ?? user.rol) : "";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex items-center gap-2 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <Avatar className="h-8 w-8 border border-gold/50">
          <AvatarFallback>{inicial}</AvatarFallback>
        </Avatar>
        <ChevronDown className="h-4 w-4 text-white/60" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>
          <p className="text-sm font-medium">{nombre || user?.email}</p>
          <p className="text-xs font-normal text-muted-foreground">
            {rol}
            {negocioNombre ? ` · ${negocioNombre}` : ""}
          </p>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {negocioNombre ? (
          <>
            <DropdownMenuItem asChild>
              <Link href="/configuracion">
                <Settings className="h-4 w-4" />
                Configuración
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
          </>
        ) : null}
        <DropdownMenuItem
          className="text-red-400 focus:text-red-400"
          onSelect={() => void cerrarSesion()}
        >
          <LogOut className="h-4 w-4" />
          Cerrar sesión
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

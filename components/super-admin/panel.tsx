"use client";

import { FormEvent, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { HorariosFields, HorarioDia } from "@/components/horarios-fields";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { NICHO_LABELS, TIPO_NEGOCIO_OPCIONES } from "@/lib/nicho";
import { extractErrorMessage } from "@/lib/utils";
import type { TipoNegocio } from "@prisma/client";

type NegocioRow = {
  id: string;
  nombre: string;
  slug: string;
  tipoNegocio: string;
  plan: string;
  estadoSuscripcion: string;
  _count: { citas: number; clientes: number; usuarios: number };
};

// Dom (0) cerrado por defecto; Lun-Sáb (1-6) 09:00-19:00 abiertos.
function defaultHorarios(): HorarioDia[] {
  return Array.from({ length: 7 }).map((_, i) => ({
    diaSemana: i,
    horaInicio: "09:00",
    horaFin: "19:00",
    activo: i !== 0,
  }));
}

export function SuperAdminPanel({ initial }: { initial: NegocioRow[] }) {
  const [rows, setRows] = useState(initial);
  const [nombre, setNombre] = useState("");
  const [slug, setSlug] = useState("");
  const [tipoNegocio, setTipoNegocio] = useState<TipoNegocio>("barberia");
  const [adminEmail, setAdminEmail] = useState("");
  const [adminNombre, setAdminNombre] = useState("");
  const [nuevaPassword, setNuevaPassword] = useState<string | null>(null);
  const [horarios, setHorarios] = useState<HorarioDia[]>(defaultHorarios);
  const [showHorarios, setShowHorarios] = useState(false);

  async function createShop(e: FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/super-admin/negocios", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nombre,
        slug,
        tipoNegocio,
        plan: "basico",
        estadoSuscripcion: "activa",
        adminEmail,
        adminNombre,
        horarios,
      }),
    });
    if (!res.ok) {
      const data: unknown = await res.json().catch(() => null);
      toast.error(extractErrorMessage(data, "No se pudo crear"));
      return;
    }
    const data = (await res.json().catch(() => ({}))) as { adminPassword?: string };
    toast.success("Negocio creado");
    setNombre("");
    setSlug("");
    setTipoNegocio("barberia");
    setAdminEmail("");
    setAdminNombre("");
    // El reload ocurre al cerrar el modal (ver onOpenChange): así la password se ve antes de recargar.
    setNuevaPassword(data.adminPassword ?? null);
    setHorarios(defaultHorarios());
  }

  async function toggleEstado(row: NegocioRow) {
    const next = row.estadoSuscripcion === "activa" ? "pausada" : "activa";
    const res = await fetch("/api/super-admin/negocios", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: row.id, estadoSuscripcion: next }),
    });
    if (!res.ok) {
      const data: unknown = await res.json().catch(() => null);
      toast.error(extractErrorMessage(data, "No se pudo cambiar el estado"));
      return;
    }
    setRows((prev) => prev.map((r) => (r.id === row.id ? { ...r, estadoSuscripcion: next } : r)));
  }

  return (
    <div className="space-y-6 p-4 md:space-y-8 md:p-8">
      <div>
        <p className="text-xs uppercase tracking-[0.3em] text-gold">Citas Rápidas</p>
        <h1 className="font-display text-3xl md:text-4xl">Super Admin</h1>
      </div>
      <form className="grid max-w-3xl gap-3 rounded-xl border border-white/10 bg-[#161616] p-4 md:grid-cols-2" onSubmit={createShop}>
        <Input placeholder="Nombre del negocio" value={nombre} onChange={(e) => setNombre(e.target.value)} required />
        <Input
          placeholder="slug (minúsculas, guiones)"
          value={slug}
          onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
          required
        />
        <Select value={tipoNegocio} onValueChange={(v) => setTipoNegocio(v as TipoNegocio)}>
          <SelectTrigger aria-label="Tipo de negocio">
            <SelectValue placeholder="Tipo de negocio" />
          </SelectTrigger>
          <SelectContent>
            {TIPO_NEGOCIO_OPCIONES.map((t) => (
              <SelectItem key={t} value={t}>
                {NICHO_LABELS[t].icono} {NICHO_LABELS[t].negocioPlural}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Input placeholder="Admin nombre" value={adminNombre} onChange={(e) => setAdminNombre(e.target.value)} required />
        <Input placeholder="Admin email" value={adminEmail} onChange={(e) => setAdminEmail(e.target.value)} required />
        <div className="md:col-span-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => setShowHorarios(!showHorarios)}
            className="w-full justify-between"
          >
            {/* whitespace-normal: neutraliza el whitespace-nowrap del Button base (58 chars no caben en 393px) */}
            <span className="whitespace-normal text-left">Configurar horarios {showHorarios ? "" : "(opcional — default 9-19, Dom cerrado)"}</span>
            <span>{showHorarios ? "▲" : "▼"}</span>
          </Button>
          {showHorarios && (
            <div className="mt-4">
              <HorariosFields value={horarios} onChange={setHorarios} />
            </div>
          )}
        </div>
        <Button variant="gold" type="submit">Crear tenant</Button>
      </form>
      <div className="overflow-x-auto">
        <Table className="min-w-[640px] md:min-w-0">
        <TableHeader>
          <TableRow>
            <TableHead>Negocio</TableHead>
            <TableHead>Plan</TableHead>
            <TableHead>Estado</TableHead>
            <TableHead>Citas</TableHead>
            <TableHead></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.id}>
              <TableCell>
                {row.nombre}
                <div className="text-xs text-subtle-foreground">/c/{row.slug}</div>
              </TableCell>
              <TableCell>{row.plan}</TableCell>
              <TableCell>
                <Badge variant={row.estadoSuscripcion === "activa" ? "gold" : "outline"}>{row.estadoSuscripcion}</Badge>
              </TableCell>
              <TableCell>{row._count.citas}</TableCell>
              <TableCell>
                <Button size="sm" variant="outline" onClick={() => void toggleEstado(row)}>
                  Pausar/Activar
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      </div>
      <Dialog
        open={nuevaPassword !== null}
        onOpenChange={(o) => {
          if (!o) {
            // Fuente única del reload: cubre el botón, la X, click afuera y ESC.
            window.location.reload();
          }
        }}
      >
        <DialogContent className="bg-[#161616] text-white">
          <DialogHeader>
            <DialogTitle>Contraseña del administrador</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-white/60">
            Copiala ahora y entregásela al negocio. No se vuelve a mostrar.
          </p>
          <code className="block break-all rounded-lg border border-white/10 bg-black/40 p-3 text-center text-base">
            {nuevaPassword}
          </code>
          <Button
            variant="gold"
            type="button"
            onClick={() => void navigator.clipboard.writeText(nuevaPassword ?? "")}
          >
            Copiar
          </Button>
          <DialogClose asChild>
            <Button variant="outline" type="button">Ya la copié, cerrar</Button>
          </DialogClose>
        </DialogContent>
      </Dialog>
    </div>
  );
}

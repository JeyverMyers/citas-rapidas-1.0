"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ImageUploader } from "@/components/image-uploader";
import { getLabels } from "@/lib/nicho";
import { extractErrorMessage } from "@/lib/utils";
import type { TipoNegocio } from "@prisma/client";

type Profesional = {
  id: string;
  nombre: string;
  fotoUrl: string | null;
  comision: number;
  activo: boolean;
};

export function ProfesionalesCrud({ negocioId, initial, tipoNegocio }: { negocioId: string; initial: Profesional[]; tipoNegocio: TipoNegocio }) {
  const L = getLabels(tipoNegocio);
  const [rows, setRows] = useState(initial);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Profesional | null>(null);
  const [confirming, setConfirming] = useState<Profesional | null>(null);
  const [nombre, setNombre] = useState("");
  const [fotoUrl, setFotoUrl] = useState("");
  const [comision, setComision] = useState(50);

  function openNew() {
    setEditing(null);
    setNombre("");
    setFotoUrl("");
    setComision(50);
    setOpen(true);
  }

  function openEdit(row: Profesional) {
    setEditing(row);
    setNombre(row.nombre);
    setFotoUrl(row.fotoUrl ?? "");
    setComision(row.comision);
    setOpen(true);
  }

  async function save() {
    // Fix Fase 3.5: preservar activo al editar (antes iba hardcoded true y reactivaba inactivos)
    const payload = { negocioId, nombre, fotoUrl, comision, activo: editing ? editing.activo : true, id: editing?.id };
    const res = await fetch("/api/profesionales", {
      method: editing ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      toast.error("No se pudo guardar");
      return;
    }
    toast.success("Guardado correctamente");
    window.location.reload();
  }

  async function remove(id: string) {
    const res = await fetch(`/api/profesionales?negocioId=${negocioId}&id=${id}`, { method: "DELETE" });
    if (!res.ok) {
      const data: unknown = await res.json().catch(() => null);
      toast.error(extractErrorMessage(data, "No se pudo eliminar")); // muestra el 409 del server
      return;
    }
    setRows((prev) => prev.filter((r) => r.id !== id));
    toast.success("Eliminado correctamente");
  }

  async function toggleActivo(row: Profesional) {
    const res = await fetch("/api/profesionales", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: row.id, negocioId, activo: !row.activo }),
    });
    if (!res.ok) {
      toast.error("No se pudo actualizar el estado");
      return;
    }
    setRows((prev) => prev.map((r) => (r.id === row.id ? { ...r, activo: !row.activo } : r)));
    toast.success(row.activo ? "Desactivado correctamente" : "Activado correctamente");
  }

  // Activos primero (sort estable: conserva orden por nombre del server dentro de cada grupo)
  const sorted = [...rows].sort((a, b) => (b.activo ? 1 : 0) - (a.activo ? 1 : 0));

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="font-display text-3xl sm:text-4xl">{L.profesionalPlural}</h1>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button variant="gold" onClick={openNew}>Nuevo</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editing ? `Editar ${L.profesionalSingular.toLowerCase()}` : `Nuevo ${L.profesionalSingular.toLowerCase()}`}</DialogTitle>
            </DialogHeader>
            <div className="space-y-3">
              <div className="space-y-1">
                <Label>Nombre</Label>
                <Input value={nombre} onChange={(e) => setNombre(e.target.value)} />
              </div>
              <div className="space-y-1">
                <Label>Foto</Label>
                <ImageUploader
                  currentUrl={fotoUrl}
                  type="profesional"
                  onUploaded={setFotoUrl}
                  aspect="circle"
                />
              </div>
              <div className="space-y-1">
                <Label>Comisión %</Label>
                <Input
                  type="text"
                  inputMode="numeric"
                  value={comision === 0 ? "" : comision}
                  onChange={(e) => {
                    const v = e.target.value.replace(/\D/g, "");
                    setComision(v === "" ? 0 : Number(v));
                  }}
                  placeholder="50"
                />
              </div>
              <Button variant="gold" onClick={() => void save()}>Guardar</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
      <Dialog open={!!confirming} onOpenChange={(o) => { if (!o) setConfirming(null); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Eliminar {L.profesionalSingular.toLowerCase()}</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            ¿Eliminar a {confirming?.nombre}? Si tiene citas asociadas no se podrá — desactívalo en su lugar.
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setConfirming(null)}>Cancelar</Button>
            <Button variant="destructive" onClick={() => { if (confirming) void remove(confirming.id); setConfirming(null); }}>
              Eliminar
            </Button>
          </div>
        </DialogContent>
      </Dialog>
      <div className="overflow-x-auto">
        <Table className="min-w-[520px] sm:min-w-0">
        <TableHeader>
          <TableRow>
            <TableHead>Nombre</TableHead>
            <TableHead>Comisión</TableHead>
            <TableHead>Estado</TableHead>
            <TableHead></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {sorted.map((row) => (
            <TableRow key={row.id}>
              <TableCell>{row.nombre}</TableCell>
              <TableCell>{row.comision}%</TableCell>
              <TableCell>
                <Badge variant={row.activo ? "gold" : "destructive"}>{row.activo ? "Activo" : "Inactivo"}</Badge>
              </TableCell>
              <TableCell className="space-x-2">
                <Button size="sm" variant="outline" onClick={() => openEdit(row)}>Editar</Button>
                <Button size="sm" variant="outline" onClick={() => void toggleActivo(row)}>
                  {row.activo ? "Desactivar" : "Activar"}
                </Button>
                <Button size="sm" variant="destructive" onClick={() => setConfirming(row)}>Eliminar</Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      </div>
    </div>
  );
}

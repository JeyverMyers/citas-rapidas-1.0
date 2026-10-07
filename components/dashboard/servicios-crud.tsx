"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatCOP } from "@/lib/utils";

type Servicio = { id: string; nombre: string; duracion: number; precio: number; activo: boolean };

export function ServiciosCrud({ negocioId, initial }: { negocioId: string; initial: Servicio[] }) {
  const [rows, setRows] = useState(initial);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Servicio | null>(null);
  const [nombre, setNombre] = useState("");
  const [duracion, setDuracion] = useState(40);
  const [precio, setPrecio] = useState(35000);

  function openNew() {
    setEditing(null);
    setNombre("");
    setDuracion(40);
    setPrecio(35000);
    setOpen(true);
  }

  function openEdit(row: Servicio) {
    setEditing(row);
    setNombre(row.nombre);
    setDuracion(row.duracion);
    setPrecio(row.precio);
    setOpen(true);
  }

  async function save() {
    const res = await fetch("/api/servicios", {
      method: editing ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: editing?.id, negocioId, nombre, duracion, precio, activo: true }),
    });
    if (!res.ok) {
      toast.error("No se pudo guardar");
      return;
    }
    toast.success("Servicio guardado");
    window.location.reload();
  }

  async function remove(id: string) {
    const res = await fetch(`/api/servicios?negocioId=${negocioId}&id=${id}`, { method: "DELETE" });
    if (!res.ok) {
      toast.error("No se pudo eliminar");
      return;
    }
    setRows((prev) => prev.filter((r) => r.id !== id));
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="font-display text-3xl sm:text-4xl">Servicios</h1>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button variant="gold" onClick={openNew}>Nuevo</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editing ? "Editar servicio" : "Nuevo servicio"}</DialogTitle>
            </DialogHeader>
            <div className="space-y-3">
              <div className="space-y-1">
                <Label>Nombre</Label>
                <Input value={nombre} onChange={(e) => setNombre(e.target.value)} />
              </div>
              <div className="space-y-1">
                <Label>Duración (min)</Label>
                <Input
                  type="text"
                  inputMode="numeric"
                  value={duracion === 0 ? "" : duracion}
                  onChange={(e) => {
                    const v = e.target.value.replace(/\D/g, "");
                    setDuracion(v === "" ? 0 : Number(v));
                  }}
                  placeholder="40"
                />
              </div>
              <div className="space-y-1">
                <Label>Precio</Label>
                <Input
                  type="text"
                  inputMode="numeric"
                  value={precio === 0 ? "" : precio}
                  onChange={(e) => {
                    const v = e.target.value.replace(/\D/g, "");
                    setPrecio(v === "" ? 0 : Number(v));
                  }}
                  placeholder="35000"
                />
              </div>
              <Button variant="gold" onClick={() => void save()}>Guardar</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
      <div className="overflow-x-auto">
        <Table className="min-w-0">
        <TableHeader>
          <TableRow>
            <TableHead>Nombre</TableHead>
            <TableHead>Duración</TableHead>
            <TableHead>Precio</TableHead>
            <TableHead></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.id}>
              <TableCell>{row.nombre}</TableCell>
              <TableCell>{row.duracion} min</TableCell>
              <TableCell>{formatCOP(row.precio)}</TableCell>
              <TableCell>
                {/* Mobile: apilados (la tabla cabe sin scroll horizontal). ≥640px: en fila. */}
                <div className="flex flex-col gap-1 sm:flex-row sm:space-x-2">
                  <Button size="sm" variant="outline" onClick={() => openEdit(row)}>Editar</Button>
                  <Button size="sm" variant="destructive" onClick={() => void remove(row.id)}>Eliminar</Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      </div>
    </div>
  );
}

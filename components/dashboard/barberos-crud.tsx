"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

type Barbero = {
  id: string;
  nombre: string;
  fotoUrl: string | null;
  comision: number;
  activo: boolean;
};

export function BarberosCrud({ barberiaId, initial }: { barberiaId: string; initial: Barbero[] }) {
  const [rows, setRows] = useState(initial);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Barbero | null>(null);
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

  function openEdit(row: Barbero) {
    setEditing(row);
    setNombre(row.nombre);
    setFotoUrl(row.fotoUrl ?? "");
    setComision(row.comision);
    setOpen(true);
  }

  async function save() {
    const payload = { barberiaId, nombre, fotoUrl, comision, activo: true, id: editing?.id };
    const res = await fetch("/api/barberos", {
      method: editing ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      toast.error("No se pudo guardar");
      return;
    }
    toast.success("Barbero guardado");
    window.location.reload();
  }

  async function remove(id: string) {
    const res = await fetch(`/api/barberos?barberiaId=${barberiaId}&id=${id}`, { method: "DELETE" });
    if (!res.ok) {
      toast.error("No se pudo eliminar");
      return;
    }
    setRows((prev) => prev.filter((r) => r.id !== id));
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-4xl">Barberos</h1>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button variant="gold" onClick={openNew}>Nuevo</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editing ? "Editar barbero" : "Nuevo barbero"}</DialogTitle>
            </DialogHeader>
            <div className="space-y-3">
              <div className="space-y-1">
                <Label>Nombre</Label>
                <Input value={nombre} onChange={(e) => setNombre(e.target.value)} />
              </div>
              <div className="space-y-1">
                <Label>Foto URL</Label>
                <Input value={fotoUrl} onChange={(e) => setFotoUrl(e.target.value)} />
              </div>
              <div className="space-y-1">
                <Label>Comisión %</Label>
                <Input type="number" value={comision} onChange={(e) => setComision(Number(e.target.value))} />
              </div>
              <Button variant="gold" onClick={() => void save()}>Guardar</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nombre</TableHead>
            <TableHead>Comisión</TableHead>
            <TableHead>Activo</TableHead>
            <TableHead></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.id}>
              <TableCell>{row.nombre}</TableCell>
              <TableCell>{row.comision}%</TableCell>
              <TableCell>{row.activo ? "Sí" : "No"}</TableCell>
              <TableCell className="space-x-2">
                <Button size="sm" variant="outline" onClick={() => openEdit(row)}>Editar</Button>
                <Button size="sm" variant="destructive" onClick={() => void remove(row.id)}>Eliminar</Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

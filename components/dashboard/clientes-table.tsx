"use client";

import { useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatFechaDB, formatInstanteBogota } from "@/lib/utils";

type Cliente = {
  id: string;
  nombre: string;
  telefono: string;
  totalVisitas: number;
  ultimaVisita: string | Date | null;
  notas: string | null;
  citas: { id: string; fecha: string | Date; servicio: { nombre: string } }[];
};

export function ClientesTable({ initial }: { initial: Cliente[] }) {
  const [q, setQ] = useState("");
  const rows = useMemo(
    () =>
      initial.filter(
        (c) =>
          c.nombre.toLowerCase().includes(q.toLowerCase()) || c.telefono.includes(q),
      ),
    [initial, q],
  );

  return (
    <div className="space-y-4">
      <h1 className="font-display text-3xl sm:text-4xl">Clientes</h1>
      <Input placeholder="Buscar por nombre o WhatsApp" value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="overflow-x-auto">
        <Table className="min-w-[640px] sm:min-w-0">
        <TableHeader>
          <TableRow>
            <TableHead>Nombre</TableHead>
            <TableHead>Teléfono</TableHead>
            <TableHead>Visitas</TableHead>
            <TableHead>Última visita</TableHead>
            <TableHead>Historial</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((c) => (
            <TableRow key={c.id}>
              <TableCell>{c.nombre}</TableCell>
              <TableCell>{c.telefono}</TableCell>
              <TableCell>{c.totalVisitas}</TableCell>
              {/* D-106: ultimaVisita es un instante (Bogotá); cita.fecha es DATE (sin correr de día). */}
              <TableCell>{c.ultimaVisita ? formatInstanteBogota(c.ultimaVisita) : "—"}</TableCell>
              <TableCell className="text-xs text-white/60">
                {c.citas.map((cita) => `${formatFechaDB(cita.fecha)} ${cita.servicio.nombre}`).join(" · ") || "Sin citas"}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      </div>
    </div>
  );
}

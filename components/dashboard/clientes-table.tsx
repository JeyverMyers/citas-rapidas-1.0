"use client";

import { useMemo, useState } from "react";
import { PanelInput } from "@/components/ui/panel/panel-input";
import { PanelTable, PanelTableCell, PanelTableRow, type PanelColumn } from "@/components/ui/panel/panel-table";
import { EncabezadoPagina, EstadoVacio } from "@/components/dashboard/panel-comun";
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

const COLUMNAS: PanelColumn[] = [
  { key: "nombre", label: "Nombre" },
  { key: "telefono", label: "Teléfono" },
  { key: "visitas", label: "Visitas", numeric: true },
  { key: "ultima", label: "Última visita" },
  { key: "historial", label: "Historial" },
];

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
  const total = initial.length;

  return (
    <div className="space-y-6">
      <EncabezadoPagina
        titulo="Clientes"
        descripcion={total === 0 ? undefined : total === 1 ? "1 cliente registrado" : `${total} clientes registrados`}
      />
      {total === 0 ? (
        <EstadoVacio
          titulo="Todavía no tienes clientes"
          detalle="Aparecen aquí cuando alguien reserva desde tu página."
        />
      ) : (
        <>
          <div className="max-w-md">
            <PanelInput
              label="Buscar"
              type="search"
              placeholder="Nombre o WhatsApp"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
          {rows.length === 0 ? (
            <EstadoVacio titulo={`Ningún cliente coincide con "${q}"`} detalle="Revisa el nombre o prueba con el número." />
          ) : (
            // D-108: la tabla se desplaza dentro de su caja en el celular, no la página.
            <PanelTable columns={COLUMNAS} caption="Clientes del negocio">
              {rows.map((c) => (
                <PanelTableRow key={c.id}>
                  <PanelTableCell className="font-medium">{c.nombre}</PanelTableCell>
                  <PanelTableCell className="tabular-nums text-pd-text-secondary">{c.telefono}</PanelTableCell>
                  <PanelTableCell numeric>{c.totalVisitas}</PanelTableCell>
                  {/* D-106: ultimaVisita es un instante (Bogotá); cita.fecha es DATE (sin correr de día). */}
                  <PanelTableCell className="whitespace-nowrap text-pd-text-secondary">
                    {c.ultimaVisita ? formatInstanteBogota(c.ultimaVisita) : "—"}
                  </PanelTableCell>
                  <PanelTableCell>
                    <div className="w-64 whitespace-normal text-xs leading-relaxed text-pd-text-secondary">
                      {c.citas.map((cita) => `${formatFechaDB(cita.fecha)} ${cita.servicio.nombre}`).join(" · ") || "Sin citas"}
                    </div>
                  </PanelTableCell>
                </PanelTableRow>
              ))}
            </PanelTable>
          )}
        </>
      )}
    </div>
  );
}

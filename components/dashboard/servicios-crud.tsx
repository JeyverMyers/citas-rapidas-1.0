"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PanelButton } from "@/components/ui/panel/panel-button";
import { PanelInput } from "@/components/ui/panel/panel-input";
import { PanelTable, PanelTableCell, PanelTableRow, type PanelColumn } from "@/components/ui/panel/panel-table";
import { DIALOGO_PANEL, DIALOGO_PANEL_TITULO, EncabezadoPagina, EstadoVacio } from "@/components/dashboard/panel-comun";
import { formatCOP } from "@/lib/utils";

type Servicio = { id: string; nombre: string; duracion: number; precio: number; activo: boolean };

const COLUMNAS: PanelColumn[] = [
  { key: "nombre", label: "Nombre" },
  { key: "duracion", label: "Duración", numeric: true },
  { key: "precio", label: "Precio", numeric: true },
  { key: "acciones", label: "Acciones", align: "right" },
];

const soloDigitos = (v: string) => {
  const d = v.replace(/\D/g, "");
  return d === "" ? 0 : Number(d);
};

export function ServiciosCrud({ negocioId, initial }: { negocioId: string; initial: Servicio[] }) {
  const [rows, setRows] = useState(initial);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Servicio | null>(null);
  const [confirming, setConfirming] = useState<Servicio | null>(null);
  const [saving, setSaving] = useState(false);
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
    setSaving(true);
    const res = await fetch("/api/servicios", {
      method: editing ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: editing?.id, negocioId, nombre, duracion, precio, activo: true }),
    });
    if (!res.ok) {
      setSaving(false);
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
    toast.success("Servicio eliminado");
  }

  const botonNuevo = (
    <PanelButton onClick={openNew}>
      <Plus className="h-4 w-4" aria-hidden="true" />
      Nuevo servicio
    </PanelButton>
  );

  return (
    <div className="space-y-6">
      <EncabezadoPagina titulo="Servicios" descripcion="Lo que tus clientes pueden reservar desde tu página." accion={rows.length > 0 ? botonNuevo : undefined} />
      {rows.length === 0 ? (
        <EstadoVacio
          titulo="Todavía no tienes servicios"
          detalle="Agrega al menos uno para que tus clientes puedan reservar."
          accion={botonNuevo}
        />
      ) : (
        <PanelTable columns={COLUMNAS} caption="Servicios del negocio">
          {rows.map((row) => (
            <PanelTableRow key={row.id}>
              <PanelTableCell className="font-medium">{row.nombre}</PanelTableCell>
              <PanelTableCell numeric className="text-pd-text-secondary">{row.duracion} min</PanelTableCell>
              <PanelTableCell numeric>{formatCOP(row.precio)}</PanelTableCell>
              <PanelTableCell align="right">
                <div className="flex justify-end gap-1">
                  <PanelButton variant="ghost" className="px-3 py-2" onClick={() => openEdit(row)}>
                    Editar
                  </PanelButton>
                  <PanelButton variant="ghost" className="px-3 py-2 text-pd-danger" onClick={() => setConfirming(row)}>
                    Eliminar
                  </PanelButton>
                </div>
              </PanelTableCell>
            </PanelTableRow>
          ))}
        </PanelTable>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className={DIALOGO_PANEL}>
          <DialogHeader>
            <DialogTitle className={DIALOGO_PANEL_TITULO}>{editing ? "Editar servicio" : "Nuevo servicio"}</DialogTitle>
          </DialogHeader>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              void save();
            }}
          >
            <PanelInput label="Nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} required />
            <div className="grid grid-cols-2 gap-4">
              <PanelInput
                label="Duración"
                hint="En minutos"
                inputMode="numeric"
                value={duracion === 0 ? "" : duracion}
                onChange={(e) => setDuracion(soloDigitos(e.target.value))}
                placeholder="40"
              />
              <PanelInput
                label="Precio"
                hint="En pesos, sin puntos"
                inputMode="numeric"
                value={precio === 0 ? "" : precio}
                onChange={(e) => setPrecio(soloDigitos(e.target.value))}
                placeholder="35000"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <PanelButton variant="secondary" onClick={() => setOpen(false)}>
                Cancelar
              </PanelButton>
              <PanelButton type="submit" loading={saving} disabled={!nombre.trim() || duracion === 0}>
                Guardar
              </PanelButton>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={!!confirming} onOpenChange={(o) => { if (!o) setConfirming(null); }}>
        <DialogContent className={DIALOGO_PANEL}>
          <DialogHeader>
            <DialogTitle className={DIALOGO_PANEL_TITULO}>Eliminar servicio</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-pd-text-secondary">
            ¿Eliminar &quot;{confirming?.nombre}&quot;? Ya no se podrá reservar desde tu página.
          </p>
          <div className="flex justify-end gap-2">
            <PanelButton variant="secondary" onClick={() => setConfirming(null)}>
              Cancelar
            </PanelButton>
            <PanelButton
              variant="danger"
              onClick={() => {
                if (confirming) void remove(confirming.id);
                setConfirming(null);
              }}
            >
              Eliminar
            </PanelButton>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

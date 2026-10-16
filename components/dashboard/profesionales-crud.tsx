"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PanelButton } from "@/components/ui/panel/panel-button";
import { PanelInput } from "@/components/ui/panel/panel-input";
import { PanelTable, PanelTableCell, PanelTableRow, type PanelColumn } from "@/components/ui/panel/panel-table";
import { ImageUploader } from "@/components/image-uploader";
import {
  DIALOGO_PANEL,
  DIALOGO_PANEL_TITULO,
  EncabezadoPagina,
  EstadoVacio,
  EtiquetaEstado,
} from "@/components/dashboard/panel-comun";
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

const COLUMNAS: PanelColumn[] = [
  { key: "nombre", label: "Nombre" },
  { key: "comision", label: "Comisión", numeric: true },
  { key: "estado", label: "Estado" },
  { key: "acciones", label: "Acciones", align: "right" },
];

export function ProfesionalesCrud({ negocioId, initial, tipoNegocio }: { negocioId: string; initial: Profesional[]; tipoNegocio: TipoNegocio }) {
  const L = getLabels(tipoNegocio);
  const singular = L.profesionalSingular.toLowerCase();
  const [rows, setRows] = useState(initial);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Profesional | null>(null);
  const [confirming, setConfirming] = useState<Profesional | null>(null);
  const [saving, setSaving] = useState(false);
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
    setSaving(true);
    // Fix Fase 3.5: preservar activo al editar (antes iba hardcoded true y reactivaba inactivos)
    const payload = { negocioId, nombre, fotoUrl, comision, activo: editing ? editing.activo : true, id: editing?.id };
    const res = await fetch("/api/profesionales", {
      method: editing ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      setSaving(false);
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
  const activos = rows.filter((r) => r.activo).length;

  const botonNuevo = (
    <PanelButton onClick={openNew}>
      <Plus className="h-4 w-4" aria-hidden="true" />
      Nuevo {singular}
    </PanelButton>
  );

  return (
    <div className="space-y-6">
      <EncabezadoPagina
        titulo={L.profesionalPlural}
        descripcion={rows.length > 0 ? `${activos} de ${rows.length} activos` : undefined}
        accion={rows.length > 0 ? botonNuevo : undefined}
      />
      {rows.length === 0 ? (
        <EstadoVacio
          titulo={`Todavía no tienes ${L.profesionalPlural.toLowerCase()}`}
          detalle="Agrega a quienes atienden para que tus clientes puedan elegir con quién reservar."
          accion={botonNuevo}
        />
      ) : (
        <PanelTable columns={COLUMNAS} caption={`${L.profesionalPlural} del negocio`}>
          {sorted.map((row) => (
            <PanelTableRow key={row.id}>
              <PanelTableCell className="font-medium">
                <span className="flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-pd-surface-3 text-xs font-semibold text-pd-text-primary"
                  >
                    {row.fotoUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element -- miniatura de 32px, ya optimizada al subir
                      <img src={row.fotoUrl} alt="" className="h-full w-full object-cover" />
                    ) : (
                      row.nombre.trim().charAt(0).toUpperCase()
                    )}
                  </span>
                  <span className={row.activo ? undefined : "text-pd-text-secondary"}>{row.nombre}</span>
                </span>
              </PanelTableCell>
              <PanelTableCell numeric>{row.comision}%</PanelTableCell>
              <PanelTableCell>
                <EtiquetaEstado activo={row.activo}>{row.activo ? "Activo" : "Inactivo"}</EtiquetaEstado>
              </PanelTableCell>
              <PanelTableCell align="right">
                <div className="flex justify-end gap-1">
                  <PanelButton variant="ghost" className="px-3 py-2" onClick={() => openEdit(row)}>
                    Editar
                  </PanelButton>
                  <PanelButton variant="ghost" className="px-3 py-2" onClick={() => void toggleActivo(row)}>
                    {row.activo ? "Desactivar" : "Activar"}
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
            <DialogTitle className={DIALOGO_PANEL_TITULO}>{editing ? `Editar ${singular}` : `Nuevo ${singular}`}</DialogTitle>
          </DialogHeader>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              void save();
            }}
          >
            <PanelInput label="Nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} required />
            <div className="grid gap-2">
              <span className="text-sm font-medium tracking-[-0.17px] text-pd-text-primary">Foto</span>
              <ImageUploader currentUrl={fotoUrl} type="profesional" onUploaded={setFotoUrl} aspect="circle" />
            </div>
            <PanelInput
              label="Comisión"
              hint="Porcentaje de cada servicio que le corresponde"
              inputMode="numeric"
              value={comision === 0 ? "" : comision}
              onChange={(e) => {
                const v = e.target.value.replace(/\D/g, "");
                setComision(v === "" ? 0 : Number(v));
              }}
              placeholder="50"
            />
            <div className="flex justify-end gap-2 pt-2">
              <PanelButton variant="secondary" onClick={() => setOpen(false)}>
                Cancelar
              </PanelButton>
              <PanelButton type="submit" loading={saving} disabled={!nombre.trim()}>
                Guardar
              </PanelButton>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={!!confirming} onOpenChange={(o) => { if (!o) setConfirming(null); }}>
        <DialogContent className={DIALOGO_PANEL}>
          <DialogHeader>
            <DialogTitle className={DIALOGO_PANEL_TITULO}>Eliminar {singular}</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-pd-text-secondary">
            ¿Eliminar a {confirming?.nombre}? Si tiene citas asociadas no se podrá — desactívalo en su lugar.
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

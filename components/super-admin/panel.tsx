"use client";

import { FormEvent, useId, useState } from "react";
import { ChevronDown, Copy } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogClose, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { HorariosFields, HorarioDia } from "@/components/horarios-fields";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PanelButton } from "@/components/ui/panel/panel-button";
import { PanelCard } from "@/components/ui/panel/panel-card";
import { PanelInput } from "@/components/ui/panel/panel-input";
import { PanelTable, PanelTableCell, PanelTableRow, type PanelColumn } from "@/components/ui/panel/panel-table";
import {
  DIALOGO_PANEL,
  DIALOGO_PANEL_TITULO,
  EncabezadoPagina,
  EstadoVacio,
  EtiquetaEstado,
} from "@/components/dashboard/panel-comun";
import { NICHO_LABELS, TIPO_NEGOCIO_OPCIONES } from "@/lib/nicho";
import { cn, extractErrorMessage } from "@/lib/utils";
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

const COLUMNAS: PanelColumn[] = [
  { key: "negocio", label: "Negocio" },
  { key: "plan", label: "Plan" },
  { key: "estado", label: "Estado" },
  { key: "citas", label: "Citas", numeric: true },
  { key: "acciones", label: "Acciones", align: "right" },
];

const ETIQUETA_ESTADO: Record<string, string> = {
  pendiente: "Pendiente",
  activa: "Activa",
  vencida: "Vencida",
  pausada: "Pausada",
  cancelada: "Cancelada",
  suspendida: "Suspendida",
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
  const [creando, setCreando] = useState(false);
  const tipoId = useId();
  const horariosId = useId();

  async function createShop(e: FormEvent) {
    e.preventDefault();
    setCreando(true);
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
    setCreando(false);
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

  async function copiar(texto: string) {
    try {
      await navigator.clipboard.writeText(texto);
      toast.success("Copiada al portapapeles");
    } catch {
      toast.error("No se pudo copiar; selecciónala y cópiala a mano");
    }
  }

  const activos = rows.filter((r) => r.estadoSuscripcion === "activa").length;

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4 md:space-y-8 md:p-8">
      <EncabezadoPagina
        titulo="Super Admin"
        descripcion={rows.length > 0 ? `${rows.length} negocios · ${activos} con suscripción activa` : undefined}
      />

      <PanelCard title="Nuevo negocio" description="Crea el negocio y su administrador. La contraseña se muestra una sola vez.">
        <form className="grid gap-5 md:grid-cols-2" onSubmit={createShop}>
          <PanelInput label="Nombre del negocio" value={nombre} onChange={(e) => setNombre(e.target.value)} required />
          <PanelInput
            label="Slug"
            hint={slug ? `Su página: /c/${slug}` : "Minúsculas, números y guiones"}
            value={slug}
            onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
            required
          />
          <div className="grid gap-2">
            <span id={tipoId} className="text-sm font-medium tracking-[-0.17px] text-pd-text-primary">
              Tipo de negocio
            </span>
            <Select value={tipoNegocio} onValueChange={(v) => setTipoNegocio(v as TipoNegocio)}>
              <SelectTrigger
                aria-labelledby={tipoId}
                className="h-10 rounded-pd border-pd-border-input bg-pd-canvas text-sm text-pd-text-primary focus:ring-1 focus:ring-pd-accent focus:ring-offset-0"
              >
                <SelectValue placeholder="Tipo de negocio" />
              </SelectTrigger>
              <SelectContent className="rounded-pd border-pd-border-medium bg-pd-surface-2 font-pd text-pd-text-primary">
                {TIPO_NEGOCIO_OPCIONES.map((t) => (
                  <SelectItem key={t} value={t}>
                    {NICHO_LABELS[t].icono} {NICHO_LABELS[t].negocioPlural}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <PanelInput label="Nombre del administrador" value={adminNombre} onChange={(e) => setAdminNombre(e.target.value)} required />
          <PanelInput
            label="Correo del administrador"
            type="email"
            autoComplete="off"
            value={adminEmail}
            onChange={(e) => setAdminEmail(e.target.value)}
            required
          />
          <div className="md:col-span-2">
            <button
              type="button"
              aria-expanded={showHorarios}
              aria-controls={horariosId}
              onClick={() => setShowHorarios(!showHorarios)}
              className="flex w-full items-center justify-between gap-3 rounded-pd border border-pd-border-strong px-4 py-3 text-left text-sm text-pd-text-primary transition-colors duration-fast hover:bg-pd-surface-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pd-accent"
            >
              <span>
                <span className="font-medium">Horario de atención</span>
                {!showHorarios && (
                  <span className="block text-pd-text-secondary">Opcional. Por defecto: lunes a sábado de 9:00 a 19:00, domingo cerrado</span>
                )}
              </span>
              <ChevronDown
                aria-hidden="true"
                className={cn("h-4 w-4 shrink-0 text-pd-text-secondary transition-transform duration-fast", showHorarios && "rotate-180")}
              />
            </button>
            {showHorarios && (
              <div id={horariosId} className="mt-4">
                <HorariosFields value={horarios} onChange={setHorarios} />
              </div>
            )}
          </div>
          <div className="md:col-span-2">
            <PanelButton type="submit" loading={creando}>
              Crear tenant
            </PanelButton>
          </div>
        </form>
      </PanelCard>

      {rows.length === 0 ? (
        <EstadoVacio titulo="Todavía no hay negocios" detalle="Crea el primero con el formulario de arriba." />
      ) : (
        <PanelTable columns={COLUMNAS} caption="Negocios de la plataforma">
          {rows.map((row) => (
            <PanelTableRow key={row.id}>
              <PanelTableCell>
                <span className="block font-medium">{row.nombre}</span>
                <span className="block text-xs text-pd-text-secondary">/c/{row.slug}</span>
              </PanelTableCell>
              <PanelTableCell>
                <span className="font-pd-mono text-xs uppercase tracking-[0.85px] text-pd-text-secondary">{row.plan}</span>
              </PanelTableCell>
              <PanelTableCell>
                <EtiquetaEstado activo={row.estadoSuscripcion === "activa"}>
                  {ETIQUETA_ESTADO[row.estadoSuscripcion] ?? row.estadoSuscripcion}
                </EtiquetaEstado>
              </PanelTableCell>
              <PanelTableCell numeric>{row._count.citas}</PanelTableCell>
              <PanelTableCell align="right">
                <PanelButton variant="secondary" className="px-3 py-2" onClick={() => void toggleEstado(row)}>
                  {row.estadoSuscripcion === "activa" ? "Pausar" : "Activar"}
                </PanelButton>
              </PanelTableCell>
            </PanelTableRow>
          ))}
        </PanelTable>
      )}

      <Dialog
        open={nuevaPassword !== null}
        onOpenChange={(o) => {
          if (!o) {
            // Fuente única del reload: cubre el botón, la X, click afuera y ESC.
            window.location.reload();
          }
        }}
      >
        <DialogContent className={DIALOGO_PANEL}>
          <DialogHeader>
            <DialogTitle className={DIALOGO_PANEL_TITULO}>Contraseña del administrador</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-pd-text-secondary">Cópiala ahora y entrégasela al negocio. No se vuelve a mostrar.</p>
          <code className="block break-all rounded-pd border border-pd-border-medium bg-pd-canvas p-3 text-center font-pd-mono text-base tabular-nums text-pd-text-primary">
            {nuevaPassword}
          </code>
          <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
            <DialogClose asChild>
              <PanelButton variant="secondary">Ya la copié, cerrar</PanelButton>
            </DialogClose>
            <PanelButton onClick={() => void copiar(nuevaPassword ?? "")}>
              <Copy className="h-4 w-4" aria-hidden="true" />
              Copiar
            </PanelButton>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

"use client";

import { FormEvent, useId, useState } from "react";
import { toast } from "sonner";
import { ImageUploader } from "@/components/image-uploader";
import { PanelButton } from "@/components/ui/panel/panel-button";
import { PanelCard } from "@/components/ui/panel/panel-card";
import { PanelInput } from "@/components/ui/panel/panel-input";
import { colorTenantPanel } from "@/lib/panel-tenant";

type Config = {
  id: string;
  nombre: string;
  logoUrl: string | null;
  colorPrimario: string;
  whatsapp: string | null;
  instagram: string | null;
  direccion: string | null;
};

const ETIQUETA = "text-sm font-medium tracking-[-0.17px] text-pd-text-primary";

export function ConfigForm({ initial }: { initial: Config }) {
  const [form, setForm] = useState(initial);
  const [saving, setSaving] = useState(false);
  const colorId = useId();
  // §12.6: si el color no se distingue sobre la tarjeta, el panel lo aclara. Se avisa para que no sorprenda.
  const colorEnPanel = colorTenantPanel(form.colorPrimario);
  const seAclara = colorEnPanel.toLowerCase() !== form.colorPrimario.toLowerCase();

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    const res = await fetch("/api/negocios/config", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ negocioId: form.id, ...form }),
    });
    setSaving(false);
    if (!res.ok) {
      toast.error("No se pudo guardar");
      return;
    }
    toast.success("Configuración actualizada");
  }

  return (
    <PanelCard title="Datos del negocio" description="Lo que ven tus clientes en tu página de reservas.">
      <form className="max-w-xl space-y-5" onSubmit={onSubmit}>
        <PanelInput label="Nombre" value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} />
        <div className="grid gap-2">
          <span className={ETIQUETA}>Logo</span>
          <ImageUploader currentUrl={form.logoUrl} type="logo" onUploaded={(url) => setForm({ ...form, logoUrl: url })} />
        </div>
        <div className="grid gap-2">
          <label htmlFor={colorId} className={ETIQUETA}>
            Color principal
          </label>
          <div className="flex items-center gap-3">
            <input
              id={colorId}
              type="color"
              value={form.colorPrimario}
              onChange={(e) => setForm({ ...form, colorPrimario: e.target.value })}
              className="h-10 w-14 cursor-pointer rounded-pd border border-pd-border-input bg-pd-canvas p-1 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-pd-accent"
            />
            <span className="font-pd-mono text-xs uppercase tracking-[0.85px] text-pd-text-secondary">{form.colorPrimario}</span>
          </div>
          {seAclara && (
            <p className="flex items-center gap-2 text-sm text-pd-text-secondary">
              <span aria-hidden="true" className="h-3 w-3 shrink-0 rounded-sm" style={{ backgroundColor: colorEnPanel }} />
              En este panel se muestra un poco más claro para que se distinga sobre el fondo oscuro.
            </p>
          )}
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <PanelInput
            label="WhatsApp"
            inputMode="tel"
            value={form.whatsapp ?? ""}
            onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
          />
          <PanelInput
            label="Instagram"
            value={form.instagram ?? ""}
            onChange={(e) => setForm({ ...form, instagram: e.target.value })}
          />
        </div>
        <PanelInput label="Dirección" value={form.direccion ?? ""} onChange={(e) => setForm({ ...form, direccion: e.target.value })} />
        <PanelButton type="submit" loading={saving}>
          Guardar cambios
        </PanelButton>
      </form>
    </PanelCard>
  );
}

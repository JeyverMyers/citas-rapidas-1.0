"use client";

import { FormEvent, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ImageUploader } from "@/components/image-uploader";

type Config = {
  id: string;
  nombre: string;
  logoUrl: string | null;
  colorPrimario: string;
  whatsapp: string | null;
  instagram: string | null;
  direccion: string | null;
};

export function ConfigForm({ initial }: { initial: Config }) {
  const [form, setForm] = useState(initial);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/barberias/config", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ barberiaId: form.id, ...form }),
    });
    if (!res.ok) {
      toast.error("No se pudo guardar");
      return;
    }
    toast.success("Configuración actualizada");
  }

  return (
    <form className="max-w-xl space-y-4" onSubmit={onSubmit}>
      <h1 className="font-display text-4xl">Configuración</h1>
      <div className="space-y-1">
        <Label>Nombre</Label>
        <Input value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} />
      </div>
      <div className="space-y-1">
        <Label>Logo</Label>
        <ImageUploader
          currentUrl={form.logoUrl}
          type="logo"
          onUploaded={(url) => setForm({ ...form, logoUrl: url })}
        />
      </div>
      <div className="space-y-1">
        <Label>Color primario</Label>
        <Input type="color" value={form.colorPrimario} onChange={(e) => setForm({ ...form, colorPrimario: e.target.value })} />
      </div>
      <div className="space-y-1">
        <Label>WhatsApp</Label>
        <Input value={form.whatsapp ?? ""} onChange={(e) => setForm({ ...form, whatsapp: e.target.value })} />
      </div>
      <div className="space-y-1">
        <Label>Instagram</Label>
        <Input value={form.instagram ?? ""} onChange={(e) => setForm({ ...form, instagram: e.target.value })} />
      </div>
      <div className="space-y-1">
        <Label>Dirección</Label>
        <Input value={form.direccion ?? ""} onChange={(e) => setForm({ ...form, direccion: e.target.value })} />
      </div>
      <Button type="submit" variant="gold">Guardar</Button>
    </form>
  );
}

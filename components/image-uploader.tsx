"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { toast } from "sonner";
import { Upload } from "lucide-react";
import { PanelButton } from "@/components/ui/panel/panel-button";

type UploadType = "logo" | "profesional";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_SIZE = 2 * 1024 * 1024; // 2MB
// D-133: solo se usa en los dos paneles (negocio y super-admin), los dos en el mundo Dovetail (§12).

export function ImageUploader({
  currentUrl,
  type,
  onUploaded,
  aspect = "square",
}: {
  currentUrl: string | null | undefined;
  type: UploadType;
  onUploaded: (url: string) => void;
  aspect?: "square" | "circle";
}) {
  const [preview, setPreview] = useState<string | null>(currentUrl ?? null);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleFile(file: File) {
    if (!ALLOWED_TYPES.includes(file.type)) {
      toast.error("Formato no permitido (JPG, PNG o WebP)");
      return;
    }
    if (file.size > MAX_SIZE) {
      toast.error("Máximo 2MB");
      return;
    }
    const objectUrl = URL.createObjectURL(file);
    setPreview(objectUrl); // preview optimista
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("type", type);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = (await res.json().catch(() => null)) as { url?: string; error?: string } | null;

      if (!res.ok || !data?.url) {
        setPreview(currentUrl ?? null); // rollback
        toast.error(data?.error ?? "No se pudo subir la imagen");
        return;
      }
      URL.revokeObjectURL(objectUrl);
      setPreview(data.url);
      onUploaded(data.url);
      toast.success("Imagen subida");
    } catch {
      setPreview(currentUrl ?? null); // rollback
      toast.error("Error de red");
    } finally {
      setLoading(false);
    }
  }

  const size = aspect === "circle" ? 80 : 96;

  return (
    <div className="flex items-center gap-4">
      <div
        className={`relative shrink-0 overflow-hidden border border-pd-border-input bg-pd-canvas ${aspect === "circle" ? "rounded-full" : "rounded-pd"}`}
        style={{ width: size, height: size }}
      >
        {preview ? (
          <Image src={preview} alt="Vista previa" fill unoptimized={preview.startsWith("blob:")} className="object-cover" />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-pd-text-secondary">
            <Upload className="h-6 w-6" aria-hidden="true" />
          </div>
        )}
      </div>
      <div className="space-y-2">
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void handleFile(file);
            e.target.value = ""; // permite re-elegir el mismo archivo
          }}
        />
        <PanelButton variant="secondary" loading={loading} onClick={() => inputRef.current?.click()}>
          {!loading && <Upload className="h-4 w-4" aria-hidden="true" />}
          {preview ? "Cambiar imagen" : "Subir imagen"}
        </PanelButton>
        <p className="text-xs text-pd-text-secondary">JPG, PNG o WebP · máx 2MB</p>
      </div>
    </div>
  );
}

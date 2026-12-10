"use client";

import { useEffect, useState, type ReactNode } from "react";
import Image from "next/image";
import { Download, EllipsisVertical, Share, SquarePlus } from "lucide-react";
import { URL_APK, URL_INSTALADOR_WINDOWS } from "@/lib/descargas";

// Evento no estándar de Chrome/Android para ofrecer la instalación de la PWA.
type EventoInstalacion = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

// Instalar la app (PWA): botón real donde el navegador lo permite; en iPhone, los pasos de Safari.
// D-137/D-138: además, APK e instalador de Windows, y un QR a /descargar para mostrar en el negocio.
const enlaceDescarga =
  "font-medium text-dock-cobalt underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dock-cobalt";

export function InstalarApp() {
  const [evento, setEvento] = useState<EventoInstalacion | null>(null);
  const [instalada, setInstalada] = useState(false);

  useEffect(() => {
    const guardar = (e: Event) => {
      e.preventDefault();
      setEvento(e as EventoInstalacion);
    };
    const listo = () => setInstalada(true);
    window.addEventListener("beforeinstallprompt", guardar);
    window.addEventListener("appinstalled", listo);
    return () => {
      window.removeEventListener("beforeinstallprompt", guardar);
      window.removeEventListener("appinstalled", listo);
    };
  }, []);

  async function instalar() {
    if (!evento) return;
    await evento.prompt();
    const { outcome } = await evento.userChoice;
    if (outcome === "accepted") setInstalada(true);
    setEvento(null);
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <div className="flex flex-col rounded-[16px] border border-dock-hairline bg-white p-6 md:p-8">
        <p className="text-[22px] font-semibold text-dock-ink">Android y computador</p>
        <p className="mt-2 text-[15px] leading-relaxed text-dock-slate">
          Desde Chrome o Edge queda como una app más: ícono propio y pantalla completa.
        </p>
        {instalada ? (
          <p role="status" className="mt-6 text-[15px] font-medium text-dock-forest">
            Listo: Citas Rápidas ya está instalada.
          </p>
        ) : evento ? (
          <button
            type="button"
            onClick={() => void instalar()}
            className="mt-6 inline-flex h-12 w-fit items-center gap-2 rounded-[48px] bg-dock-cobalt px-6 text-[15px] font-medium text-white transition-colors duration-fast hover:bg-dock-cobalt-deep focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dock-cobalt"
          >
            <Download aria-hidden="true" className="h-4 w-4" />
            Instalar la app
          </button>
        ) : (
          <ol className="mt-6 grid gap-4 text-[15px] text-dock-ink">
            <Paso n={1}>Abre esta página en Chrome o Edge.</Paso>
            <Paso n={2}>
              <span>
                Toca el menú <EllipsisVertical aria-label="(tres puntos)" className="inline h-4 w-4 align-[-2px]" />.
              </span>
            </Paso>
            <Paso n={3}>
              <span>
                Elige <strong>Instalar app</strong>.
              </span>
            </Paso>
          </ol>
        )}
        <p className="mt-auto pt-6 text-[14px] text-dock-slate">
          ¿Prefieres descargarla?{" "}
          <a href={URL_APK} className={enlaceDescarga}>
            APK para Android
          </a>{" "}
          ·{" "}
          <a href={URL_INSTALADOR_WINDOWS} className={enlaceDescarga}>
            Instalador para Windows
          </a>
        </p>
      </div>

      <div className="rounded-[16px] border border-dock-hairline bg-white p-6 md:p-8">
        <p className="text-[22px] font-semibold text-dock-ink">iPhone</p>
        <p className="mt-2 text-[15px] leading-relaxed text-dock-slate">Sin App Store. Toma unos segundos desde Safari:</p>
        <ol className="mt-6 grid gap-4 text-[15px] text-dock-ink">
          <Paso n={1}>Abre esta página en Safari.</Paso>
          <Paso n={2}>
            <span>
              Toca Compartir <Share aria-label="(ícono de compartir)" className="inline h-4 w-4 align-[-2px]" />.
            </span>
          </Paso>
          <Paso n={3}>
            <span>
              Elige <strong>Agregar a inicio</strong> <SquarePlus aria-hidden="true" className="inline h-4 w-4 align-[-2px]" />.
            </span>
          </Paso>
        </ol>
      </div>

      <div className="flex flex-col items-center gap-6 rounded-[16px] border border-dock-hairline bg-white p-6 text-center sm:flex-row sm:text-left md:col-span-2 md:p-8">
        <Image
          src="/qr-descargar.svg"
          alt="Código QR para descargar Citas Rápidas"
          width={176}
          height={176}
          unoptimized
          className="h-44 w-44 shrink-0 rounded-[8px]"
        />
        <div>
          <p className="text-[22px] font-semibold text-dock-ink">Muéstralo en tu negocio</p>
          <p className="mt-2 max-w-[52ch] text-[15px] leading-relaxed text-dock-slate">
            Tus clientes lo escanean con la cámara y listo: en Android se descarga la app, en iPhone ven cómo
            agregarla a inicio y en un computador con Windows baja el instalador. Sin dictar direcciones ni buscar
            enlaces.
          </p>
        </div>
      </div>
    </div>
  );
}

function Paso({ n, children }: { n: number; children: ReactNode }) {
  return (
    <li className="flex items-center gap-3">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-dock-lavender text-[13px] font-semibold text-dock-violet">
        {n}
      </span>
      {children}
    </li>
  );
}

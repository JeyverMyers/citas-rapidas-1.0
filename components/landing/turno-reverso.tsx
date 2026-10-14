"use client";

import { useEffect, useRef, useState } from "react";

type Fila = {
  hora: string;
  servicio: string;
  cliente: string;
  estado: string;
  destacada?: boolean;
};

// Demostración ilustrativa: no son datos de un negocio real (ver el rótulo en pantalla).
const FILAS: Fila[] = [
  { hora: "09:15", servicio: "Barba", cliente: "Camilo R.", estado: "Confirmada" },
  { hora: "10:00", servicio: "Corte clásico", cliente: "Turno N.º 0001", estado: "Recién reservado", destacada: true },
  { hora: "10:45", servicio: "Corte + barba", cliente: "Andrés M.", estado: "Pendiente" },
  { hora: "11:30", servicio: "Corte clásico", cliente: "Libre", estado: "Disponible" },
];

// El reverso del turno: la agenda del negocio. Termina de girar una sola vez al entrar en pantalla.
// D-86: el estado "armado" solo inclina la tarjeta, con opacidad completa: el contenido se ve
// aunque el observer no dispare (capturas, carga lenta). Si ya está en pantalla al cargar
// (pantallas altas), el observer informa la intersección al empezar y gira enseguida.
// Sin JavaScript, sin IntersectionObserver o con movimiento reducido se muestra derecho, sin giro.
export function TurnoReverso() {
  const ref = useRef<HTMLDivElement>(null);
  const [fase, setFase] = useState<"visible" | "armado" | "girado">("visible");

  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setFase("armado");
    let frame = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        // Dos cuadros: si ya estaba en pantalla al cargar, deja pintar la tarjeta inclinada
        // antes de girar; si no, React aplicaría "armado" y "girado" juntos y no se vería el giro.
        frame = requestAnimationFrame(() => {
          frame = requestAnimationFrame(() => setFase("girado"));
        });
      },
      { threshold: 0.35 },
    );
    observer.observe(node);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={ref} className="[perspective:1400px]">
      <div
        className={`origin-top rounded-xl border border-border-strong bg-surface-2 ${
          // Solo el giro final se anima; la inclinación inicial es instantánea.
          fase === "armado" ? "[transform:rotateX(-18deg)]" : "transition-transform duration-700 ease-enter [transform:rotateX(0deg)]"
        }`}
      >
        <div className="flex items-baseline justify-between gap-4 border-b border-dashed border-border-strong px-5 py-4 md:px-8">
          <p className="font-display text-xl uppercase md:text-2xl">Agenda de hoy</p>
          <p className="text-xs text-subtle-foreground">Ejemplo ilustrativo</p>
        </div>
        <ul>
          {FILAS.map((fila) => (
            <li
              key={fila.hora}
              className={`grid grid-cols-[4.5rem_1fr] items-baseline gap-x-4 border-b border-border px-5 py-4 last:border-b-0 md:grid-cols-[6rem_1fr_auto] md:px-8 ${
                fila.destacada ? "bg-brand/10" : ""
              }`}
            >
              <span className={`font-display text-2xl tabular-nums ${fila.destacada ? "text-brand" : ""}`}>{fila.hora}</span>
              <span>
                <span className="block">{fila.servicio}</span>
                <span className="block text-sm text-muted-foreground">{fila.cliente}</span>
              </span>
              <span
                className={`col-start-2 text-sm md:col-start-3 ${fila.destacada ? "font-semibold text-brand" : "text-muted-foreground"}`}
              >
                {fila.estado}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

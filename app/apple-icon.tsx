import { ImageResponse } from "next/og";

// Fase 16: ícono de "Agregar a inicio" en iOS (180x180), mismo dibujo que app/icon.svg.
export const size = { width: 180, height: 180 };
export const contentType = "image/png";
// Edge: en el runtime de Node, next/og de Next 14.2 no carga su fuente en Windows (D-116).
export const runtime = "edge";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#0F0F0F" }}>
        <div
          style={{
            width: 120,
            height: 120,
            borderRadius: 60,
            background: "#C5A880",
            color: "#0F0F0F",
            fontSize: 44,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          CR
        </div>
      </div>
    ),
    size,
  );
}

import { ImageResponse } from "next/og";

// Fase 16: imagen para compartir de la plataforma (landing, /negocios y las páginas sin imagen propia;
// la de cada negocio usa su logo si tiene, D-116).
export const alt = "Citas Rápidas — Tu próxima cita, sin llamar a nadie";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
// Edge: en el runtime de Node, next/og de Next 14.2 no carga su fuente en Windows (D-116).
export const runtime = "edge";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "#0F0F0F",
          color: "#F4EDE1",
        }}
      >
        <div style={{ display: "flex", fontSize: 30, letterSpacing: 6, color: "#C5A880" }}>CITAS RÁPIDAS</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 84, lineHeight: 1.05, maxWidth: 980 }}>Tu próxima cita, sin llamar a nadie.</div>
          <div style={{ display: "flex", marginTop: 28, fontSize: 32, color: "#A8A29A" }}>
            Reservas en línea para barberías, estudios de uñas, spas y más.
          </div>
        </div>
        <div style={{ display: "flex", borderTop: "2px solid #3A3631", paddingTop: 24, fontSize: 26, color: "#C5A880" }}>
          Reserva tu turno · Recibe reservas en tu negocio
        </div>
      </div>
    ),
    size,
  );
}

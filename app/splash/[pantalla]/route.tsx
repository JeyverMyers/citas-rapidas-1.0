import { ImageResponse } from "next/og";
import { pantallaIos } from "@/lib/pantallas-ios";

// Edge, igual que app/apple-icon.tsx (D-116: next/og en Node no cargaba su fuente en Windows).
export const runtime = "edge";

// D-135: pantalla de inicio de la PWA en iPhone; mismo dibujo que el ícono (app/apple-icon.tsx).
export async function GET(_req: Request, { params }: { params: Promise<{ pantalla: string }> }) {
  const p = pantallaIos((await params).pantalla);
  if (!p) return new Response("No encontrada", { status: 404 });
  const width = p.ancho * p.dpr;
  const height = p.alto * p.dpr;
  const circulo = Math.round(width * 0.28);
  const imagen = new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "#0F0F0F",
        }}
      >
        <div
          style={{
            width: circulo,
            height: circulo,
            borderRadius: circulo / 2,
            background: "#C5A880",
            color: "#0F0F0F",
            fontSize: Math.round(circulo * 0.37),
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          CR
        </div>
        <div style={{ marginTop: Math.round(circulo * 0.3), color: "#F5F5F5", fontSize: Math.round(width * 0.065) }}>
          Citas Rápidas
        </div>
      </div>
    ),
    { width, height },
  );
  // El dibujo solo cambia con un deploy: el navegador y la CDN pueden guardarla un día.
  imagen.headers.set("Cache-Control", "public, max-age=86400, s-maxage=86400");
  return imagen;
}

import { ImageResponse } from "next/og";
import { pantallaIos } from "@/lib/pantallas-ios";
import { svgMarca } from "@/lib/marca";

// Logo sobre la loseta clara, como el ícono de la app (scripts/generar-iconos.mts).
const LOSETA = `data:image/svg+xml;base64,${btoa(svgMarca({ radio: 220, escala: 0.7 }))}`;

// Edge, igual que app/apple-icon.tsx (D-116: next/og en Node no cargaba su fuente en Windows).
export const runtime = "edge";

// D-135: pantalla de inicio de la PWA en iPhone; mismo dibujo que el ícono de la app.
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
        {/* eslint-disable-next-line @next/next/no-img-element -- next/og dibuja con <img>, no con next/image */}
        <img src={LOSETA} width={circulo} height={circulo} alt="" />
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

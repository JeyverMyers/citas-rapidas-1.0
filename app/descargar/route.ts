import { NextResponse } from "next/server";
import { URL_APK, URL_INSTALADOR_WINDOWS } from "@/lib/descargas";

// Destino del QR de la landing: un solo código para todos los equipos. Android baja el APK,
// Windows el instalador; iPhone y el resto van a los pasos de instalación desde el navegador.
export const dynamic = "force-dynamic";

export function GET(req: Request) {
  const agente = req.headers.get("user-agent") ?? "";
  if (/android/i.test(agente)) return NextResponse.redirect(URL_APK);
  if (/windows/i.test(agente)) return NextResponse.redirect(URL_INSTALADOR_WINDOWS);
  return NextResponse.redirect(new URL("/#instalar", req.url));
}

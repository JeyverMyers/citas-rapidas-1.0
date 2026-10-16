import Image from "next/image";
import Link from "next/link";
import type { ColorNegocio } from "./color-negocio";

// Fase 1.5: piezas de las páginas del negocio en el mundo Dock. La página es del negocio (PRODUCT.md):
// su nombre y su color mandan; la plataforma aparece solo como "powered by" al pie.

type Avatar = { nombre: string; logoUrl: string | null; color: ColorNegocio; tamano?: "sm" | "lg" };

export function AvatarNegocio({ nombre, logoUrl, color, tamano = "lg" }: Avatar) {
  const caja = tamano === "lg" ? "h-[72px] w-[72px] rounded-[20px] text-[28px]" : "h-10 w-10 rounded-[12px] text-[16px]";
  const px = tamano === "lg" ? 72 : 40;
  if (logoUrl) {
    return <Image src={logoUrl} alt={nombre} width={px} height={px} className={`${caja} shrink-0 object-cover`} />;
  }
  return (
    <span
      aria-hidden="true"
      className={`${caja} flex shrink-0 items-center justify-center font-semibold`}
      style={{ backgroundColor: color.fondo, color: color.texto }}
    >
      {nombre.charAt(0).toUpperCase()}
    </span>
  );
}

export function PieNegocio({ nombre }: { nombre: string }) {
  return (
    <footer className="border-t border-dock-hairline bg-white">
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-1 px-4 py-8 text-center text-[13px] text-dock-slate md:px-8">
        <p className="font-medium text-dock-ink">{nombre}</p>
        <p>
          Reservas con{" "}
          <Link href="/" className="font-medium text-dock-ink underline-offset-4 hover:underline">
            Citas Rápidas
          </Link>
        </p>
      </div>
    </footer>
  );
}

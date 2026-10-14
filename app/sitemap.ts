import type { MetadataRoute } from "next";
import { ESTADOS_SUSCRIPCION_BLOQUEADOS } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { entradasSitemap, getSiteUrl } from "@/lib/seo";
import { negocioAtiendePublico } from "@/lib/suscripciones";

// Se arma en cada pedido: la lista de negocios que atienden cambia con las suscripciones.
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Mismo criterio que /negocios: solo los negocios que hoy atienden al público.
  const candidatos = await prisma.negocio.findMany({
    where: { activo: true, estadoSuscripcion: { notIn: ESTADOS_SUSCRIPCION_BLOQUEADOS } },
    orderBy: { nombre: "asc" },
    select: { slug: true, activo: true, estadoSuscripcion: true, fechaVencimiento: true },
  });
  const slugs = candidatos.filter((negocio) => negocioAtiendePublico(negocio)).map((negocio) => negocio.slug);
  return entradasSitemap(getSiteUrl(), slugs);
}

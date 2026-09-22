import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";

export default async function PublicNotFound() {
  const demo = await prisma.barberia.findFirst({ select: { slug: true } }).catch(() => null);
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#0F0F0F] text-white">
      <h1 className="font-display text-5xl">No encontrada</h1>
      <Button asChild variant="gold">
        <Link href={demo ? `/c/${demo.slug}` : "/"}>Volver</Link>
      </Button>
    </main>
  );
}

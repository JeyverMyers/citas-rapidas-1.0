import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#0F0F0F] text-[#F4EDE1]">
      <div className="mx-auto flex max-w-5xl flex-col gap-10 px-6 py-20">
        <p className="text-gold text-sm tracking-[0.3em] uppercase">Citas Rápidas</p>
        <h1 className="font-display text-5xl leading-tight md:text-7xl">
          El sistema de citas white-label para negocios que sí cobran.
        </h1>
        <p className="max-w-xl text-lg text-white/70">
          Agenda, ocupación, WhatsApp y abonos con Wompi. Multi-tenant sobre PostgreSQL.
        </p>
        <div className="flex flex-wrap gap-3">
          <Button asChild variant="gold" size="lg">
            <Link href="/c/Zebulum-Barber">Ver demo</Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href="/login">Entrar al panel</Link>
          </Button>
        </div>
      </div>
    </main>
  );
}

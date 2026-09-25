import { EstadoCita } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getDashboardContext } from "@/lib/dashboard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatCOP } from "@/lib/utils";

export default async function FinanzasPage() {
  const { negocio } = await getDashboardContext();
  const citas = await prisma.cita.findMany({
    where: { negocioId: negocio.id, estado: { not: EstadoCita.cancelada } },
    include: { profesional: true },
  });

  const total = citas.reduce((acc, c) => acc + Number(c.precioFinal), 0);
  const abonos = citas.reduce((acc, c) => acc + Number(c.abonoPagado), 0);
  const porMetodo = citas.reduce<Record<string, number>>((acc, c) => {
    acc[c.metodoPago] = (acc[c.metodoPago] ?? 0) + Number(c.precioFinal);
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <h1 className="font-display text-4xl">Finanzas</h1>
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="border-white/10 bg-[#161616]">
          <CardHeader>
            <CardTitle>Ingresos brutos</CardTitle>
          </CardHeader>
          <CardContent className="font-display text-3xl text-gold">{formatCOP(total)}</CardContent>
        </Card>
        <Card className="border-white/10 bg-[#161616]">
          <CardHeader>
            <CardTitle>Abonos cobrados</CardTitle>
          </CardHeader>
          <CardContent className="font-display text-3xl text-gold">{formatCOP(abonos)}</CardContent>
        </Card>
        <Card className="border-white/10 bg-[#161616]">
          <CardHeader>
            <CardTitle>Por método</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1 text-sm">
            {Object.entries(porMetodo).map(([k, v]) => (
              <p key={k}>
                {k}: {formatCOP(v)}
              </p>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

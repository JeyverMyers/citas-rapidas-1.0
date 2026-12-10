import { EstadoCita } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { hoyEnBogota } from "@/lib/utils";
import {
  ESTADOS_POR_ATENDER,
  esAtendida,
  fechaDB,
  isoDeFechaDB,
  participacion,
  rangoPeriodo,
  ultimosMeses,
  type Periodo,
} from "@/lib/metricas";

// Datos de Finanzas por período. Todo filtra por negocioId (multi-tenant, CLAUDE.md regla 1).

const MESES_EVOLUCION = 6;
const NOMBRE_METODO: Record<string, string> = { wompi: "Wompi", nequi: "Nequi", efectivo: "Efectivo" };

const fmtMes = new Intl.DateTimeFormat("es-CO", { month: "long", year: "numeric", timeZone: "UTC" });
const fmtDia = new Intl.DateTimeFormat("es-CO", { weekday: "long", day: "numeric", month: "short", timeZone: "UTC" });
const fmtCorto = new Intl.DateTimeFormat("es-CO", { day: "numeric", month: "short", timeZone: "UTC" });

function etiquetaPeriodo(periodo: Periodo, desde: string, hasta: string): string {
  const texto =
    periodo === "mes"
      ? fmtMes.format(fechaDB(desde))
      : periodo === "dia"
        ? fmtDia.format(fechaDB(desde))
        : `${fmtCorto.format(fechaDB(desde))} – ${fmtCorto.format(fechaDB(hasta))}`;
  return (texto.charAt(0).toUpperCase() + texto.slice(1)).replace(/\./g, "");
}

export async function cargarResumenFinanzas(negocioId: string, periodo: Periodo) {
  const hoy = hoyEnBogota();
  const rango = rangoPeriodo(periodo, hoy);
  const meses = ultimosMeses(hoy, MESES_EVOLUCION);
  const inicioMeses = `${meses[0].clave}-01`;
  const desdeConsulta = [inicioMeses, rango.anteriorDesde, rango.desde].sort()[0];

  const citas = await prisma.cita.findMany({
    where: { negocioId, fecha: { gte: fechaDB(desdeConsulta), lte: fechaDB(rango.hasta) }, estado: { not: EstadoCita.cancelada } },
    select: {
      fecha: true, estado: true, precioFinal: true, abonoPagado: true, metodoPago: true, servicioId: true, profesionalId: true,
      servicio: { select: { nombre: true } },
      profesional: { select: { nombre: true, comision: true } },
    },
  });
  const conIso = citas.map((c) => ({ ...c, iso: isoDeFechaDB(c.fecha), precio: Number(c.precioFinal), abono: Number(c.abonoPagado) }));

  const delPeriodo = conIso.filter((c) => c.iso >= rango.desde && c.iso <= rango.hasta);
  const atendidas = delPeriodo.filter((c) => esAtendida(c.estado));
  const porAtender = delPeriodo.filter((c) => ESTADOS_POR_ATENDER.includes(c.estado));
  const ingresos = atendidas.reduce((acc, c) => acc + c.precio, 0);
  const ingresosAnterior = conIso
    .filter((c) => esAtendida(c.estado) && c.iso >= rango.anteriorDesde && c.iso <= rango.anteriorHasta)
    .reduce((acc, c) => acc + c.precio, 0);

  const profesionales = participacion(atendidas.map((c) => ({ clave: c.profesionalId, nombre: c.profesional.nombre, valor: c.precio })));
  const comisiones = new Map(atendidas.map((c) => [c.profesionalId, c.profesional.comision]));
  const citasPorProfesional = (id: string) => atendidas.filter((c) => c.profesionalId === id).length;

  const atendidasMeses = conIso.filter((c) => esAtendida(c.estado) && c.iso >= inicioMeses);

  return {
    etiqueta: etiquetaPeriodo(periodo, rango.desde, rango.hasta),
    ingresos,
    ingresosAnterior,
    abonos: delPeriodo.reduce((acc, c) => acc + c.abono, 0),
    atendidas: atendidas.length,
    ticketPromedio: atendidas.length > 0 ? Math.round(ingresos / atendidas.length) : 0,
    porCobrar: porAtender.reduce((acc, c) => acc + Math.max(0, c.precio - c.abono), 0),
    citasPorCobrar: porAtender.length,
    meses: meses.map((m) => ({
      etiqueta: m.etiqueta,
      total: atendidasMeses.filter((c) => c.iso.startsWith(m.clave)).reduce((acc, c) => acc + c.precio, 0),
    })),
    porMetodo: participacion(atendidas.map((c) => ({ clave: c.metodoPago, nombre: NOMBRE_METODO[c.metodoPago] ?? c.metodoPago, valor: c.precio }))),
    porServicio: participacion(atendidas.map((c) => ({ clave: c.servicioId, nombre: c.servicio.nombre, valor: c.precio }))),
    porProfesional: profesionales.map((p) => {
      const comision = comisiones.get(p.clave) ?? 0;
      return { ...p, citas: citasPorProfesional(p.clave), comision, valorComision: Math.round((p.total * comision) / 100) };
    }),
  };
}

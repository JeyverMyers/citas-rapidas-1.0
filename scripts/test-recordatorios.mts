// test-recordatorios.mts — Recordatorios automáticos por WhatsApp Cloud API.
// Parte pura (mensaje, fechas, cuerpo para Meta) + parte con la base de desarrollo usando un envío
// simulado: no sale ningún WhatsApp real. Crea dos negocios temporales y los borra al terminar.
// Uso: npx tsx --tsconfig tsconfig.json scripts/test-recordatorios.mts
import { randomBytes } from "node:crypto";
import { exigirBaseDeDesarrollo } from "./guardia-db";

exigirBaseDeDesarrollo();
const { prisma } = await import("@/lib/prisma");
const { enviarRecordatorios, mananaEnBogota, parametrosRecordatorio } = await import("@/lib/recordatorios");
const { configWhatsapp, cuerpoPlantilla, enviarPlantilla, mensajeErrorWhatsapp } = await import("@/lib/whatsapp-cloud");

const casos: [string, unknown, unknown][] = [];
const check = (caso: string, obtenido: unknown, esperado: unknown) => casos.push([caso, obtenido, esperado]);
const hora = (hhmm: string) => new Date(`1970-01-01T${hhmm}:00.000Z`);

// ── Puras ──
check("Mañana a las 11 p. m. de Bogotá (04:00 UTC del día siguiente)", mananaEnBogota(new Date("2026-12-11T04:00:00Z")), "2026-12-11");
check("Mañana a mediodía", mananaEnBogota(new Date("2026-12-10T17:00:00Z")), "2026-12-11");
check("Fin de mes", mananaEnBogota(new Date("2026-12-31T17:00:00Z")), "2027-01-01");
check(
  "Variables de la plantilla",
  JSON.stringify(parametrosRecordatorio({ cliente: " Carlos  Pérez ", servicio: "CORTE + BARBA", profesional: "Alberto", negocio: "Barber ARABE", fecha: new Date("2026-12-11T00:00:00Z"), horaInicio: hora("15:00") })),
  JSON.stringify(["Carlos Pérez", "CORTE + BARBA", "Alberto", "viernes 11 de diciembre", "3:00 p. m.", "Barber ARABE"]),
);
check(
  "Variable vacía usa un texto por defecto (Meta las rechaza)",
  parametrosRecordatorio({ cliente: "  ", servicio: "Corte", profesional: "A", negocio: "N", fecha: new Date("2026-12-11T00:00:00Z"), horaInicio: hora("09:30") })[0],
  "cliente",
);
check("Sin token → sin configurar", configWhatsapp({ WHATSAPP_PHONE_NUMBER_ID: "1" }), null);
check("Espacios alrededor se limpian", configWhatsapp({ WHATSAPP_TOKEN: " t ", WHATSAPP_PHONE_NUMBER_ID: " 123 " })?.phoneNumberId, "123");
check("Plantilla e idioma por defecto", JSON.stringify(configWhatsapp({ WHATSAPP_TOKEN: "t", WHATSAPP_PHONE_NUMBER_ID: "1" })), JSON.stringify({ token: "t", phoneNumberId: "1", plantilla: "recordatorio_cita", idioma: "es" }));
const cfgMuestra = configWhatsapp({ WHATSAPP_TOKEN: "t", WHATSAPP_PHONE_NUMBER_ID: "1", WHATSAPP_PLANTILLA: "hello_world" })!;
check("hello_world va en en_US", cfgMuestra.idioma, "en_US");
check("hello_world sin variables", "components" in cuerpoPlantilla(cfgMuestra, "57300", ["a"]).template, false);
const cfg = configWhatsapp({ WHATSAPP_TOKEN: "t", WHATSAPP_PHONE_NUMBER_ID: "1" })!;
check("Plantilla propia lleva 6 variables", cuerpoPlantilla(cfg, "57300", ["1", "2", "3", "4", "5", "6"]).template.components?.[0].parameters.length, 6);
check("Error 131030 explica el modo prueba", mensajeErrorWhatsapp(131030).includes("modo prueba"), true);

const respuesta = (status: number, body: unknown) => (async () => new Response(JSON.stringify(body), { status })) as unknown as typeof fetch;
check("Meta acepta → ok con id", JSON.stringify(await enviarPlantilla(cfg, "57300", [], respuesta(200, { messages: [{ id: "wamid.1" }] }))), JSON.stringify({ ok: true, id: "wamid.1" }));
check("Meta rechaza → error legible", (await enviarPlantilla(cfg, "57300", [], respuesta(400, { error: { code: 132001 } }))).ok, false);
check("Sin red → error, no excepción", (await enviarPlantilla(cfg, "57300", [], (async () => { throw new Error("offline"); }) as unknown as typeof fetch)).ok, false);

// ── Con base de desarrollo (envío simulado) ──
const sufijo = randomBytes(4).toString("hex");
const MANANA = mananaEnBogota();
const negocioIds: string[] = [];
try {
  async function negocioConCitas(nombre: string, citas: [string, string, string][]) {
    const negocio = await prisma.negocio.create({ data: { nombre, slug: nombre, tipoNegocio: "barberia" } });
    negocioIds.push(negocio.id);
    const servicio = await prisma.servicio.create({ data: { negocioId: negocio.id, nombre: "Corte", duracion: 30, precio: 15000 } });
    const profesional = await prisma.profesional.create({ data: { negocioId: negocio.id, nombre: "Alberto" } });
    for (const [telefono, horaInicio, estado] of citas) {
      const cliente = await prisma.cliente.create({ data: { negocioId: negocio.id, nombre: `C-${telefono}`, telefono } });
      await prisma.cita.create({
        data: {
          negocioId: negocio.id, clienteId: cliente.id, profesionalId: profesional.id, servicioId: servicio.id,
          fecha: new Date(`${MANANA}T00:00:00.000Z`), horaInicio: hora(horaInicio), horaFin: hora(horaInicio.replace(":00", ":30")),
          estado: estado as "pendiente", precioFinal: 15000,
        },
      });
    }
    return negocio.id;
  }
  const negA = await negocioConCitas(`test-rec-a-${sufijo}`, [
    ["3001110001", "09:00", "pendiente"],
    ["3001110002", "10:00", "confirmada"],
    ["3001110003", "11:00", "cancelada"],
    ["3001110004", "12:00", "pendiente"], // simulamos que Meta rechaza este número
  ]);
  const negB = await negocioConCitas(`test-rec-b-${sufijo}`, [["3002220001", "09:00", "pendiente"]]);

  const enviados: string[] = [];
  const simulado = async (_c: unknown, para: string) => {
    enviados.push(para);
    return para.endsWith("0004") ? { ok: false as const, error: "Número no autorizado", codigo: 131030 } : { ok: true as const, id: `wamid.${para}` };
  };

  const r1 = await enviarRecordatorios({ alcance: { negocioId: negA }, config: cfg, enviar: simulado });
  check("Negocio A: 3 citas activas (la cancelada no)", r1.total, 3);
  check("Negocio A: 2 enviados, 1 fallido", `${r1.enviados}/${r1.fallidos}`, "2/1");
  check("Números con indicativo 57", enviados.every((n) => n.startsWith("57")), true);
  check("Nunca toca el negocio B", enviados.some((n) => n.includes("2220001")), false);
  const marcadas = await prisma.cita.count({ where: { negocioId: negA, recordatorioEnviadoAt: { not: null } } });
  check("Solo las enviadas quedan marcadas (el fallido se libera)", marcadas, 2);

  enviados.length = 0;
  const r2 = await enviarRecordatorios({ alcance: { negocioId: negA }, config: cfg, enviar: simulado });
  check("Segunda vez: solo reintenta el fallido", `${r2.total}:${enviados.join(",")}`, "1:573001110004");

  const r3 = await enviarRecordatorios({ alcance: { negocioId: negB }, config: null, enviar: simulado });
  check("Sin configurar: no envía nada", `${r3.configurado}/${r3.total}`, "false/0");

  await prisma.negocio.update({ where: { id: negB }, data: { activo: false } });
  enviados.length = 0;
  const inicioCron = new Date();
  await enviarRecordatorios({ alcance: { todos: true }, config: cfg, enviar: simulado });
  check("Cron (todos): negocio inactivo no recibe", enviados.some((n) => n.includes("2220001")), false);
  // El cron simulado también marcó citas de mañana de otros negocios de desarrollo: se deshace.
  await prisma.cita.updateMany({
    where: { negocioId: { notIn: negocioIds }, recordatorioEnviadoAt: { gte: inicioCron } },
    data: { recordatorioEnviadoAt: null },
  });
} finally {
  for (const id of negocioIds) await prisma.negocio.delete({ where: { id } });
  await prisma.$disconnect();
}

const fallos = casos.filter(([, o, e]) => o !== e);
for (const [caso, o, e] of casos) console.log(`${o === e ? "✅" : "❌"} ${caso}${o === e ? "" : ` (esperado ${e}, obtenido ${o})`}`);
console.log(fallos.length ? `PRUEBA FALLIDA — ${fallos.length} de ${casos.length}` : `PRUEBA OK — ${casos.length} casos`);
process.exit(fallos.length ? 1 : 0);

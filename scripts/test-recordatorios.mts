// test-recordatorios.mts — Recordatorios automáticos por WhatsApp Cloud API, 1 hora antes de la cita.
// Parte pura (mensaje, ventana horaria, cuerpo para Meta) + parte con la base de desarrollo usando un envío
// simulado: no sale ningún WhatsApp real. Usa fechas de 2030 para no tocar citas reales de desarrollo.
// Uso: npx tsx --tsconfig tsconfig.json scripts/test-recordatorios.mts
import { randomBytes } from "node:crypto";
import { exigirBaseDeDesarrollo } from "./guardia-db";

exigirBaseDeDesarrollo();
const { prisma } = await import("@/lib/prisma");
const { enviarRecordatorios, filtroVentana, parametrosRecordatorio } = await import("@/lib/recordatorios");
const { configWhatsapp, cuerpoPlantilla, enviarPlantilla, mensajeErrorWhatsapp } = await import("@/lib/whatsapp-cloud");

const casos: [string, unknown, unknown][] = [];
const check = (caso: string, obtenido: unknown, esperado: unknown) => casos.push([caso, obtenido, esperado]);
const hora = (hhmm: string) => new Date(`1970-01-01T${hhmm}:00.000Z`);
const dia = (yyyymmdd: string) => new Date(`${yyyymmdd}T00:00:00.000Z`);

// ── Puras ──
check(
  "Variables de la plantilla",
  JSON.stringify(parametrosRecordatorio({ cliente: " Carlos  Pérez ", servicio: "CORTE + BARBA", profesional: "Alberto", negocio: "Barber ARABE", fecha: dia("2026-12-11"), horaInicio: hora("15:00") })),
  JSON.stringify(["Carlos Pérez", "CORTE + BARBA", "Alberto", "viernes 11 de diciembre", "3:00 p. m.", "Barber ARABE"]),
);
check(
  "Variable vacía usa un texto por defecto (Meta las rechaza)",
  parametrosRecordatorio({ cliente: "  ", servicio: "Corte", profesional: "A", negocio: "N", fecha: dia("2026-12-11"), horaInicio: hora("09:30") })[0],
  "cliente",
);
// 10:00 a. m. de Bogotá = 15:00 UTC
const ventana = filtroVentana(new Date("2030-03-10T15:00:00Z"), new Date("2030-03-10T16:00:00Z"));
check(
  "Ventana de 10:00 a 11:00 en Bogotá: un tramo",
  JSON.stringify(ventana),
  JSON.stringify([{ fecha: dia("2030-03-10"), horaInicio: { gt: hora("10:00"), lte: hora("11:00") } }]),
);
check("Ventana que cruza la medianoche: dos tramos", filtroVentana(new Date("2030-03-10T04:30:00Z"), new Date("2030-03-10T05:30:00Z")).length, 2);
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
const negocioIds: string[] = [];
try {
  async function negocioConCitas(nombre: string, citas: [string, string, string, string][]) {
    const negocio = await prisma.negocio.create({ data: { nombre, slug: nombre, tipoNegocio: "barberia" } });
    negocioIds.push(negocio.id);
    const servicio = await prisma.servicio.create({ data: { negocioId: negocio.id, nombre: "Corte", duracion: 15, precio: 15000 } });
    const profesional = await prisma.profesional.create({ data: { negocioId: negocio.id, nombre: "Alberto" } });
    for (const [telefono, fecha, horaInicio, estado] of citas) {
      const cliente = await prisma.cliente.create({ data: { negocioId: negocio.id, nombre: `C-${telefono}`, telefono } });
      await prisma.cita.create({
        data: {
          negocioId: negocio.id, clienteId: cliente.id, profesionalId: profesional.id, servicioId: servicio.id,
          fecha: dia(fecha), horaInicio: hora(horaInicio), horaFin: hora(horaInicio), estado: estado as "pendiente", precioFinal: 15000,
        },
      });
    }
    return negocio.id;
  }
  const negA = await negocioConCitas(`test-rec-a-${sufijo}`, [
    ["3001110001", "2030-03-10", "09:30", "pendiente"], // ya pasó
    ["3001110002", "2030-03-10", "10:30", "pendiente"], // dentro de la hora
    ["3001110003", "2030-03-10", "11:00", "confirmada"], // justo a la hora: entra
    ["3001110004", "2030-03-10", "10:45", "cancelada"],
    ["3001110005", "2030-03-10", "11:30", "pendiente"], // falta más de 1 hora
    ["3001110006", "2030-03-10", "10:50", "pendiente"], // simulamos que Meta rechaza este número
  ]);
  const negB = await negocioConCitas(`test-rec-b-${sufijo}`, [["3002220001", "2030-03-10", "10:30", "pendiente"]]);
  await prisma.negocio.update({ where: { id: negB }, data: { activo: false } });

  const enviados: string[] = [];
  const simulado = async (_c: unknown, para: string) => {
    enviados.push(para);
    return para.endsWith("0006") ? { ok: false as const, error: "Número no autorizado", codigo: 131030 } : { ok: true as const, id: `wamid.${para}` };
  };
  const ahora = new Date("2030-03-10T15:00:00Z"); // 10:00 a. m. en Bogotá

  const r1 = await enviarRecordatorios({ ahora, config: cfg, enviar: simulado });
  check("Solo las citas activas de la próxima hora (3)", r1.total, 3);
  check("2 enviados, 1 fallido", `${r1.enviados}/${r1.fallidos}`, "2/1");
  check("Las de la próxima hora, con indicativo 57", [...enviados].sort().join(","), "573001110002,573001110003,573001110006");
  check("Negocio inactivo no recibe", enviados.some((n) => n.includes("2220001")), false);
  const marcadas = await prisma.cita.count({ where: { negocioId: negA, recordatorioEnviadoAt: { not: null } } });
  check("Solo las enviadas quedan marcadas (el fallido se libera)", marcadas, 2);

  enviados.length = 0;
  const r2 = await enviarRecordatorios({ ahora: new Date("2030-03-10T15:05:00Z"), config: cfg, enviar: simulado });
  check("5 min después: solo reintenta el fallido", `${r2.total}:${enviados.join(",")}`, "1:573001110006");

  enviados.length = 0;
  await enviarRecordatorios({ ahora: new Date("2030-03-10T15:30:00Z"), config: cfg, enviar: simulado });
  check("A las 10:30, la de 11:30 entra en la ventana", enviados.includes("573001110005"), true);

  await negocioConCitas(`test-rec-c-${sufijo}`, [["3003330001", "2030-03-11", "00:15", "pendiente"]]);
  enviados.length = 0;
  await enviarRecordatorios({ ahora: new Date("2030-03-11T04:30:00Z"), config: cfg, enviar: simulado }); // 11:30 p. m. del 10
  check("Cita de las 12:15 a. m.: sale antes de la medianoche", enviados.includes("573003330001"), true);
  const r3 = await enviarRecordatorios({ ahora, config: null, enviar: simulado });
  check("Sin configurar: no envía nada", `${r3.configurado}/${r3.total}`, "false/0");
} finally {
  for (const id of negocioIds) await prisma.negocio.delete({ where: { id } });
  await prisma.$disconnect();
}

const fallos = casos.filter(([, o, e]) => o !== e);
for (const [caso, o, e] of casos) console.log(`${o === e ? "✅" : "❌"} ${caso}${o === e ? "" : ` (esperado ${e}, obtenido ${o})`}`);
console.log(fallos.length ? `PRUEBA FALLIDA — ${fallos.length} de ${casos.length}` : `PRUEBA OK — ${casos.length} casos`);
process.exit(fallos.length ? 1 : 0);

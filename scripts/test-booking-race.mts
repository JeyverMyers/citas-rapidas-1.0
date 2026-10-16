// test-booking-race.mts — Carrera en la reserva pública (D-01)
// Crea un negocio temporal y dispara reservas simultáneas por HTTP sobre el mismo horario
// y sobre horarios solapados. Debe quedar UNA sola cita por franja. Borra todo al terminar.
//
// Uso:  npm run dev            (en otra terminal)
//       npx tsx scripts/test-booking-race.mts
import { randomBytes } from "node:crypto";
import { PrismaClient } from "@prisma/client";
import { exigirBaseDeDesarrollo } from "./guardia-db";

const BASE_URL = process.env.TEST_BASE_URL ?? "http://localhost:3000";
const PREFIX = "test-race-";
const FECHA = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
const DURACION_MIN = 30;
const SIMULTANEAS = 4;

// D-118: abortar antes de cualquier consulta si la base no es de desarrollo.
exigirBaseDeDesarrollo();
const prisma = new PrismaClient();

async function cleanup() {
  const negocios = await prisma.negocio.findMany({ where: { slug: { startsWith: PREFIX } }, select: { id: true } });
  const ids = negocios.map((n) => n.id);
  if (ids.length === 0) return 0;
  const enNegocio = { negocioId: { in: ids } };
  await prisma.cita.deleteMany({ where: enNegocio });
  await prisma.cliente.deleteMany({ where: enNegocio });
  await prisma.profesional.deleteMany({ where: enNegocio });
  await prisma.servicio.deleteMany({ where: enNegocio });
  await prisma.negocio.deleteMany({ where: { id: { in: ids } } });
  return ids.length;
}

const results: { caso: string; esperado: number | string; obtenido: number | string; ok: boolean }[] = [];
const record = (caso: string, esperado: number | string, obtenido: number | string) =>
  results.push({ caso, esperado, obtenido, ok: esperado === obtenido });

let exitCode = 1;
try {
  await fetch(`${BASE_URL}/api/auth/csrf`).catch(() => {
    throw new Error(`No responde ${BASE_URL}. Levantá "npm run dev" antes de correr la prueba.`);
  });
  await cleanup();

  const suffix = randomBytes(4).toString("hex");
  const negocio = await prisma.negocio.create({ data: { slug: `${PREFIX}${suffix}`, nombre: "Negocio carrera" } });
  const servicio = await prisma.servicio.create({
    data: { negocioId: negocio.id, nombre: "Servicio carrera", duracion: DURACION_MIN, precio: 10000 },
  });
  const profesional = await prisma.profesional.create({
    data: { negocioId: negocio.id, nombre: "Profesional carrera", servicios: { connect: { id: servicio.id } } },
  });

  let seq = 0;
  const reservar = async (horaInicio: string) => {
    seq += 1;
    const res = await fetch(`${BASE_URL}/api/citas`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        iniciadoEn: Date.now() - 5000, // D-111: tiempo mínimo del anti-spam
        negocioId: negocio.id,
        servicioId: servicio.id,
        profesionalId: profesional.id,
        fecha: FECHA,
        horaInicio,
        nombre: `Cliente ${seq}`,
        telefono: `30000${suffix}${seq}`,
        aceptaDatos: true, // D-47: consentimiento de datos obligatorio
      }),
    });
    return res.status;
  };
  const resumen = (statuses: number[]) => statuses.slice().sort().join(",");

  // 1. Mismo horario: N reservas simultáneas a las 10:00.
  const mismos = await Promise.all(Array.from({ length: SIMULTANEAS }, () => reservar("10:00")));
  if (mismos.includes(429)) throw new Error("Rate limit de /api/citas alcanzado (30/hora por IP); esperar o limpiar el contador.");
  record(`Mismo horario: ${SIMULTANEAS} simultáneas, aceptadas`, 1, mismos.filter((s) => s === 200).length);
  record("Mismo horario: el resto recibe 409", SIMULTANEAS - 1, mismos.filter((s) => s === 409).length);

  // 2. Horarios solapados: 11:00 y 11:15 con un servicio de 30 min se pisan.
  const solapados = await Promise.all([reservar("11:00"), reservar("11:15"), reservar("11:00"), reservar("11:15")]);
  record("Solapados 11:00/11:15: aceptadas", 1, solapados.filter((s) => s === 200).length);

  // D-89: el endpoint es público; la respuesta solo puede traer el id de la cita.
  const unica = await fetch(`${BASE_URL}/api/citas`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      iniciadoEn: Date.now() - 5000, // D-111: tiempo mínimo del anti-spam
      negocioId: negocio.id, servicioId: servicio.id, profesionalId: profesional.id,
      fecha: FECHA, horaInicio: "14:00", nombre: "Cliente respuesta", telefono: `30001${suffix}`, aceptaDatos: true,
    }),
  });
  record("Respuesta pública: solo el id", "id", Object.keys(await unica.json()).join(","));

  // D-90: reservar con el teléfono de un cliente existente no le cambia el nombre.
  const repetida = await fetch(`${BASE_URL}/api/citas`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      iniciadoEn: Date.now() - 5000, // D-111: tiempo mínimo del anti-spam
      negocioId: negocio.id, servicioId: servicio.id, profesionalId: profesional.id,
      fecha: FECHA, horaInicio: "15:00", nombre: "Nombre cambiado", telefono: `30001${suffix}`, aceptaDatos: true,
    }),
  });
  record("Teléfono existente: reserva aceptada", 200, repetida.status);
  const clienteRepetido = await prisma.cliente.findFirst({
    where: { negocioId: negocio.id, telefono: `30001${suffix}` },
    select: { nombre: true },
  });
  record("Teléfono existente: nombre sin cambios", "Cliente respuesta", clienteRepetido?.nombre ?? "null");

  // D-111: anti-spam. Señuelo lleno, envío en menos de 2 s o sin marca de tiempo → 400, sin crear cita.
  const intento = (extra: Record<string, unknown>) =>
    fetch(`${BASE_URL}/api/citas`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        negocioId: negocio.id, servicioId: servicio.id, profesionalId: profesional.id,
        fecha: FECHA, horaInicio: "16:00", nombre: "Bot", telefono: `30002${suffix}`, aceptaDatos: true, ...extra,
      }),
    }).then((res) => res.status);
  record("Anti-spam: señuelo lleno → 400", 400, await intento({ website: "https://spam.example", iniciadoEn: Date.now() - 5000 }));
  record("Anti-spam: enviado en menos de 2 s → 400", 400, await intento({ iniciadoEn: Date.now() - 500 }));
  record("Anti-spam: sin marca de tiempo → 400", 400, await intento({}));

  // 3. Estado final en la DB: ninguna cita activa se pisa con otra.
  const citas = await prisma.cita.findMany({
    where: { profesionalId: profesional.id, estado: { in: ["pendiente", "confirmada", "en_silla"] } },
    select: { horaInicio: true, horaFin: true },
    orderBy: { horaInicio: "asc" },
  });
  const solapes = citas.filter((c, i) => i > 0 && c.horaInicio < citas[i - 1].horaFin).length;
  record("DB: citas activas", 4, citas.length);
  record("DB: pares de citas solapadas", 0, solapes);

  console.log(`Respuestas — mismo horario: ${resumen(mismos)} · solapados: ${resumen(solapados)}`);
  console.table(results);
  const fallidos = results.filter((r) => !r.ok);
  console.log(fallidos.length === 0 ? `PRUEBA OK — ${results.length} casos` : `PRUEBA FALLIDA — ${fallidos.length} de ${results.length} casos`);
  exitCode = fallidos.length === 0 ? 0 : 1;
} catch (error) {
  console.error("❌ Error:", error instanceof Error ? error.message : error);
} finally {
  const borrados = await cleanup().catch((error) => {
    console.error("❌ Falló la limpieza; revisar negocios test-race-* a mano:", error);
    return 0;
  });
  console.log(`Limpieza final: ${borrados} negocio(s) de prueba borrado(s).`);
  await prisma.$disconnect();
  process.exitCode = exitCode;
}

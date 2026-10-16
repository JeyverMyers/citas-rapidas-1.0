// test-tenant-isolation.mts — Batería de aislamiento multi-tenant (D-42)
// Crea dos negocios temporales (A y B), inicia sesión por HTTP como admin de A y verifica
// que no puede leer ni escribir datos de B, y que sí puede operar los suyos (control).
// Borra todo lo que crea, también si falla.
//
// Uso:  npm run dev            (en otra terminal)
//       npx tsx scripts/test-tenant-isolation.mts
import { randomBytes } from "node:crypto";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { exigirBaseDeDesarrollo } from "./guardia-db";

const BASE_URL = process.env.TEST_BASE_URL ?? "http://localhost:3000";
const PREFIX = "test-iso-";
const FECHA = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

// D-118: abortar antes de cualquier consulta si la base no es de desarrollo.
exigirBaseDeDesarrollo();
const prisma = new PrismaClient();

async function cleanup() {
  const negocios = await prisma.negocio.findMany({ where: { slug: { startsWith: PREFIX } }, select: { id: true } });
  const ids = negocios.map((n) => n.id);
  if (ids.length === 0) return 0;
  const enNegocio = { negocioId: { in: ids } };
  // Orden explícito: Cita -> Profesional/Servicio es Restrict y Usuario -> Negocio también.
  await prisma.cita.deleteMany({ where: enNegocio });
  await prisma.cliente.deleteMany({ where: enNegocio });
  await prisma.profesional.deleteMany({ where: enNegocio });
  await prisma.servicio.deleteMany({ where: enNegocio });
  await prisma.usuario.deleteMany({ where: enNegocio });
  await prisma.negocio.deleteMany({ where: { id: { in: ids } } });
  return ids.length;
}

async function createTenant(tag: string) {
  const suffix = randomBytes(4).toString("hex");
  const password = randomBytes(12).toString("base64url");
  const email = `${PREFIX}${tag}-${suffix}@example.com`;
  const negocio = await prisma.negocio.create({
    data: { slug: `${PREFIX}${tag}-${suffix}`, nombre: `Negocio ${tag}` },
  });
  await prisma.usuario.create({
    data: { email, password: bcrypt.hashSync(password, 10), rol: "admin_negocio", nombre: `Admin ${tag}`, negocioId: negocio.id },
  });
  const servicio = await prisma.servicio.create({
    data: { negocioId: negocio.id, nombre: `Servicio ${tag}`, duracion: 30, precio: 10000 },
  });
  const profesional = await prisma.profesional.create({
    data: { negocioId: negocio.id, nombre: `Profesional ${tag}`, servicios: { connect: { id: servicio.id } } },
  });
  const cliente = await prisma.cliente.create({
    data: { negocioId: negocio.id, nombre: `Cliente ${tag}`, telefono: `300000${suffix}` },
  });
  const cita = await prisma.cita.create({
    data: {
      negocioId: negocio.id,
      clienteId: cliente.id,
      profesionalId: profesional.id,
      servicioId: servicio.id,
      fecha: new Date(`${FECHA}T00:00:00.000Z`),
      horaInicio: new Date("1970-01-01T10:00:00.000Z"),
      horaFin: new Date("1970-01-01T10:30:00.000Z"),
      precioFinal: 10000,
    },
  });
  return { email, password, negocioId: negocio.id, servicioId: servicio.id, profesionalId: profesional.id, citaId: cita.id };
}

function mergeCookies(jar: Map<string, string>, res: Response) {
  for (const raw of res.headers.getSetCookie()) {
    const [pair] = raw.split(";");
    const eq = pair.indexOf("=");
    jar.set(pair.slice(0, eq), pair.slice(eq + 1));
  }
}

async function login(email: string, password: string) {
  const jar = new Map<string, string>();
  const csrfRes = await fetch(`${BASE_URL}/api/auth/csrf`);
  mergeCookies(jar, csrfRes);
  const { csrfToken } = (await csrfRes.json()) as { csrfToken: string };
  const cookieHeader = () => Array.from(jar, ([k, v]) => `${k}=${v}`).join("; ");
  const res = await fetch(`${BASE_URL}/api/auth/callback/credentials`, {
    method: "POST",
    redirect: "manual",
    headers: { "Content-Type": "application/x-www-form-urlencoded", Cookie: cookieHeader() },
    body: new URLSearchParams({ csrfToken, email, password, json: "true", callbackUrl: BASE_URL }),
  });
  mergeCookies(jar, res);
  if (!Array.from(jar.keys()).some((k) => k.includes("session-token"))) {
    throw new Error("No se obtuvo cookie de sesión (¿rate limit de login o credenciales rechazadas?)");
  }
  return cookieHeader();
}

async function call(cookie: string | null, method: string, path: string, body?: unknown) {
  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: { ...(cookie ? { Cookie: cookie } : {}), ...(body ? { "Content-Type": "application/json" } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  return res.status;
}

/** Pide una página sin seguir redirecciones: devuelve "200" o "307 → /destino". */
async function pageStatus(cookie: string | null, path: string) {
  const res = await fetch(`${BASE_URL}${path}`, { redirect: "manual", headers: cookie ? { Cookie: cookie } : {} });
  const location = res.headers.get("location");
  return location ? `${res.status} → ${new URL(location, BASE_URL).pathname}` : String(res.status);
}

const results: { caso: string; esperado: number | string; obtenido: number | string; ok: boolean }[] = [];
const record = (caso: string, esperado: number | string, obtenido: number | string) =>
  results.push({ caso, esperado, obtenido, ok: esperado === obtenido });

let exitCode = 1;
try {
  await fetch(`${BASE_URL}/api/auth/csrf`).catch(() => {
    throw new Error(`No responde ${BASE_URL}. Levantá "npm run dev" antes de correr la batería.`);
  });

  const restos = await cleanup();
  if (restos > 0) console.log(`Limpieza previa: ${restos} negocio(s) de una corrida anterior.`);

  const A = await createTenant("a");
  const B = await createTenant("b");
  const cookie = await login(A.email, A.password);
  const check = async (caso: string, esperado: number, method: string, path: string, body?: unknown) =>
    record(caso, esperado, await call(cookie, method, path, body));

  // --- Sin sesión ---
  record("Sin sesión: GET citas", 401, await call(null, "GET", `/api/citas?negocioId=${A.negocioId}`));

  // --- Ataques: sesión de A contra datos de B ---
  await check("Leer citas de B", 403, "GET", `/api/citas?negocioId=${B.negocioId}`);
  await check("Leer clientes de B", 403, "GET", `/api/clientes?negocioId=${B.negocioId}`);
  await check("Leer servicios de B", 403, "GET", `/api/servicios?negocioId=${B.negocioId}`);
  await check("Leer profesionales de B", 403, "GET", `/api/profesionales?negocioId=${B.negocioId}`);
  await check("Crear servicio en B", 403, "POST", "/api/servicios", { negocioId: B.negocioId, nombre: "X-ATAQUE", duracion: 30, precio: 1000 });
  await check("Crear profesional en B", 403, "POST", "/api/profesionales", { negocioId: B.negocioId, nombre: "X-ATAQUE" });
  await check("Editar servicio de B (negocioId de A)", 404, "PATCH", "/api/servicios", { id: B.servicioId, negocioId: A.negocioId, nombre: "X-ATAQUE" });
  await check("Borrar servicio de B (negocioId de A)", 404, "DELETE", `/api/servicios?negocioId=${A.negocioId}&id=${B.servicioId}`);
  await check("Editar profesional de B (negocioId de A)", 404, "PATCH", "/api/profesionales", { id: B.profesionalId, negocioId: A.negocioId, nombre: "X-ATAQUE" });
  await check("Borrar profesional de B (negocioId de A)", 404, "DELETE", `/api/profesionales?negocioId=${A.negocioId}&id=${B.profesionalId}`);
  await check("Vincular servicio de B a profesional propio", 400, "PATCH", "/api/profesionales", { id: A.profesionalId, negocioId: A.negocioId, servicioIds: [B.servicioId] });
  await check("Crear profesional propio con servicio de B", 400, "POST", "/api/profesionales", { negocioId: A.negocioId, nombre: "Con servicio ajeno", servicioIds: [B.servicioId] });
  await check("Cambiar estado de cita de B", 404, "PATCH", `/api/citas/${B.citaId}`, { estado: "cancelada" });
  await check("Editar config de B", 403, "PATCH", "/api/negocios/config", { negocioId: B.negocioId, nombre: "X-ATAQUE" });
  await check("Disponibilidad: negocio A + profesional de B", 404, "GET", `/api/disponibilidad?negocioId=${A.negocioId}&profesionalId=${B.profesionalId}&fecha=${FECHA}&duracion=30`);
  await check("Super-admin: listar negocios", 403, "GET", `/api/super-admin/negocios?negocioId=${A.negocioId}`);
  await check("Super-admin: pausar negocio B", 403, "PATCH", "/api/super-admin/negocios", { id: B.negocioId, estadoSuscripcion: "pausada" });

  // --- Control: las mismas operaciones sobre datos propios deben funcionar ---
  await check("Control: leer servicios propios", 200, "GET", `/api/servicios?negocioId=${A.negocioId}`);
  await check("Control: leer citas propias", 200, "GET", `/api/citas?negocioId=${A.negocioId}`);
  await check("Control: editar servicio propio", 200, "PATCH", "/api/servicios", { id: A.servicioId, negocioId: A.negocioId, nombre: "Servicio a editado" });
  await check("Control: editar profesional propio", 200, "PATCH", "/api/profesionales", { id: A.profesionalId, negocioId: A.negocioId, nombre: "Profesional a editado", servicioIds: [A.servicioId] });
  await check("Control: cambiar estado de cita propia", 200, "PATCH", `/api/citas/${A.citaId}`, { estado: "confirmada" });
  // D-70: marcar "completada" dos veces suma una sola visita al cliente.
  await check("Control: completar cita propia", 200, "PATCH", `/api/citas/${A.citaId}`, { estado: "completada" });
  await check("Control: completar otra vez la misma cita", 200, "PATCH", `/api/citas/${A.citaId}`, { estado: "completada" });
  const citaCompletada = await prisma.cita.findUniqueOrThrow({
    where: { id: A.citaId },
    select: { cliente: { select: { totalVisitas: true } } },
  });
  record("D-70: completar dos veces suma una sola visita", 1, citaCompletada.cliente.totalVisitas);

  // D-94: validaciones de entrada.
  await check("D-94: GET citas con fecha inválida → 400", 400, "GET", `/api/citas?negocioId=${A.negocioId}&fecha=no-es-fecha`);
  await check("D-94: config con instagram demasiado largo → 400", 400, "PATCH", "/api/negocios/config", { negocioId: A.negocioId, instagram: "x".repeat(61) });
  const subidaFalsa = new FormData();
  subidaFalsa.append("type", "logo");
  subidaFalsa.append("file", new Blob(["esto no es una imagen"], { type: "image/png" }), "falso.png");
  const subida = await fetch(`${BASE_URL}/api/upload`, { method: "POST", headers: { Cookie: cookie }, body: subidaFalsa });
  record("D-94: subir texto declarado como PNG → 400", 400, subida.status);
  // D-104: el formulario de configuración manda los campos vacíos como null.
  await check("D-104: config con campos vacíos (null) → 200", 200, "PATCH", "/api/negocios/config", { negocioId: A.negocioId, nombre: "Negocio a", logoUrl: null, whatsapp: null, instagram: null, direccion: null });
  await check("Control: disponibilidad propia", 200, "GET", `/api/disponibilidad?negocioId=${A.negocioId}&profesionalId=${A.profesionalId}&fecha=${FECHA}&duracion=30`);

  // --- Fase 7.4: acceso según el vencimiento de la suscripción de A ---
  const DIA_MS = 24 * 60 * 60 * 1000;
  const vencerHace = (dias: number) =>
    prisma.negocio.update({ where: { id: A.negocioId }, data: { fechaVencimiento: new Date(Date.now() - dias * DIA_MS) } });
  const reservaPublica = { negocioId: A.negocioId, servicioId: A.servicioId, profesionalId: A.profesionalId, fecha: FECHA, horaInicio: "15:00", nombre: "Visitante", telefono: "3000000000", aceptaDatos: true, iniciadoEn: Date.now() - 5000 };

  await vencerHace(2); // dentro de los 5 días de gracia
  await check("Vencida día 3 (gracia): API del panel funciona", 200, "GET", `/api/servicios?negocioId=${A.negocioId}`);
  await check("Vencida día 3 (gracia): disponibilidad pública funciona", 200, "GET", `/api/disponibilidad?negocioId=${A.negocioId}&profesionalId=${A.profesionalId}&fecha=${FECHA}&duracion=30`);

  await vencerHace(10); // sin gracia: solo pago
  await check("Vencida día 11: API del panel → 402", 402, "GET", `/api/servicios?negocioId=${A.negocioId}`);
  await check("Vencida día 11: cambiar estado de cita → 402", 402, "PATCH", `/api/citas/${A.citaId}`, { estado: "completada" });
  await check("Vencida día 11: disponibilidad pública → 403", 403, "GET", `/api/disponibilidad?negocioId=${A.negocioId}&profesionalId=${A.profesionalId}&fecha=${FECHA}&duracion=30`);
  record("Vencida día 11: reserva pública → 403", 403, await call(null, "POST", "/api/citas", reservaPublica));
  await check("Vencida día 11: el checkout de pago NO responde 402", 404, "POST", "/api/wompi/checkout", { planId: "plan-inexistente" });

  // Páginas del panel: el guard vive en getDashboardContext() y debe cortar antes de mostrar datos.
  const A_SUSCRIPCION = "307 → /configuracion/suscripcion";
  for (const path of ["/dashboard", "/agenda", "/clientes", "/finanzas"]) {
    record(`Vencida día 11: página ${path} redirige a suscripción`, A_SUSCRIPCION, await pageStatus(cookie, path));
  }
  record("Vencida día 11: la página de suscripción carga", "200", await pageStatus(cookie, "/configuracion/suscripcion"));
  record("Sin sesión: página /dashboard va al login", "307 → /login", await pageStatus(null, "/dashboard"));
  await vencerHace(2);
  record("Vencida día 3 (gracia): página /dashboard carga", "200", await pageStatus(cookie, "/dashboard"));

  // --- Estado final de B en la DB: nada debe haber cambiado ---
  const b = await prisma.negocio.findUniqueOrThrow({
    where: { id: B.negocioId },
    select: {
      nombre: true,
      estadoSuscripcion: true,
      servicios: { select: { nombre: true } },
      profesionales: { select: { nombre: true } },
      citas: { select: { estado: true } },
    },
  });
  record("DB: nombre de B intacto", "Negocio b", b.nombre);
  record("DB: suscripción de B intacta", "activa", b.estadoSuscripcion);
  record("DB: servicios de B intactos", "Servicio b", b.servicios.map((s) => s.nombre).join(","));
  record("DB: profesionales de B intactos", "Profesional b", b.profesionales.map((p) => p.nombre).join(","));
  record("DB: cita de B intacta", "pendiente", b.citas.map((c) => c.estado).join(","));
  const ajenos = await prisma.servicio.count({
    where: { negocioId: B.negocioId, profesionales: { some: { negocioId: A.negocioId } } },
  });
  record("DB: servicios de B vinculados a profesionales de A", 0, ajenos);

  console.table(results);
  const fallidos = results.filter((r) => !r.ok);
  console.log(fallidos.length === 0 ? `BATERÍA OK — ${results.length} casos` : `BATERÍA FALLIDA — ${fallidos.length} de ${results.length} casos`);
  exitCode = fallidos.length === 0 ? 0 : 1;
} catch (error) {
  console.error("❌ Error:", error instanceof Error ? error.message : error);
} finally {
  const borrados = await cleanup().catch((error) => {
    console.error("❌ Falló la limpieza; revisar negocios test-iso-* a mano:", error);
    return 0;
  });
  console.log(`Limpieza final: ${borrados} negocio(s) de prueba borrado(s).`);
  await prisma.$disconnect();
  process.exitCode = exitCode;
}

// migrate-mariadb-to-supabase.mjs — Migración one-shot de la config base (D-52)
// Copia Negocio, Usuario, Profesional, Servicio, _ProfesionalToServicio y Horario
// de MariaDB local a Supabase. Regenera todos los ids como uuid (cierra D-62) y
// genera passwords nuevas. Cliente y Cita NO se migran (datos de prueba).
//
// Uso:  npm i --no-save mysql2
//       node scripts/migrate-mariadb-to-supabase.mjs
import { randomBytes, randomUUID } from 'crypto';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import mysql from 'mysql2/promise';

const MARIADB_URL = process.env.MARIADB_URL ?? 'mysql://root@localhost:3306/barberflow';
const TX_TIMEOUT_MS = 60_000;

// Copia de generarPassword() de lib/utils.ts (un .mjs no puede importar el .ts).
const PASSWORD_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
function generarPassword(length = 16) {
  const max = Math.floor(256 / PASSWORD_ALPHABET.length) * PASSWORD_ALPHABET.length;
  let out = '';
  while (out.length < length) {
    for (const b of randomBytes(length - out.length)) {
      if (b >= max) continue;
      out += PASSWORD_ALPHABET[b % PASSWORD_ALPHABET.length];
      if (out.length === length) break;
    }
  }
  return out;
}

// Prisma guarda DATETIME en UTC; mysql2 (dateStrings) lo devuelve como texto.
const toDateTime = (s) => (s ? new Date(`${s.replace(' ', 'T')}Z`) : null);
// TIME -> 1970-01-01 UTC, igual que parseTimeToDate() de lib/utils.ts.
const toTime = (s) => new Date(`1970-01-01T${s}Z`);

function remap(idMap, oldId, label) {
  if (oldId === null || oldId === undefined) return null;
  const newId = idMap.get(String(oldId));
  if (!newId) throw new Error(`FK huérfana en ${label}: ${oldId}`);
  return newId;
}

const newIds = (rows) => new Map(rows.map((r) => [String(r.id), randomUUID()]));

const prisma = new PrismaClient();
let source;
const credenciales = [];

try {
  source = await mysql.createConnection({ uri: MARIADB_URL, dateStrings: true });
  const read = async (table) => (await source.query(`SELECT * FROM \`${table}\``))[0];

  const negocios = await read('Negocio');
  const usuarios = await read('Usuario');
  const profesionales = await read('Profesional');
  const servicios = await read('Servicio');
  const profServ = await read('_ProfesionalToServicio');
  const horarios = await read('Horario');

  if ((await prisma.negocio.count()) > 0 || (await prisma.usuario.count()) > 0) {
    throw new Error('Supabase ya tiene datos en Negocio/Usuario. Abortando para no duplicar.');
  }

  const negocioIds = newIds(negocios);
  const usuarioIds = newIds(usuarios);
  const profesionalIds = newIds(profesionales);
  const servicioIds = newIds(servicios);

  const usuariosData = usuarios.map((u) => {
    const plain = generarPassword();
    credenciales.push({ email: u.email, rol: u.rol, password: plain });
    return {
      id: usuarioIds.get(String(u.id)),
      negocioId: remap(negocioIds, u.negocioId, 'Usuario.negocioId'),
      email: u.email,
      password: bcrypt.hashSync(plain, 10),
      rol: u.rol,
      nombre: u.nombre,
      activo: Boolean(u.activo),
      ultimoLogin: toDateTime(u.ultimoLogin),
    };
  });

  // Todo o nada: si algo falla dentro, Supabase queda como estaba.
  await prisma.$transaction(
    async (tx) => {
      await tx.negocio.createMany({
        data: negocios.map((n) => ({
          id: negocioIds.get(String(n.id)),
          slug: n.slug,
          nombre: n.nombre,
          logoUrl: n.logoUrl,
          colorPrimario: n.colorPrimario,
          direccion: n.direccion,
          whatsapp: n.whatsapp,
          instagram: n.instagram,
          plan: n.plan,
          estadoSuscripcion: n.estadoSuscripcion,
          tipoNegocio: n.tipoNegocio,
          fechaVencimiento: toDateTime(n.fechaVencimiento),
          activo: Boolean(n.activo),
          createdAt: toDateTime(n.createdAt),
        })),
      });
      await tx.usuario.createMany({ data: usuariosData });
      await tx.profesional.createMany({
        data: profesionales.map((p) => ({
          id: profesionalIds.get(String(p.id)),
          negocioId: remap(negocioIds, p.negocioId, 'Profesional.negocioId'),
          usuarioId: remap(usuarioIds, p.usuarioId, 'Profesional.usuarioId'),
          nombre: p.nombre,
          fotoUrl: p.fotoUrl,
          comision: p.comision,
          activo: Boolean(p.activo),
        })),
      });
      await tx.servicio.createMany({
        data: servicios.map((s) => ({
          id: servicioIds.get(String(s.id)),
          negocioId: remap(negocioIds, s.negocioId, 'Servicio.negocioId'),
          nombre: s.nombre,
          duracion: s.duracion,
          precio: s.precio,
          activo: Boolean(s.activo),
        })),
      });
      // Tabla puente implícita de Prisma: A = Profesional.id, B = Servicio.id.
      for (const link of profServ) {
        await tx.profesional.update({
          where: { id: remap(profesionalIds, link.A, '_ProfesionalToServicio.A') },
          data: { servicios: { connect: { id: remap(servicioIds, link.B, '_ProfesionalToServicio.B') } } },
        });
      }
      await tx.horario.createMany({
        data: horarios.map((h) => ({
          negocioId: remap(negocioIds, h.negocioId, 'Horario.negocioId'),
          profesionalId: remap(profesionalIds, h.profesionalId, 'Horario.profesionalId'),
          diaSemana: h.diaSemana,
          horaInicio: toTime(h.horaInicio),
          horaFin: toTime(h.horaFin),
          activo: Boolean(h.activo),
        })),
      });
    },
    { timeout: TX_TIMEOUT_MS },
  );

  // Las passwords van primero: si un conteo fallara, no se pierden.
  console.log('Passwords nuevas (se muestran UNA sola vez; guardalas en tu gestor):');
  console.table(credenciales);
  console.log('\nOK — filas en Supabase:');
  console.table({
    Negocio: await prisma.negocio.count(),
    Usuario: await prisma.usuario.count(),
    Profesional: await prisma.profesional.count(),
    Servicio: await prisma.servicio.count(),
    Horario: await prisma.horario.count(),
    ProfesionalServicio: profServ.length,
  });
} catch (err) {
  console.error('❌ Error:', err.message);
  process.exitCode = 1;
} finally {
  await source?.end();
  await prisma.$disconnect();
}

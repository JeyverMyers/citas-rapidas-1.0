# HANDOFF — Citas Rápidas

> **Sesión cerrada:** 2026-10-14 — sesión autónoma pre-deploy (Fases 1 a 16 + cierre).
> **Para quién:** el agente que retome el proyecto.
> **Mantenimiento:** reemplazar este archivo al cierre de cada sesión; el historial vive en `CHANGELOG.md`.
> **Prompt de apertura para la próxima sesión:** `docs/NEXT-SESSION.md`.

---

## 0. Cómo arrancar

Leer, en este orden y nada más al inicio:

1. `CLAUDE.md`
2. Este archivo
3. `docs/DEUDAS.md`: §2 (resumen) y las deudas 🔴 Críticas y 🟠 Altas abiertas
4. Las últimas 3 entradas de `CHANGELOG.md`

Según la tarea: `docs/DEPLOY-PLAN.md` (deploy), `docs/TEST-WOMPI-REFERENCE.md` (prueba de Wompi),
`docs/STORAGE-OPTIONS.md` (D-15), `docs/AUDITORIA-FASE4.md` (seguridad), `docs/SCRIPTS-AUDIT.md`
(scripts), `docs/DESIGN.md` (UI). `CONSTITUTION.md` se consulta por secciones: §7, §10, §12, §13.

---

## 1. Estado del proyecto

- **Stack:** Next.js **14.2.35**, Prisma 5.22, PostgreSQL en Supabase (proyecto "Citas rapidas",
  `us-east-1`), NextAuth 4 (JWT + credenciales), Wompi, `@vercel/analytics` 2.0.1, Windows +
  PowerShell 5.1.
- **Base de datos (verificado al cierre):** 4 migraciones aplicadas, RLS sin policies en todas las
  tablas. 2 negocios (`Zebulum-Barber`, real con pruebas de Wompi en sandbox; `12345-1`, de prueba),
  3 usuarios, 3 citas, 1 solicitud de contacto de prueba. **0 datos `test-*` ni `demo-*` sueltos.**
- **Deudas:** 120 registros · 54 abiertas · 56 resueltas · **1 crítica (D-114, mitigación activa) ·
  3 altas** (D-47, D-56, D-59) · 15 medias · 35 bajas.
- **Hosting decidido: Railway** (Hobby). Código listo; checklist del deploy en `docs/DEPLOY-RAILWAY.md`.
- **Wompi:** ✅ de punta a punta en sandbox (resultado + webhook). Pendiente la prueba de reuso de
  `reference` (D-88).
- **Landing y páginas públicas:** ✅ Lighthouse 100/100/100 (accesibilidad, buenas prácticas, SEO)
  en móvil y escritorio sobre el build de producción. JSON-LD, sitemap, robots, 404, imágenes para
  compartir, anti-spam en reservas.
- **Panel de suscripción:** ✅ rediseñado con tokens (Fase 4).
- **Deploy:** 🟡 plan escrito (`docs/DEPLOY-PLAN.md`), decisiones del usuario pendientes.
- **Árbol de git:** limpio al cierre. Rama `master`, sin `push` (todo local).

### 1.1 Qué se hizo en la sesión (resumen; detalle en `CHANGELOG.md`)

| Tramo | Resultado |
|---|---|
| Fases 1-8 | Auditoría de seguridad (15 endpoints), fixes, `.env.example`, rediseño de suscripción, landing 100/100/100, investigación de Wompi, plan de deploy |
| Fases 9-12 | Fixes menores (D-70, D-80, D-94, D-104), D-78, negocio demo y capturas del panel |
| Fix D-106 | Fechas de citas en hora de Bogotá (agenda, dashboard, clientes) |
| Fase 13 | SEO §10: JSON-LD, sitemap/robots, 404 (D-109), metadatos, anti-spam en reservas (D-111), WhatsApp para prospectos (D-112), Vercel Analytics (solo en Vercel) |
| Cierre | D-101 resuelta (optimizador acotado), D-114 con mitigación, JSDoc de fechas, D-115 con fix sugerido |
| Fase 14 | `docs/TEST-WOMPI-REFERENCE.md` (D-88) |
| Fase 15 | D-71 resuelta por verificación (Prisma 5.22 tolera CRLF/LF) |
| Fase 16 | `.env.example`, favicon, ícono de Apple, imágenes para compartir, robots/sitemap verificados |
| Cierre final | D-117 a D-119, §6.8 ampliada, `docs/SCRIPTS-AUDIT.md`, corrida completa de pruebas, este archivo, `docs/NEXT-SESSION.md` |
| Fase 8 (2026-10-15, preparación Railway) | D-118 cerrada; D-91 (IP desde la derecha), D-92 (cabeceras), D-100 (`NEXTAUTH_URL` local), D-120 (seed con frenos), D-15 (Supabase Storage); build con `prisma generate`, `db:deploy`, Node 22, `sharp`; `docs/DEPLOY-RAILWAY.md`. **Incidente:** el seed borró datos de desarrollo (DEUDAS §6.14) |

---

## 2. Pruebas automáticas

Apuntan al proyecto de Supabase del `.env` (hoy el único, que hace de desarrollo). Crean datos
temporales con prefijo `test-` y los borran. **Nunca correrlas contra producción**
(`docs/DEPLOY-PLAN.md` §3.3). Desde D-118 los scripts con base abortan si `DATABASE_URL` no es de
desarrollo (`scripts/guardia-db.ts`; forzar con `PERMITIR_PRUEBAS_DB=1`). Decidido el 2026-10-14: se
corren sin pedir OK porque no tocan datos reales. Inventario y riesgos: `docs/SCRIPTS-AUDIT.md`.

| Comando | Qué verifica | Requiere `npm run dev` |
|---|---|---|
| `npx tsx --tsconfig tsconfig.json scripts/test-tenant-isolation.mts` | 51 casos: un negocio no puede leer ni escribir datos de otro, más validaciones (D-70, D-94, D-104) | Sí |
| `npx tsx --tsconfig tsconfig.json scripts/test-booking-race.mts` | 11 casos: reservas simultáneas, respuesta pública solo con `id` (D-89), cliente existente sin cambios (D-90), rechazos del anti-spam (D-111) | Sí |
| `npx tsx scripts/test-wompi-signature.mts` | 20 casos: firmas de Wompi | No |
| `npx tsx --tsconfig tsconfig.json scripts/test-wompi-suscripcion.mts` | 27 casos: activación de suscripciones, dos pagos simultáneos (D-77), monto inválido (D-78), pago que espera 7 s el candado (D-119) | No |
| `npx tsx --tsconfig tsconfig.json scripts/test-acceso-suscripcion.mts` | 16 casos: acceso por vencimiento y días de gracia | No |
| `npx tsx --tsconfig tsconfig.json scripts/test-fechas.mts` | 8 casos: fechas en hora de Bogotá (D-106); correr también con `TZ=UTC` | No |
| `npx tsx --tsconfig tsconfig.json scripts/test-seo.mts` | 15 casos: JSON-LD (escape de `<`), sitemap y robots | No |
| `npx tsx --tsconfig tsconfig.json scripts/test-antispam.mts` | 9 casos: señuelo y tiempo mínimo de las reservas (D-111) | No |
| `npx tsx --tsconfig tsconfig.json scripts/test-whatsapp-plataforma.mts` | 7 casos: enlace de WhatsApp de la plataforma | No |
| `npx tsx scripts/test-guardia-db.mts` | 9 casos: la guardia de los scripts con base solo permite desarrollo (D-118) | No |
| `npx tsx scripts/test-404.mts` | 10 casos: la 404 no manda a ningún negocio (D-109) | Sí |
| `npx tsx scripts/test-metadatos.mts` | 17 casos: título, descripción y canonical; login con `noindex`; sin jerga en manifest y pie (D-117) | Sí |
| `npx tsx scripts/test-optimizador.mts` | 8 casos: optimizador de imágenes acotado (D-101); necesita internet | Sí |
| `npx tsx scripts/test-assets.mts` | 12 casos: favicon, ícono de Apple, imágenes para compartir, `twitter:card` | Sí |

**Última corrida completa: 2026-10-14** (servidor y base de desarrollo):

| # | Prueba | Casos | Estado |
|---|---|---|---|
| 1 | test-fechas (TZ=UTC y TZ=America/Bogota) | 8/8 y 8/8 | ✅ |
| 2 | test-antispam | 9/9 | ✅ |
| 3 | test-whatsapp-plataforma | 7/7 | ✅ |
| 4 | test-seo | 15/15 | ✅ |
| 5 | test-404 | 10/10 | ✅ |
| 6 | test-metadatos | 15/15 (hoy 17, con D-117) | ✅ |
| 7 | test-optimizador | 8/8 | ✅ |
| 8 | test-assets | 12/12 | ✅ |
| 9 | test-wompi-signature | 20/20 | ✅ |
| 10 | test-wompi-suscripcion | 25/25 | ✅ al reintentar (1ª: timeout de transacción por latencia, D-119; hoy 27 casos con el fix) |
| 11 | test-acceso-suscripcion | 16/16 | ✅ |
| 12 | test-tenant-isolation | 51/51 | ✅ |
| 13 | test-booking-race | 11/11 | ✅ |

**Total: 13/13 pruebas, 207 casos distintos** (215 contando `test-fechas` en las dos zonas). Las que
importan `@/…` necesitan `--tsconfig tsconfig.json`.

`POST /api/citas` tiene un límite de 30 reservas por hora por IP: `test-booking-race` hace ~13 por
corrida; correrlo seguido lo agota (`docs/DEUDAS.md` §6.11 para destrabarlo).

### 2.1 Negocio demo para capturas (D-87)

`scripts/seed-demo.mts` crea "Estudio Bella" (`/c/demo-citas-rapidas`, nicho uñas): 3 profesionales,
5 servicios, 8 clientes y 15 citas entre hace 3 días y dentro de 3, con nombres genéricos y
teléfonos ficticios (`30000001xx`). **No se deja en la base:** crear → capturar → borrar en la misma
sesión.

- Crear: `npx tsx --tsconfig tsconfig.json scripts/seed-demo.mts crear --cred <ruta fuera del repo>.json`
- Borrar: `npx tsx --tsconfig tsconfig.json scripts/seed-demo.mts borrar`
- Para entrar al panel: login y luego ir directo a `http://localhost:3000/<ruta>` (D-100).

---

## 3. Reglas de trabajo vigentes

- **Sin pedir OK:** lecturas, `tsc --noEmit`, `SELECT` en Supabase, las pruebas de la sección 2,
  edición de código y documentos mostrando el diff.
- **Modo autónomo por fases** (cuando el usuario lo indica): fase completa sin OK entre pasos
  internos, commits con el patrón pre-aprobado, **parar al final de cada fase** con el reporte.
  Diff antes de aplicar cuando el usuario lo pide o cuando un cambio pasa de 30 líneas.
- **Límites duros (siempre OK explícito; si hace falta, preparar el diff sin aplicar):**
  `prisma/schema.prisma`, `lib/auth.ts`, `lib/tenant.ts`, `lib/wompi.ts`, `lib/suscripciones.ts`,
  `app/api/wompi/*`, `.env`, `migrate deploy` o cambios de estructura de la base,
  `UPDATE`/`DELETE` sobre datos reales, `WOMPI_ENV` o llaves, la PWA (`public/sw.js`,
  `app/manifest.ts`, `components/pwa-register.tsx`), `npm install`, rotar contraseñas, borrar ramas
  o tags. **Nunca:** `git push`.
- Un fix por commit; `tsc --noEmit` entre commits; prueba antes del commit; `CHANGELOG.md` y
  `docs/DEUDAS.md` en cada fase. Deuda nueva → registrarla antes de arreglarla, sin huecos de IDs.
- Credenciales siempre enmascaradas; nunca leer valores del `.env` (solo nombres de variables).
- Cortes del pooler de Supabase: protocolo de `docs/DEUDAS.md` §6.8 (un `SELECT 1` y un solo
  reintento).
- El usuario a veces hace él mismo los commits que aprueba: mirar `git log` antes de commitear.
- Si se duda si algo es autónomo o requiere OK → tratarlo como "requiere OK".

---

## 4. Cola de trabajo

| # | Tarea | Notas |
|---|---|---|
| 1 | **Prueba de Wompi en sandbox (D-88)** | Con el usuario presente; plan en `docs/TEST-WOMPI-REFERENCE.md`. Recomendado en un negocio de prueba, no en Zebulum |
| 2 | **D-114: migración a Next 15.5.24+** | Sesión dedicada, 4-8 h, antes del deploy. Revisar NextAuth 4, `params` asíncronos, `next/og` (D-116) |
| 3 | **D-47: Ley 1581** | Con abogado. Consentimiento en wizard y contacto (toca el schema, con OK) |
| 4 | **Deploy a Railway** | Seguir `docs/DEPLOY-RAILWAY.md`: Supabase de producción + bucket `media`, repo en GitHub, variables, pre-deploy `npm run db:deploy`, datos iniciales, verificación |
| 5 | **Decisiones del usuario** | Sección 5 |
| 6 | **Post-deploy** | Verificar D-91 con un `X-Forwarded-For` falso y las pruebas HTTP con `TEST_BASE_URL` (`docs/DEPLOY-RAILWAY.md` §6) |
| 7 | **Abrir al público** | Después de D-47 y, recomendado, D-114 |
| 8 | Visual | D-87, D-97, D-98, D-99, D-73, D-107, D-108, D-110 (con las skills de diseño) |

### 4.1 Diffs propuestos sin aplicar (requieren OK)

**D-117:** aplicada el 2026-10-14 (manifest y pie de la página de negocio).

**D-119:** aplicada el 2026-10-14 (timeout de 15 s en la transacción del pago).

**D-88 — Segundo cobro sobre la misma `reference` (`lib/suscripciones.ts`, límite duro):** hoy un
APPROVED sobre una suscripción ya `activa` devuelve `"registrado"` sin extender. Opción 1: extender
también (si `suscripcion.wompiTransactionId !== tx.id`); opción 2: guardar el `Pago` como
`"SEGUNDO_COBRO"` para reembolso. Aplicar **solo** si la prueba en sandbox confirma el doble cobro.

---

## 5. Decisiones pendientes del usuario

1. **Hosting:** Vercel en `iad1` (recomendado, `docs/DEPLOY-PLAN.md` §3.1) vs alternativas.
2. **Dominio:** `.co` + `.com` redirigido (recomendado).
3. **Supabase:** plan Pro + proyecto de producción separado del de desarrollo (recomendado).
4. **Zebulum:** cuándo limpiar sus datos de prueba (SQL de `docs/DEPLOY-PLAN.md` §5), su vencimiento
   real (hoy 20/01/2028 por las pruebas de Wompi), su `createdAt` (D-76) y su Instagram (D-84).
5. **Fecha de la migración a Next 15** (D-114), antes del deploy real.
6. **Si se borran** el negocio de prueba `12345-1` y la solicitud de contacto de prueba.
7. **Formulario de contacto** mientras no esté D-47: agregar consentimiento o deshabilitarlo.
8. **D-88:** negocio de prueba u Zebulum para la prueba en sandbox.
9. **`scripts/migrate-mariadb-to-supabase.mjs`:** archivarlo o borrarlo (ya cumplió; imprime
    contraseñas, ver `docs/SCRIPTS-AUDIT.md`).

---

## 6. Advertencias

- **NO deployar en Next 14.2.35 sin las mitigaciones de D-114** (D-101 cerrado, producción en
  Linux, ngrok apagado). Lo ideal: migrar a Next 15.5.24+ antes del deploy.
- **ngrok apagado** salvo durante pruebas de Wompi: con el túnel abierto, el servidor de desarrollo
  (Windows) queda expuesto (D-114).
- **`NEXT_PUBLIC_APP_URL`** apunta al túnel de ngrok (sale en sitemap, robots, JSON-LD y canonical):
  en producción, el dominio. **`NEXT_PUBLIC_WHATSAPP_PLATFORM`** debe cargarse en el hosting. Las dos
  se fijan al compilar: cambiarlas exige redeploy (D-115).
- **`NEXTAUTH_URL` local = `http://localhost:3000` (D-100).** Para probar Wompi con el túnel, cambiarla
  temporalmente al túnel. Las contraseñas de las 2 cuentas de desarrollo (`owner@barberflow.com`,
  `admin@zebulum.com`) están en `.claude/credenciales-dev.json` (ignorado por git).
- **Zebulum (desarrollo) quedó sin servicios ni profesionales** tras el incidente del seed (DEUDAS §6.14):
  cargarlos desde el panel si hacen falta para probar reservas.
- **Rotar antes del deploy** la contraseña de la cuenta super_admin (quedó en un log de desarrollo el
  2026-10-13, `docs/DEUDAS.md` §6.10).
- **Pooler de Supabase:** cortes transitorios (P1001) que rompen requests y el build; protocolo en
  `docs/DEUDAS.md` §6.8. La landing lee la base al compilar (D-115).
- **Guardia de pruebas (D-118):** `scripts/guardia-db.ts` solo permite el proyecto de desarrollo.
  **No agregar el proyecto de producción** a `PROYECTOS_DE_DESARROLLO`.
- **`next/og` en Windows:** en el runtime de Node no carga su fuente; las imágenes usan `edge` (D-116).
- **No actualizar Prisma** a 8.x (D-64). Al subir de versión mayor, repetir la comprobación de D-71.
- **Patrón de fuga entre negocios a vigilar:** todo `update`/`delete` lleva `where: { id, negocioId }`;
  nunca confiar en el `negocioId` que manda el cliente.
- **Endpoints públicos:** responder solo lo que la pantalla usa (lección de D-89).
- **Toda tabla nueva** necesita `ENABLE ROW LEVEL SECURITY` en su migración (`docs/DEUDAS.md` §6.2).
- **Procesos Node huérfanos** en Windows pueden servir código viejo (§6.7). Si `.next` se corrompe
  ("missing required error components"), parar el servidor y borrar `.next`.
- **Estados que cortan el acceso:** `pausada`, `suspendida`, `cancelada`.
- **Wompi:** la URL de eventos se configura **por modo** en su panel (pruebas / producción).
- **Restos aceptados:** hold con GET (D-68); `PATCH /api/citas/[id]` no revisa choques al reactivar
  (D-01); escritura extra del rate limit (D-67); salto inicial de `TurnoReverso` (D-102).
- `CONSTITUTION.md` arrastra texto de chat al inicio y al final del archivo; pendiente de limpiar.

---

## 7. Bloqueantes para avanzar al deploy

- Decisiones del usuario: hosting, dominio, Supabase Pro.
- D-47 requiere abogado.
- D-114 requiere sesión dedicada (migración a Next 15) antes del deploy.
- D-88 requiere la prueba en sandbox con el usuario.
- La configuración en Railway y Supabase de producción (usuario; `docs/DEPLOY-RAILWAY.md`).

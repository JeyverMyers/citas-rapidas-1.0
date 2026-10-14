# HANDOFF — Retomar Citas Rápidas

> **Sesión resumida:** 2026-10-14 — sesión autónoma por fases (Fases 1–8): auditoría de seguridad,
> fixes, configuración, rediseño de suscripción, landing, investigación de Wompi y plan de deploy.
> **Para quién:** el agente que retome el proyecto.
> **Mantenimiento:** reemplazar este archivo al cierre de cada sesión; el historial vive en `CHANGELOG.md`.

---

## 0. Cómo arrancar

Leer, en este orden y nada más al inicio:

1. `CLAUDE.md`
2. Este archivo
3. `docs/DEUDAS.md`: §2 (resumen) y las deudas 🟠 Altas abiertas
4. Las últimas 2 entradas de `CHANGELOG.md`

Según la tarea: `docs/DEPLOY-PLAN.md` (deploy), `docs/AUDITORIA-FASE4.md` (seguridad),
`docs/DESIGN.md` (UI). `CONSTITUTION.md` se consulta por secciones: §7, §12, §13, §19.

---

## 1. Estado del proyecto

- **Stack:** Next.js 14, Prisma 5.22, **PostgreSQL en Supabase** (proyecto "Citas rapidas",
  `us-east-1`), NextAuth (JWT + credenciales), Wompi, Windows + PowerShell 5.1.
- **Base de datos:** 4 migraciones aplicadas (`0_init_postgres`, `1_enable_rls`, `2_rate_limit`,
  `3_solicitud_contacto`), RLS sin policies en todas las tablas. Datos: `Zebulum-Barber` (real,
  con las pruebas de Wompi en sandbox), `12345-1` (prueba), 3 usuarios, 1 solicitud de contacto de
  prueba. **0 datos `test-*` sueltos** (verificado al cierre).
- **Wompi:** verificado de punta a punta en sandbox (página de resultado y webhook con evento real).
- **Deudas:** 116 registros · 58 abiertas · 48 resueltas · **1 crítica (D-114) · 5 altas** (D-15,
  D-47, D-56, D-59, D-100).
- **Árbol de git:** limpio al cierre. Rama `master`, sin `push` (todo local).

### 1.1 Hecho en la sesión autónoma del 2026-10-14

| Fase | Resultado | Deudas |
|---|---|---|
| 1 — Auditoría de seguridad (solo lectura) | `docs/AUDITORIA-FASE4.md`: 15 endpoints, 0 críticos, 1 alto | Nuevas: D-89 a D-94 |
| 2 — Fixes de la auditoría | `POST /api/citas` responde solo `{ id }`; borrado `GET /api/negocios/[slug]`; Zod en el `PATCH` del super-admin | Resueltas: D-89, D-65, D-69 |
| 3 — Configuración | `.env.example` real; sin `db:push`; `UPDATE` del Instagram de Zebulum escrito (no ejecutado) | Resueltas: D-82, D-83 · D-84 lista para ejecutar |
| (entre 3 y 4) | La reserva pública ya no modifica clientes existentes | Resuelta: D-90 · Nueva: D-95 |
| 4 — Pantallas de suscripción | Estado anunciado, acciones claras, fecha nueva antes de pagar (`calcularPeriodoRenovacion`), tokens, jerarquía, tabla de pagos | Resuelta: D-85 · Nuevas: D-96, D-97, D-98 |
| 5 — Landing | `metadataBase`, anillo de foco dorado, "Saltar al contenido", `TurnoReverso` siempre visible y con giro también en pantallas altas; Lighthouse 100/100/100 | Resuelta: D-86 · Nuevas: D-87, D-99, D-100, D-102 |
| 6 — Reuso de referencias de Wompi | Documentación no concluyente; plan de prueba en sandbox | Nueva: D-88 · D-75 actualizada |
| 7 — Plan de deploy | `docs/DEPLOY-PLAN.md` (sin ejecutar) | Nueva: D-101 |
| 8 — Cierre | `CONSTITUTION.md` §12 (#29 resuelta) y este archivo | — |

### 1.2 Sesión pre-deploy (Fases 9 a 16, 2026-10-14)

Fases 9 a 12 y el fix de D-106: ver `CHANGELOG.md`. **Fase 13 (SEO/Performance) completada:**
JSON-LD (landing y `/negocios`), `sitemap.xml` y `robots.txt`, 404 propia (D-109), metadatos de
negocio/reservar/login, anti-spam en reservas (señuelo + tiempo mínimo + límite por IP; D-111),
enlace de WhatsApp para prospectos en la landing (D-112) y fix propuesto de D-110 (contraste del
color de cada negocio) y Vercel Analytics (solo en Vercel). Siguen: Fase 14 (plan del test de Wompi, D-88), 15 (D-71), 16 (assets PWA/OG,
`.env.example`).

---

## 2. Pruebas automáticas disponibles

Apuntan al proyecto de Supabase del `.env` (hoy el único, que hace de desarrollo). Crean datos
temporales con prefijo `test-` y los borran. **Nunca correrlas contra producción**
(`docs/DEPLOY-PLAN.md` §3.3). Decidido el 2026-10-14: se corren sin pedir OK porque no tocan datos
reales.

| Comando | Qué verifica | Requiere `npm run dev` |
|---|---|---|
| `npx tsx --tsconfig tsconfig.json scripts/test-tenant-isolation.mts` | 51 casos: un negocio no puede leer ni escribir datos de otro, más validaciones (D-70, D-94, D-104) | Sí |
| `npx tsx --tsconfig tsconfig.json scripts/test-booking-race.mts` | 11 casos: reservas simultáneas, respuesta pública solo con `id` (D-89), cliente existente sin cambios (D-90), rechazos del anti-spam (D-111) | Sí |
| `npx tsx scripts/test-wompi-signature.mts` | Firmas de Wompi | No |
| `npx tsx --tsconfig tsconfig.json scripts/test-wompi-suscripcion.mts` | 25 casos: activación de suscripciones con pagos simulados, dos pagos simultáneos (D-77) y monto inválido en revisión (D-78) | No |
| `npx tsx --tsconfig tsconfig.json scripts/test-acceso-suscripcion.mts` | 16 casos: acceso por vencimiento y días de gracia | No |
| `npx tsx --tsconfig tsconfig.json scripts/test-fechas.mts` | 8 casos: fechas de citas en hora de Bogotá (D-106); correr también con `TZ=UTC` | No |
| `npx tsx --tsconfig tsconfig.json scripts/test-seo.mts` | 15 casos: JSON-LD (escape de `<`), sitemap y robots | No |
| `npx tsx --tsconfig tsconfig.json scripts/test-antispam.mts` | 9 casos: señuelo y tiempo mínimo de las reservas públicas (D-111) | No |
| `npx tsx --tsconfig tsconfig.json scripts/test-whatsapp-plataforma.mts` | 7 casos: enlace de WhatsApp de la plataforma (sin número no hay enlace) | No |
| `npx tsx scripts/test-optimizador.mts` | 8 casos: el optimizador de imágenes solo acepta los orígenes permitidos (D-101); necesita internet | Sí |
| `npx tsx scripts/test-assets.mts` | 12 casos: favicon, ícono de Apple, imágenes para compartir y `twitter:card` | Sí |
| `npx tsx scripts/test-404.mts` | 10 casos: la 404 no manda a ningún negocio y ofrece directorio e inicio (D-109) | Sí |
| `npx tsx scripts/test-metadatos.mts` | 15 casos: título, descripción y canonical de las páginas públicas; login con `noindex` | Sí |

**Última corrida completa: 2026-10-14** (servidor de desarrollo, base de desarrollo):

| # | Prueba | Casos | Estado |
|---|---|---|---|
| 1 | test-fechas (TZ=UTC y TZ=America/Bogota) | 8/8 y 8/8 | ✅ |
| 2 | test-antispam | 9/9 | ✅ |
| 3 | test-whatsapp-plataforma | 7/7 | ✅ |
| 4 | test-seo | 15/15 | ✅ |
| 5 | test-404 | 10/10 | ✅ |
| 6 | test-metadatos | 15/15 | ✅ |
| 7 | test-optimizador | 8/8 | ✅ |
| 8 | test-assets | 12/12 | ✅ |
| 9 | test-wompi-signature | 20/20 | ✅ |
| 10 | test-wompi-suscripcion | 25/25 | ✅ al reintentar (1ª: timeout de transacción por latencia, D-119) |
| 11 | test-acceso-suscripcion | 16/16 | ✅ |
| 12 | test-tenant-isolation | 51/51 | ✅ |
| 13 | test-booking-race | 11/11 | ✅ |

**Total: 13/13 pruebas, 223 casos.** Las que usan `@/…` necesitan `--tsconfig tsconfig.json`
(ver la tabla de comandos).

`POST /api/citas` tiene un límite de 30 reservas por hora por IP: correr `test-booking-race` muchas
veces seguidas lo agota (ver `docs/DEUDAS.md` §6.11 para destrabarlo).

### 2.1 Negocio demo para capturas (D-87)

`scripts/seed-demo.mts` crea "Estudio Bella" (`/c/demo-citas-rapidas`, nicho uñas): 3 profesionales,
5 servicios, 8 clientes y 15 citas entre hace 3 días y dentro de 3, con nombres genéricos y
teléfonos ficticios (`30000001xx`). **No se deja en la base:** mientras existe aparece en
`/negocios`. Flujo: crear → capturar → borrar, en la misma sesión.

- Crear: `npx tsx --tsconfig tsconfig.json scripts/seed-demo.mts crear --cred <ruta fuera del repo>.json`
  (la contraseña del admin `demo-admin@example.test` se escribe solo en esa ruta).
- Borrar: `npx tsx --tsconfig tsconfig.json scripts/seed-demo.mts borrar`.
- Para entrar al panel con el demo: login y luego ir directo a `http://localhost:3000/<ruta>` (D-100).
- Nunca correrlo contra producción.

---

## 3. Reglas de trabajo vigentes

- **Sin pedir OK:** lecturas, `tsc --noEmit`, `SELECT` en Supabase, las pruebas de la sección 2,
  edición de código y documentos mostrando el diff.
- **Modo autónomo por fases** (cuando el usuario lo indica): fase completa sin OK entre pasos
  internos, commits con el patrón pre-aprobado de cada fase, **parar al final de cada fase** con
  el reporte y esperar OK. Diff antes de commitear cuando el usuario lo pide o cuando un cambio
  pasa de 30 líneas.
- **Límites duros (siempre OK explícito):** `prisma/schema.prisma`, `lib/auth.ts`,
  `lib/tenant.ts`, `lib/wompi.ts`, `lib/suscripciones.ts`, `app/api/wompi/*`, `.env`,
  `migrate deploy`, cualquier `UPDATE`/`DELETE` sobre datos reales, llaves de Wompi, la PWA,
  `npm install`, rotar contraseñas, borrar ramas o tags. **Nunca:** `git push`.
- Un fix por commit; `tsc --noEmit` entre commits; `CHANGELOG.md` y `docs/DEUDAS.md` en cada fase.
- Deuda nueva → se registra en `docs/DEUDAS.md` antes de arreglarla.
- Credenciales siempre enmascaradas; las contraseñas de prueba se generan y quedan fuera del repo.
- El usuario a veces hace él mismo los commits que aprueba: mirar `git log` antes de commitear.

---

## 4. Próxima sesión

### 4.1 Pendientes (en este orden, salvo que el usuario decida otro)

1. **Decisiones del usuario** (sección 4.2): sin ellas no se puede avanzar con el deploy.
2. **D-88 — Reuso de referencias de Wompi:** prueba en sandbox junto con el usuario según
   `docs/TEST-WOMPI-REFERENCE.md`. Antes de cobrar de verdad.
3. **Bloqueantes de código del deploy** (`docs/DEPLOY-PLAN.md` §2.1), una sesión dedicada:
   - **D-15** — archivos subidos a storage externo (recomendado: Supabase Storage).
   - **D-101** — resuelta (dominios acotados). Al implementar D-15, agregar a `next.config.mjs` el host exacto del storage.
   - **D-92** — cabeceras de seguridad; **D-91** — IP real en el rate limit; **D-100** —
     `NEXTAUTH_URL`/`NEXT_PUBLIC_APP_URL` con el dominio. Las tres dependen del hosting elegido.
   - **D-71** — resuelta por verificación (Fase 15): Prisma 5.22 tolera CRLF/LF. D-80 ya resuelta.
4. **D-47 — Ley 1581:** texto legal (requiere abogado) y consentimiento en el wizard y en el
   formulario de contacto (toca `prisma/schema.prisma`, con OK). Sin esto el formulario no va a
   producción.
5. **Plan de deploy** (`docs/DEPLOY-PLAN.md`):
   - Separar un proyecto de Supabase de producción del de desarrollo (§3.3).
   - Las pruebas automáticas, siempre contra desarrollo.
   - La limpieza de datos de Zebulum (§5), con `pg_dump` específico, lectura previa, verificación
     a mano y el usuario presente; nunca en automático.
6. **Visual (después de lo anterior, con las 3 skills de diseño cargadas):** D-87 (capturas reales
   del panel, necesita un negocio de demostración), D-97, D-98, D-99, D-73.

### 4.1.1 Diffs propuestos sin aplicar (requieren OK)

**D-117 — Manifest (`app/manifest.ts`, límite duro de la PWA), 1 línea:**
```diff
-    description: "SaaS multi-tenant white-label de reservas para negocios.",
+    description: "Reserva tu turno en barberías, estudios de uñas, spas y más, o recibe reservas en tu negocio.",
```
Misma descripción que `app/layout.tsx`. No cambia `name`, íconos, `start_url`, `display` ni colores.
Efecto: solo el texto que muestra el sistema al instalar la app.

**D-117 — Pie de la página de cada negocio (`app/(public)/c/[slug]/page.tsx`), 1 línea:**
```diff
-          <span style={{ color }}>Citas Rápidas</span> · SaaS multi-tenant
+          <span style={{ color }}>Citas Rápidas</span>
```
Queda "Powered by Citas Rápidas". Alternativa en español: "Reservas con Citas Rápidas". El color del
negocio en ese texto es D-110 (contraste).

**D-88 — Segundo cobro sobre la misma `reference` (`lib/suscripciones.ts`, límite duro):** opción 1
(extender también) u opción 2 (marcar para reembolso), detalladas en la conversación de la Fase 15 y
resumidas en D-88. Aplicar solo si la prueba de `docs/TEST-WOMPI-REFERENCE.md` confirma el doble cobro.

### 4.2 Decisiones pendientes del usuario

- **Hosting:** recomendado Vercel en `iad1` (`docs/DEPLOY-PLAN.md` §3.1).
- **Dominio:** recomendado `.co` (+ `.com` para redirigir, si está libre).
- **Supabase:** plan Pro para producción y proyecto separado del de desarrollo.
- **Cuándo limpiar los datos de Zebulum** y cuál es su **vencimiento real** (hoy 20/01/2028 por
  las pruebas de Wompi); si se corrigen su `createdAt` (D-76) y su Instagram (D-84).
- Si se borran el negocio de prueba `12345-1` y la solicitud de contacto de prueba.
- Formulario de contacto mientras no esté D-47: agregar consentimiento o deshabilitarlo.

---

## 5. Advertencias

- **Variables públicas en producción:** `NEXT_PUBLIC_APP_URL` hoy apunta al túnel de ngrok (sale en
  el sitemap, el JSON-LD y los canonical): en el deploy, el dominio real. `NEXT_PUBLIC_WHATSAPP_PLATFORM`
  (número de la plataforma) debe cargarse en el hosting; sin ella la landing no muestra el enlace.
- **D-114 (Crítica): Next 14.2.35 sin parches de seguridad** (2 RCE, uno en servidores Windows).
  Mientras no se migre a Next 15.5.24+, mantener el túnel de ngrok apagado salvo durante pruebas de
  Wompi: con el túnel abierto, el servidor de desarrollo (Windows) queda expuesto a internet.
- **Rotar antes del deploy** la contraseña de la cuenta super_admin (quedó en un log de
  desarrollo el 2026-10-13, `docs/DEUDAS.md` §6.10).
- **`NEXTAUTH_URL` apunta al túnel de ngrok (D-100):** al iniciar sesión en `localhost`, NextAuth
  redirige al túnel. Para trabajar en local, entrar directo a `http://localhost:3000/<ruta>` después
  del login (la cookie de sesión queda en `localhost`).
- **No actualizar Prisma** a 8.x (D-64).
- **Patrón de fuga entre negocios a vigilar:** validar el `negocioId` que manda el cliente en vez
  del `negocioId` del registro. Todo `update`/`delete` lleva `where: { id, negocioId }`.
- **Endpoints públicos:** responder solo lo que la pantalla usa (lección de D-89).
- **Toda tabla nueva** necesita `ENABLE ROW LEVEL SECURITY` en su migración (`docs/DEUDAS.md` §6.2).
- **Procesos Node huérfanos** en Windows pueden servir código viejo y hacer fallar pruebas (§6.7).
- **Estados que cortan el acceso:** `pausada`, `suspendida`, `cancelada`. `pendiente` y `vencida`
  pueden entrar a pagar.
- **Wompi:** la URL de eventos se configura **por modo** en su panel (pruebas / producción).
- **Restos aceptados:** el hold se crea con GET (D-68); `PATCH /api/citas/[id]` no revisa choques
  al reactivar una cita (D-01); el contador del rate limit agrega una escritura por request (D-67);
  salto inicial de `TurnoReverso` en pantallas altas (D-102).
- `CONSTITUTION.md` arrastra texto de chat al inicio y al final del archivo; pendiente de limpiar.

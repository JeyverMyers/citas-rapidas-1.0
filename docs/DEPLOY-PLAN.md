# Plan de deploy a producción (Fase 8)

> **Estado:** borrador, **sin ejecutar**. Escrito el 2026-10-14 (Fase 7 de la sesión autónoma).
> **Para quién:** el usuario, que decide, y el agente, que ejecuta paso a paso con OK.
> **Regla:** ningún paso de este documento se ejecuta sin OK explícito. Los que tocan datos
> reales, llaves o contraseñas los hace o aprueba el usuario uno por uno.
> **Datos de la DB citados:** `SELECT` del 2026-10-14.

---

## 1. Estado de partida

- **App:** Next.js 14 (App Router), Prisma 5.22, NextAuth (JWT + credenciales), Wompi para las
  suscripciones. Sin `Dockerfile` ni configuración de hosting en el repo.
- **Base de datos:** un único proyecto de Supabase ("Citas rapidas", `us-east-1`), con 4
  migraciones aplicadas y RLS sin policies en todas las tablas. **Hoy ese mismo proyecto se usa
  para desarrollo y para las pruebas automáticas** (crean y borran datos `test-*`).
- **Datos:** 2 negocios (`Zebulum-Barber`, real; `12345-1`, de prueba creado a mano), 3 usuarios,
  1 solicitud de contacto de prueba. Zebulum tiene 5 pagos y 9 suscripciones de las pruebas de
  Wompi en sandbox, y su vencimiento quedó en 20/01/2028 por esas pruebas.
- **Deudas que bloquean o condicionan el deploy:** D-15, D-47, D-71, D-80, D-88, D-91, D-92,
  D-100, D-101, más la limpieza de datos de Zebulum (D-74, D-75, D-76, D-84).

---

## 2. Checklist previo (todo en ✅ antes del día del deploy)

### 2.1 Bloqueantes de código (cada uno es una sesión o un commit propio, con OK)

- [x] **D-15 — Archivos subidos fuera del disco local.** (2026-10-15: implementado con Supabase Storage,
      `lib/storage.ts`; falta crear el bucket `media` y cargar las variables.) `POST /api/upload` escribe en
      `public/uploads/`; en un hosting serverless ese disco no persiste (o es de solo lectura).
      Recomendación: **Supabase Storage** (mismo proveedor, mismo panel; bucket público solo para
      logos y fotos). Incluye migrar los archivos que ya existan en `public/uploads/`.
- [x] **D-101 — Acotar `images.remotePatterns`** (2026-10-14: solo https y hosts exactos). Con D-15, agregar el host exacto del proyecto de Supabase de producción.
- [x] **D-92 — Cabeceras de seguridad** (2026-10-15): HSTS, `X-Frame-Options`,
      `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` y una CSP mínima
      (`frame-ancestors`, `base-uri`, `form-action`, `object-src`). Pendiente como mejora: `script-src`.
- [x] **D-91 — IP real en el rate limit.** Confirmar en la documentación del hosting elegido que
      sobrescribe `x-forwarded-for` (o usar su header propio). Sin esto, los límites se esquivan.
- [ ] **D-80 — Fecha de vencimiento obligatoria** al crear un negocio desde el super-admin
      (`now() + 30 días`), para que ningún negocio nuevo quede con acceso indefinido.
- [x] **D-71 — Checksum de migraciones con CRLF.** Verificado (2026-10-14): Prisma 5.22 tolera las
      diferencias de fin de línea; un clon limpio da "up to date". Sin fix (ver DEUDAS §6.12).

### 2.2 Bloqueantes legales

- [ ] **D-47 — Ley 1581.** Política de tratamiento de datos, consentimiento en el wizard de
      reserva y en el formulario de contacto (`consentimientoAt`, `ipConsentimiento`; toca
      `prisma/schema.prisma`, con OK), y términos para negocios. **Requiere el texto de un abogado.**
      Mientras no esté, el formulario de contacto no debe quedar público (ver `docs/HANDOFF.md`).

### 2.3 Credenciales y configuración (las hace el usuario; el agente solo da instrucciones)

- [ ] **Rotar la contraseña de la cuenta super_admin**, expuesta en un log de desarrollo el
      2026-10-13 (`docs/DEUDAS.md` §6.10), y las contraseñas memorables de desarrollo (§6.6).
- [ ] **`NEXTAUTH_SECRET` nuevo** para producción (más de 32 caracteres aleatorios); no reusar el
      de desarrollo.
- [x] **D-100 — `NEXTAUTH_URL` y `NEXT_PUBLIC_APP_URL`** con el dominio real (no el túnel de ngrok).
      Desarrollo: `NEXTAUTH_URL` en localhost (2026-10-15). Producción: cargarlas en Railway antes del build.
- [ ] **Wompi a producción:** `WOMPI_ENV="production"` y las cuatro llaves `pub_prod_…`,
      `prv_prod_…`, `prod_integrity_…`, `prod_events_…`. La app se niega a cobrar si no coinciden
      (`getWompiConfig()`).
- [ ] **URL de eventos de Wompi en el modo producción del panel** →
      `https://<dominio>/api/wompi/webhook`. Lección del sandbox: la URL se guarda por modo; si
      se configura en el modo equivocado, los eventos no llegan (`docs/HANDOFF.md`, punto 1).
- [ ] **D-88 — Reuso de referencias de Wompi:** hacer la prueba en sandbox antes de cobrar de
      verdad (reabrir la URL de un checkout ya pagado y ver qué hace Wompi).

### 2.4 Datos (SQL listo abajo, §5; cada bloque se ejecuta con OK)

- [ ] **Limpiar las pruebas de Wompi de Zebulum** (D-74, D-75) y **decidir su vencimiento real**.
- [ ] **Instagram con `\r\n`** (D-84; `UPDATE` ya escrito en `docs/DEUDAS.md`).
- [ ] **`createdAt` de Zebulum en el futuro** (D-76): decidir si se corrige.
- [ ] **Negocio de prueba `12345-1`** y la **solicitud de contacto de prueba**: decidir si se borran.

---

## 3. Decisiones pendientes (con opciones y recomendación)

> Precios y límites de los planes cambian: **verificarlos en la página de cada proveedor el día
> de la decisión**. Este documento no cita cifras para no dejar datos viejos.

### 3.1 Hosting

| Opción | A favor | En contra |
|---|---|---|
| **Vercel** | Hecho para Next.js (App Router, `next/image`, middleware) sin configuración; deploy por git; región elegible cerca de Supabase (`us-east-1`) | Disco efímero (obliga D-15); el optimizador de imágenes cobra por uso (obliga D-101); límites de duración de funciones (la transacción de reserva usa hasta 20 s de timeout) |
| **Railway / Render** | Proceso Node persistente (contenedor), sin límites de función; precio por recursos | Hay que configurar build, salud y escalado; el disco igual conviene sacarlo (D-15) |
| **Fly.io** | Contenedores cerca del usuario, control fino | Más operación (Dockerfile, máquinas, volúmenes); curva mayor para un equipo de una persona |

**Recomendación: Vercel**, con la región de funciones en `us-east-1` (Washington, `iad1`) para
quedar junto a Supabase. Es el camino con menos operación para un Next.js 14 y un solo
desarrollador. Condiciones: D-15 y D-101 resueltas antes, y confirmar en su documentación el
tratamiento de `x-forwarded-for` (D-91) y la duración máxima de funciones del plan elegido.

### 3.2 Dominio

| Opción | A favor | En contra |
|---|---|---|
| `.com` | Reconocible, internacional | Nombres cortos casi siempre ocupados |
| `.co` | Natural para Colombia; suele haber nombres libres | Se confunde con `.com` al escribir |
| `.com.co` | Explícitamente colombiano | Largo para escribir y dictar |

**Recomendación:** `.co` si el nombre está libre (el público y los negocios son de Colombia), y
comprar también el `.com` si está disponible, para redirigirlo. **Decisión del usuario.** Las
páginas de cada negocio siguen en `/c/<slug>` (no hacen falta subdominios por negocio).

### 3.3 Supabase: proyecto y plan

- **Separar producción de desarrollo (recomendado, antes del deploy).** Hoy dev, pruebas
  automáticas y los datos reales de Zebulum comparten un proyecto. Propuesta: crear un proyecto
  nuevo para producción, aplicar las 4 migraciones con `migrate deploy`, y migrar ahí solo los
  datos reales (Zebulum y sus usuarios), ya limpios. El proyecto actual queda para desarrollo.
  Así las pruebas nunca tocan producción.
- **Las pruebas automáticas apuntan siempre al proyecto de DESARROLLO.** Los scripts
  `scripts/test-*.mts` crean y borran negocios, citas, suscripciones y pagos `test-*`; contra
  producción ensuciarían las métricas, podrían chocar con datos reales y quedarían registros si
  una prueba falla a mitad. En producción, solo pruebas de humo **no destructivas** (las de §4.1:
  leer páginas, iniciar sesión, una reserva y un pago reales y controlados). Antes de correr
  cualquier script, comprobar a qué proyecto apunta el `.env` en uso.
- **Plan gratuito vs Pro.** El gratuito tiene límites y, según la documentación de Supabase a la
  fecha, **pausa los proyectos inactivos** (a verificar el criterio vigente); para un servicio
  que cobra a negocios eso es inaceptable. **Recomendación: Pro para producción** (copias
  automáticas diarias y sin pausa por inactividad, a verificar en su página de precios); el
  proyecto de desarrollo puede seguir en el plan gratuito.

### 3.4 Backups

- **Automáticos:** los del plan Pro de Supabase (diarios; verificar retención). Opcional: PITR
  (recuperación a un momento exacto) si el volumen lo justifica más adelante.
- **Manual antes de cada cambio riesgoso** (regla de `CONSTITUTION.md` §12): `pg_dump` con la
  `DIRECT_URL` de producción, guardado fuera del repo (`backup_*.sql` ya está en `.gitignore`).
- **Prueba de restauración:** una vez, restaurar un backup en el proyecto de desarrollo para
  confirmar que sirve. Un backup que nunca se restauró no está verificado.

---

## 4. Orden de ejecución

> Tiempos estimados de trabajo efectivo; no incluyen esperas de DNS ni de terceros (abogado, Wompi).

| # | Paso | Quién | Tiempo | Requisito |
|---|---|---|---|---|
| 1 | Decidir §3 (hosting, dominio, Supabase, backups) | Usuario | — | — |
| 2 | Resolver bloqueantes de código §2.1 (D-15, D-101, D-92, D-80, D-71; D-91 tras elegir hosting) | Agente con OK | 1–2 sesiones | Paso 1 |
| 3 | Texto legal y consentimiento (D-47) | Abogado + agente con OK | según abogado | — |
| 4 | Prueba de D-88 en sandbox | Usuario + agente | 30 min | — |
| 5 | Comprar el dominio y crear el proyecto de hosting (sin deploy) | Usuario | 30 min | Paso 1 |
| 6 | Crear el proyecto de Supabase de producción y aplicar migraciones (`migrate deploy` con su `DIRECT_URL`) | Usuario + agente con OK | 30 min | Paso 1; D-71 verificada |
| 7 | Backup del proyecto actual (`pg_dump`) | Usuario | 15 min | — |
| 8 | Limpiar y migrar los datos reales a producción (§5) | Agente con OK por bloque | 1 h | Pasos 6 y 7 |
| 9 | Variables de entorno de producción en el hosting (§2.3) | Usuario | 30 min | Pasos 5 y 6 |
| 10 | Rotar la contraseña de super_admin en producción | Usuario | 10 min | Paso 8 |
| 11 | Primer deploy y apuntar el dominio (DNS) | Usuario + agente | 1 h + DNS | Pasos 2, 9 |
| 12 | Configurar la URL de eventos de Wompi en modo producción | Usuario | 10 min | Paso 11 |
| 13 | Verificación en producción (§4.1) | Usuario + agente | 1 h | Paso 12 |
| 14 | Abrir al público (landing, directorio, formulario) | Usuario | — | Paso 13 y D-47 |

### 4.1 Verificación después del deploy (paso 13)

- Login del dueño y del super_admin; sesión que vuelve al dominio, no a otro host (D-100).
- Reserva pública completa en un negocio de prueba **de producción**, y su cita en la agenda.
- Subida de un logo (D-15) y su visualización en `/c/<slug>` y `/negocios`.
- Cabeceras de seguridad presentes (D-92) y Lighthouse de la landing.
- Un pago real **de bajo monto** con una cuenta propia, y su webhook recibido (`Pago` con el
  evento en el `payload`); luego, decidir si se reembolsa.
- Service Worker de la PWA registrado (solo corre en producción) y sin errores en consola.

---

## 5. SQL de limpieza de datos (listo, **NO ejecutado**)

> Ejecutar bloque por bloque, con OK y con el backup del paso 7 hecho. Cada bloque tiene su
> consulta de control. Los `id` y `slug` son los del proyecto actual (2026-10-14).

**Supervisión obligatoria (ninguno de estos bloques se ejecuta en automático):**

1. **Backup específico antes de tocar nada:** además del `pg_dump` completo del paso 7, un
   `pg_dump` solo de las tablas afectadas, para poder restaurarlas sin tocar el resto:
   `pg_dump "<DIRECT_URL>" --data-only --table='"Pago"' --table='"Suscripcion"' --table='"Negocio"' > backup_limpieza_<fecha>.sql`
   (queda fuera del repo por el `.gitignore`).
2. **Correr primero la lectura de §5.1** y revisar el resultado con el usuario.
3. **Verificar a mano que cada fila a borrar es de prueba de Zebulum:** referencias de
   transacciones de sandbox (`12216077-…`) o vacías, y ningún pago con dinero real.
4. **Ejecutar con el usuario presente**, bloque por bloque, y mirar la consulta de control antes
   del `COMMIT`. Si algo no coincide con lo esperado: `ROLLBACK` y parar.

**5.1 Ver qué hay antes de tocar nada (solo lectura):**

```sql
SELECT p.id, p.estado, p.referencia, p."createdAt", s.estado AS suscripcion
FROM "Pago" p LEFT JOIN "Suscripcion" s ON s.id = p."suscripcionId"
WHERE p."negocioId" = 'a9aea7b5-5037-42c5-9957-fadd022a5674' ORDER BY p."createdAt";
```

**5.2 Borrar las pruebas de Wompi en sandbox de Zebulum** (5 pagos, 9 suscripciones; ninguna
movió dinero real). Primero se suelta el vínculo de la suscripción activa:

```sql
BEGIN;
UPDATE "Negocio" SET "suscripcionActivaId" = NULL
  WHERE id = 'a9aea7b5-5037-42c5-9957-fadd022a5674';
DELETE FROM "Pago" WHERE "negocioId" = 'a9aea7b5-5037-42c5-9957-fadd022a5674' AND "suscripcionId" IS NOT NULL;
DELETE FROM "Suscripcion" WHERE "negocioId" = 'a9aea7b5-5037-42c5-9957-fadd022a5674';
-- Control: 0 y 0 antes de COMMIT
SELECT (SELECT count(*) FROM "Pago" WHERE "negocioId" = 'a9aea7b5-5037-42c5-9957-fadd022a5674' AND "suscripcionId" IS NOT NULL) AS pagos,
       (SELECT count(*) FROM "Suscripcion" WHERE "negocioId" = 'a9aea7b5-5037-42c5-9957-fadd022a5674') AS suscripciones;
COMMIT;  -- o ROLLBACK si el control no da 0 y 0
```

**5.3 Vencimiento real de Zebulum — decisión del usuario.** Hoy dice 20/01/2028 por las pruebas.
Reemplazar `<FECHA>` por lo acordado con el negocio (por ejemplo, fin del periodo de cortesía):

```sql
UPDATE "Negocio" SET "fechaVencimiento" = '<FECHA>'::timestamp, "estadoSuscripcion" = 'activa'
  WHERE id = 'a9aea7b5-5037-42c5-9957-fadd022a5674';
```

**5.4 Instagram con `\r\n` (D-84):** el `UPDATE`, su verificación y su rollback están en la fila
de D-84 de `docs/DEUDAS.md`.

**5.5 `createdAt` de Zebulum (D-76) — decisión del usuario.** Si se corrige a la fecha real de
alta (dato que tiene el usuario):

```sql
UPDATE "Negocio" SET "createdAt" = '<FECHA_DE_ALTA>'::timestamp
  WHERE id = 'a9aea7b5-5037-42c5-9957-fadd022a5674';
```

**5.6 Datos de prueba sueltos — decisión del usuario:**

```sql
-- Solicitud de contacto de prueba (hoy hay 1; revisar antes cuál es):
SELECT id, nombre, "nombreNegocio", "createdAt" FROM "SolicitudContacto";
-- Negocio de prueba 12345-1 (0 citas, 0 clientes, 0 pagos): borrar sus usuarios y horarios
-- antes que el negocio (FK Restrict en Usuario). Escribir el DELETE solo si se decide borrarlo.
```

Si se separa producción (§3.3), estos bloques se aplican **antes** de copiar los datos al
proyecto nuevo, o directamente se copian solo los datos que quedan.

---

## 6. Rollback por paso crítico

| Paso | Qué puede salir mal | Rollback |
|---|---|---|
| 6 — Migraciones en producción | `migrate deploy` falla a mitad | Proyecto nuevo y vacío: borrarlo y recrearlo. Revisar D-71 antes de reintentar |
| 8 — Limpieza y migración de datos | Se borra de más | Cada bloque va en una transacción con control antes del `COMMIT`; si ya se confirmó, restaurar el `pg_dump` del paso 7 |
| 9 — Variables de entorno | Llave de Wompi o URL equivocada | Corregir la variable y volver a desplegar. `getWompiConfig()` impide cobrar con llaves de otro ambiente |
| 10 — Rotar la contraseña | Se pierde el acceso al super_admin | Regenerar el hash con `bcrypt` y actualizar la fila del usuario (con OK), desde una consola con acceso a la DB |
| 11 — Primer deploy | La app no arranca o el login no vuelve | Volver al deploy anterior (en Vercel, "promote" del deploy previo; en la primera vez, despublicar el dominio). Revisar `NEXTAUTH_URL` (D-100) |
| 11 — DNS | El dominio no resuelve | Mantener el dominio del hosting mientras propaga; el DNS se puede revertir sin pérdida de datos |
| 12 — Webhook de Wompi | Los eventos no llegan | Los pagos igual se aplican por la página de resultado; revisar el modo (producción) y la URL en el panel de Wompi |
| 13 — Pago real de prueba | Se cobra y no se aplica | El `Pago` queda registrado; aplicar a mano y reembolsar desde el panel de Wompi |

---

## 7. Fuera de este plan

- Monitoreo y alertas (errores del servidor, webhooks fallidos): recomendable después del primer
  mes, cuando haya tráfico real.
- Job de la Fase 7.5 (marcar suscripciones vencidas y cerrar pendientes huérfanas, D-75): no
  bloquea, porque la regla de acceso ya usa la fecha.
- D-93 (permisos por rol): latente hasta que existan usuarios `profesional`.

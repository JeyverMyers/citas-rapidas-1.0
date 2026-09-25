# Refactor Fase 6 — Generalización multi-nicho

> **Sub-fase 6.0** · Solo auditoría + mapa · **Cero cambios de código**
> Fecha: 2026-09-25 · HEAD auditado: `c2e22c4` · Working tree: **CLEAN** · Dev: **detenido** (puerto 3000 libre)
> Comando de auditoría: `git grep` (excluye `node_modules`, `.next`, `.git`, `logs`, `_legacy` — no trackeados/ignorados, `_legacy` por pathspec)

## Contexto y motivación

BarberFlow hoy es un SaaS de citas **mononicho** (barberías). El refactor lo convierte en un SaaS **multi-nicho** (barberías, uñas, spa, tatuajes, otros) renombrando el dominio a conceptos genéricos: `Barberia → Negocio`, `Barbero → Profesional`.

- **Motivación:** expandir el mercado objetivo ~10x. Antes de tener clientes reales, migrar es barato; después, costoso.
- **Alcance:** refactor estructural profundo (DB + Prisma + API + UI), no un cambio de marketing.
- **Estrategia DB:** `RENAME` de tablas (rápido + reversible con backup).

## Decisiones tomadas (no reabrir)

1. `Barberia` → `Negocio`
2. `Barbero` → `Profesional`
3. `barberiaId` → `negocioId`
4. `barberoId` → `profesionalId`
5. Nichos: `barberia`, `unas`, `spa`, `tatuajes`, `otro`
6. URL pública: mantener `/c/[slug]` (la "c" ya es genérica)
7. Estrategia DB: RENAME de tablas con backup previo

## Nombres finales

| Concepto | Viejo | Nuevo |
|---|---|---|
| Modelo Prisma | `Barberia` | `Negocio` |
| Modelo Prisma | `Barbero` | `Profesional` |
| Campo FK | `barberiaId` | `negocioId` |
| Campo FK | `barberoId` | `profesionalId` |
| Campo de sesión | `barberiaSlug` | `negocioSlug` |
| Campo relation | `barberia` (ref) / `barberos` (lista) | `negocio` / `profesionales` |
| Campo relation | `barbero` (ref) / `barberos` (lista en Servicio) | `profesional` / `profesionales` |
| Tabla DB | `Barberia` | `negocio` |
| Tabla DB | `Barbero` | `profesional` |
| Tabla DB (m:n) | `_BarberoToServicio` | `_ProfesionalToServicio` |
| Ruta API | `/api/barberias/*` | `/api/negocios/*` |
| Ruta API | `/api/barberos` | `/api/profesionales` |
| Ruta API | `/api/super-admin/barberias` | `/api/super-admin/negocios` |
| Ruta dashboard | `/barberos` | `/profesionales` |
| Query param | `?barberiaId=` / `?barberoId=` | `?negocioId=` / `?profesionalId=` |
| Enum nuevo | — | `Nicho { barberia, unas, spa, tatuajes, otro }` |
| URL pública | `/c/[slug]` | **sin cambio** |
| Slug Zebulum | `zebulum-barber` | **sin cambio** |

## Inventario técnico

### Tablas DB a renombrar

> ⚠️ Confirmar antes: `SHOW VARIABLES LIKE 'lower_case_table_names'` — las migrations usan mix de `Barberia` (0_init) y `cita`/`usuario` en minúscula (fase2), sugiriendo `lower_case_table_names=1` (Windows). El RENAME debe usar el casing real.

| Tabla física | Nueva tabla | Columnas a renombrar | Índices/FKs con nombre derivado |
|---|---|---|---|
| `Barberia` | `negocio` | — | referenciada por 8 FKs |
| `Barbero` | `profesional` | — | `_BarberoToServicio_*`, `Barbero_usuarioId_*` |
| `_BarberoToServicio` | `_profesionaltoservicio` | `A`, `B` (sin cambio) | `_BarberoToServicio_A_fkey`, `_BarberoToServicio_B_fkey` |
| `Usuario` | (sin cambio) | `barberiaId → negocioId` | `Usuario_barberiaId_fkey`, `Usuario_barberiaId_idx` |
| `Servicio` | (sin cambio) | `barberiaId → negocioId` | `Servicio_barberiaId_fkey`, `Servicio_barberiaId_idx` |
| `Cliente` | (sin cambio) | `barberiaId → negocioId` | `Cliente_barberiaId_fkey`, `Cliente_barberiaId_telefono_key`, `Cliente_barberiaId_idx` |
| `Cita` | (sin cambio) | `barberiaId → negocioId`, `barberoId → profesionalId` | `Cita_barberiaId_fkey`, `Cita_barberoId_fkey`, `Cita_barberoId_fecha_slotKey_key`, `Cita_barberiaId_fecha_barberoId_idx`, `Cita_barberoId_idx` |
| `Hold` | (sin cambio) | `barberoId → profesionalId` | `Hold_barberoId_fkey`, `Hold_barberoId_fecha_startMin_key` |
| `Horario` | (sin cambio) | `barberiaId → negocioId`, `barberoId → profesionalId` | `Horario_barberiaId_fkey`, `Horario_barberoId_fkey`, `Horario_barberiaId_barberoId_diaSemana_key`, `Horario_barberiaId_idx`, `Horario_barberoId_idx` |
| `Bloqueo` | (sin cambio) | `barberoId → profesionalId` | `Bloqueo_barberoId_fkey`, `Bloqueo_barberoId_fecha_idx` |
| `Suscripcion` | (sin cambio) | `barberiaId → negocioId` | `Suscripcion_barberiaId_fkey`, `Suscripcion_barberiaId_idx` |
| `Pago` | (sin cambio) | `barberiaId → negocioId` | `Pago_barberiaId_fkey`, `Pago_barberiaId_idx` |

- FKs que referencian `Barberia`: `Usuario`, `Barbero`, `Servicio`, `Cliente`, `Cita`, `Horario`, `Suscripcion`, `Pago` (8).
- FKs que referencian `Barbero`: `Cita`, `Hold`, `Horario`, `Bloqueo` (4) + `_BarberoToServicio.A`.
- `Barbero_usuarioId_fkey` / `Barbero_usuarioId_key` → al renombrar el modelo, Prisma esperará `Profesional_*`.

### Modelos Prisma a renombrar

- **Modelos:** `Barberia` (línea 43) → `Negocio`; `Barbero` (línea 83) → `Profesional`.
- **Relations a actualizar** (17 líneas en `schema.prisma`):
  - `Barberia.barberos[]` (57) → `Negocio.profesionales[]`
  - `Usuario.barberia` (76) + back-ref `barbero` (77)
  - `Barbero.barberia` (91)
  - `Servicio.barberia` (109) + `barberos[]` (110)
  - `Cliente.barberia` (124)
  - `Cita.barberia` (147) + `Cita.barbero` (149)
  - `Hold.barbero` (170)
  - `Horario.barberia` (188) + `Horario.barbero` (189)
  - `Bloqueo.barbero` (204)
  - `Suscripcion.barberia` (217)
  - `Pago.barberia` (233)
- **Índices/constraints con FKs:** 16 declaraciones `@@index`/`@@unique` con `barberiaId`/`barberoId` (líneas 80, 99, 113, 127-128, 155-156, 158, 173, 191-193, 206, 221, 238) — los nombres autogenerados por Prisma cambian al renombrar campos → alinear en migración final (ver 6.5).
- **Comentario deuda (línea 70):** `@unique // deuda (4): migrar a @@unique([barberiaId, email])` → actualizar texto.

### Archivos a renombrar (rename físico + contenido)

| Archivo actual | Archivo nuevo |
|---|---|
| `app/api/barberias/[slug]/route.ts` | `app/api/negocios/[slug]/route.ts` |
| `app/api/barberias/config/route.ts` | `app/api/negocios/config/route.ts` |
| `app/api/barberos/route.ts` | `app/api/profesionales/route.ts` |
| `app/api/super-admin/barberias/route.ts` | `app/api/super-admin/negocios/route.ts` |
| `app/(dashboard)/barberos/page.tsx` | `app/(dashboard)/profesionales/page.tsx` |
| `components/dashboard/barberos-crud.tsx` | `components/dashboard/profesionales-crud.tsx` |

### Carpetas a mover

- `app/api/barberias/` → `app/api/negocios/` (2 rutas)
- `app/api/barberos/` → `app/api/profesionales/`
- `app/api/super-admin/barberias/` → `app/api/super-admin/negocios/`
- `app/(dashboard)/barberos/` → `app/(dashboard)/profesionales/`

> Paths físicos NO a tocar (historial): `prisma/migrations/20260922235259_fase3_1_horario_default_barberia/` (carpeta de migración aplicada).

### Archivos a modificar (solo contenido — 36)

> 42 archivos de código vivo contienen los términos; 6 van en la lista de rename de arriba → 36 modificaciones de contenido:

- **API (9):** `app/api/citas/route.ts`, `app/api/citas/[id]/route.ts`, `app/api/clientes/route.ts`, `app/api/disponibilidad/route.ts`, `app/api/horarios/route.ts`, `app/api/servicios/route.ts`, `app/api/upload/route.ts` (+ las 4 rutas renombradas)
- **Dashboard pages (8):** `agenda`, `clientes`, `configuracion`, `dashboard`, `finanzas`, `servicios` pages + `layout.tsx` + `app/(dashboard)/barberos/page.tsx`* (renombrado)
- **Public (3):** `app/(public)/c/[slug]/page.tsx`, `app/(public)/c/[slug]/reservar/page.tsx`, `app/not-found.tsx`
- **Super-admin (2):** `app/(superadmin)/super-admin/page.tsx`, `components/super-admin/panel.tsx`
- **Components (7):** `booking/booking-wizard.tsx`, `dashboard/config-form.tsx`, `dashboard/kpi-grid.tsx`, `dashboard/servicios-crud.tsx`, `dashboard/sidebar.tsx` (label `href: "/barberos", label: "Barberos"`), `image-uploader.tsx`, `user-menu.tsx` (+ `barberos-crud.tsx`* renombrado)
- **Lib (7):** `lib/auth.ts`, `lib/availability.ts`, `lib/dashboard.ts`, `lib/holds.ts`, `lib/tenant.ts`, `lib/validations.ts`, `middleware.ts`
- **Datos/tipos (3):** `prisma/schema.prisma`, `prisma/seed.ts` (22 ocurrencias), `types/next-auth.d.ts` (`barberiaId`, `barberiaSlug` en 3 interfaces)

**`middleware.ts` (crítico):** `DASHBOARD_PREFIXES` incluye `"/barberos"`; valida `/api/barberias`; lee `searchParams.get("barberiaId")` → error `400 "barberiaId es obligatorio"`.

**Historial NO a modificar:** `CHANGELOG.md` (44 ocurrencias) + `prisma/migrations/*/migration.sql` (3 archivos, 120 ocurrencias) — agregan historia, no se reescriben.

### Ocurrencias de grep (números exactos)

| Término | Total (excl. `_legacy`) | Código vivo | Historial (CHANGELOG + migrations) | Archivos únicos |
|---|---|---|---|---|
| `barberia` (case-insensitive) | **447** | 363 | 84 | 46 (42 código) |
| `barbero` (case-insensitive) | **333** | 253 | 80 | 46 union (31 sueltos) |
| `barberiaId` (literal) | **241** | — | incluido | 33 |
| `barberoId` (literal) | **143** | — | incluido | 18 |
| `Barberia`/`Barbero` en `schema.prisma` | 17 líneas (`Barberia`=9, `Barbero`=8, `barberiaId`=27, `barberoId`=17) | | | 1 |

**Sub-carpetas afectadas (unión de 46 archivos, top):** `lib/` (6), `components/dashboard/` (5), `app/(dashboard)/` + subpáginas (8), `app/api/` + subrutas (12), `components/` raíz (2), `prisma/` (schema + seed + 3 migrations), raíz (`CHANGELOG.md`, `middleware.ts`), `types/` (1), `app/(public)/c/[slug]/` (2), `app/(superadmin)/` (1).

## Reglas de naming (qué cambia, qué NO)

### SÍ cambia

- **Modelos Prisma:** `Barberia → Negocio`, `Barbero → Profesional` (+ `prisma.negocio`, `prisma.profesionales`, `prisma.profesional` en todo el código).
- **Campos/FKs:** `barberiaId → negocioId`, `barberoId → profesionalId`, `barberiaSlug → negocioSlug`, relation fields `barberia → negocio`, `barbero → profesionales`/`profesional`.
- **Tablas y constraints DB:** tablas, columnas, nombres de índice/FK autogenerados.
- **Archivos y carpetas:** las 6 rutas/CRUD de la sección "Archivos a renombrar" + 4 carpetas.
- **Rutas API:** `/api/barberias/*`, `/api/barberos`, `/api/super-admin/barberias` → versiones `negocios`/`profesionales`.
- **Rutas dashboard:** `/barberos` → `/profesionales` (sidebar, middleware `DASHBOARD_PREFIXES`, links).
- **Query params:** `?barberiaId=` / `?barberoId=` (middleware, `/api/disponibilidad`, landing, etc.).
- **Variables/identificadores** en TS/TSX, schemas Zod (`lib/validations.ts`), sesión next-auth (`lib/auth.ts`, `types/next-auth.d.ts`).
- **Strings visibles al usuario:** "Barberos" (sidebar), títulos/páginas, labels de forms, mensajes de error (`"barberiaId es obligatorio..."`), copy de landing.
- **Seed** (`prisma/seed.ts`): nombres demo "Barbería X" → "Negocio X".

### NO cambia

- **Slug público del tenant:** `zebulum-barber` (histórico; valor de columna `slug`, no el nombre del modelo).
- **URL pública `/c/[slug]`** y sus páginas (la "c" ya es genérica).
- **Enums existentes:** `EstadoCita`, `MetodoPago`, `Rol`, `Plan`, `EstadoSuscripcion` (valores intactos; solo se AGREGA el nuevo enum `Nicho`).
- **Modelos ya genéricos:** `Cliente`, `Servicio`, `Cita`, `Hold`, `Horario`, `Bloqueo`, `Suscripcion`, `Pago`, `Usuario`.
- **Historia Git:** no se reescriben commits ni mensajes viejos (`--amend`/rebase prohibido sobre Fases 1-5).
- **`prisma/migrations/` aplicadas** (incl. carpeta `..._horario_default_barberia`) y `CHANGELOG.md` histórico: se agregan entradas nuevas, no se edita el pasado.
- **Sesiones activas:** no se migran — se fuerza re-login post-refactor (el JWT viejo tiene `barberiaId`/`barberiaSlug` y quedaría huérfano).
- **Marca comercial "BarberFlow"** y nombre del repo.
- **`_legacy/`** y `docs/` de fases anteriores.

## Zonas grises (decisiones a tomar sobre la marcha)

### TOP-3 más importantes

1. **Caches del Service Worker en clientes reales** — `CACHE_NAME = "barberflow-v1"` cachea HTML de navegación. Tras el refactor, ese HTML viejo referencia `/barberos` y chunks/rutas que ya no existen → clientes con SW instalado pueden ver 404s hasta el activate. **Decisión requerida:** bumpear a `barberflow-v2` en 6.6 (recomendado, es un rename de constante + cleanup automático en `activate`) y verificar `updatefound` en el navegador.
2. **Datos existentes en DB (tenant `zebulum-barber` con citas/holds/pagos)** — el RENAME preserva filas, pero los **strings libres** ("Barbería Zebulum", notas, servicios con "corte" vs "servicio") quedan en nicho viejo. **Decisión requerida:** ¿migrar textos con `UPDATE` puntual, ¿limpiar y re-seedear, o dejar como deuda documentada? Riesgo: confusión de UX si el dashboard dice "Negocio" pero el dato dice "Barbería".
3. **Sesiones de usuarios activos** — el JWT de next-auth lleva `barberiaId`/`barberiaSlug`. Post-refactor, `types/next-auth.d.ts` espera `negocioId`. Sesiones viejas rompen en runtime (o quedan silenciosamente vacías). **Decisión requerida:** método de invalidación (cookie `next-auth.session-token` borrada + redirect a login en un catch-all, o simplemente documentar "re-login manual" dado que hoy solo hay usuarios internos).

### Otras zonas grises

- **Comentarios y docs en código:** comentarios del tipo `// deuda (4): migrar a @@unique([barberiaId, email])` — actualizar los que queden en código vivo (recomendado) vs dejar. `CHANGELOG.md` histórico NO se toca; sí entrada nueva al final.
- **Datos de prueba:** `prisma/seed.ts` (22 ocurrencias) — re-seedear o migrar.
- **Componentes con nombres legacy:** `components/booking/booking-wizard.tsx` (nombre genérico "booking", no contiene "barbero" en el path — candidato a quedarse), `components/image-uploader.tsx` (contiene "barbero" solo en strings/internals).
- **Carpeta `prisma/migrations/20260922235259_fase3_1_horario_default_barberia/`** — nombre viejo en historial; NO renombrar (rompería el checksum de migraciones aplicadas).
- **Enum `Nicho` — ¿case de valores?** (`barberia` minúscula vs `BARBERIA`) y ¿dónde vive el campo? (`Negocio.nicho` obligatorio con default `barberia` para no romper filas existentes).
- **Landing `app/(public)/c/[slug]`:** mostrar "barbería" en copy genérico si el nicho es `unas`/`spa` — ¿copy dinámico por nicho o genérico desde el inicio?

## Sub-fases 6.1 – 6.7

> Estrategia de transición: en 6.2 se renombran tablas/columnas en DB **sin romper el código** usando `@@map`/`@map` transicionales en Prisma (el modelo sigue llamándose `Barberia`/`Barbero` y los campos `barberiaId`, pero apuntan a `negocio`/`negocioId`). Esto permite avanzar por sub-fases con `tsc` en 0 errores y commits atómicos. Los maps transicionales se retiran en 6.4/6.5 cuando el código converge.

### 6.1 — Pre-flight (backups y línea base)
- **Scope:** backup SQL completo (`mysqldump`), backup `prisma/schema.prisma`, rama nueva `feat/fase6-multinicho`, confirmar dev detenido y HEAD `c2e22c4`. Sin cambios de código.
- **Archivos:** `backups/pre-fase6.sql` (o fuera del repo), `prisma/schema.pre-fase6.bak.prisma` (o fuera del repo).
- **Riesgo:** BAJO.
- **Verificación:** backups existen y pesan > 0; `git status` limpio en rama nueva; `npx prisma validate` sobre el schema actual OK.
- **Rollback:** eliminar rama.

### 6.2 — DB RENAME + maps transicionales
- **Scope:** SQL crudo: `RENAME TABLE Barberia→negocio, Barbero→profesional, _BarberoToServicio→_profesionaltoservicio`; `ALTER TABLE ... CHANGE barberiaId→negocioId` (Usuario, Servicio, Cliente, Cita, Horario, Suscripcion, Pago, y `profesional`); `CHANGE barberoId→profesionalId` (Cita, Hold, Horario, Bloqueo). Renombrar índices/FKs con `DROP + ADD` de constraint/index con nombre nuevo. En `schema.prisma`: `@@map` en modelos + `@map` en campos FK (**sin** renombrar identificadores TS aún).
- **Archivos:** SQL de migración nuevo (ej. `prisma/migrations/2026xxxx_fase6_rename/migration.sql`), `prisma/schema.prisma`.
- **Riesgo:** **ALTO** (estructura de datos; requiere backup confirmado por el usuario).
- **Verificación:** `npx prisma validate`; `npx tsc --noEmit` = 0; `npm run dev` smoke: login → dashboard → CRUD barberías + crear cita → landing `/c/zebulum-barber` → flujo `reservar` completo; `SELECT COUNT(*)` por tabla antes/después idénticos.
- **Rollback:** `git revert` del commit + **RESTORE del backup SQL** (ver Plan de rollback global).

### 6.3 — Rutas y carpetas (API + dashboard)
- **Scope:** mover 4 carpetas / 6 archivos; actualizar imports, `fetch()` de clientes, links, `middleware.ts` (`DASHBOARD_PREFIXES`, chequeo `/api/barberias`), sidebar `href: "/barberos"`, panel super-admin. El **nombre del query param sigue `barberiaId`** (va en 6.4).
- **Archivos:** 6 renombrados + `middleware.ts`, `components/dashboard/sidebar.tsx`, `components/user-menu.tsx`, `components/super-admin/panel.tsx`, páginas que linkean a `/barberos`, `app/(dashboard)/layout.tsx`.
- **Riesgo:** MEDIO (rutas API cambian → cualquier URL hardcodeada olvidada = 404).
- **Verificación:** `npx tsc --noEmit` = 0; `npm run build` OK; `git grep -i "api/barberias\|api/barberos"` = 0 en código vivo; manual: abrir `/profesionales`, CRUD desde super-admin funciona.
- **Rollback:** `git revert` del commit de 6.3 (no toca DB).

### 6.4 — Identificadores de campos (FKs, params, sesión)
- **Scope:** `barberiaId→negocioId` (33 archivos), `barberoId→profesionalId` (18), `barberiaSlug→negocioSlug`, query params en middleware/API/landing, schemas Zod (`lib/validations.ts`), sesión (`lib/auth.ts`, `types/next-auth.d.ts`), `lib/tenant.ts`, `seed.ts`. En `schema.prisma`: renombrar campos + **retirar `@map` transicionales** (DB ya tiene los nombres nuevos).
- **Archivos:** ~35 (los de "Archivos a modificar" que contienen los identificadores) + `schema.prisma`.
- **Riesgo:** **ALTO** (cambio mecánico pero transversal; cualquier miss = error 400 `"barberiaId es obligatorio"`).
- **Verificación:** `npx tsc --noEmit` = 0; `git grep -i "barberiaId\|barberoId"` = 0 en código vivo (excl. historial); manual: login, crear cita como admin, agendar desde landing con `?negocioId=`, hold expira bien.
- **Rollback:** `git revert` de 6.4 **sin** revertir 6.2 (DB conserva nombres nuevos; el revert restaura `@map`). Si se revierte 6.2 → obligatorio restore SQL.

### 6.5 — Modelos Prisma y tipos TS (+ enum Nicho)
- **Scope:** `model Barberia→Negocio`, `model Barbero→Profesional`; relation fields `barberia→negocio`, `barberos→profesionales`, `barbero→profesional`; retirar `@@map` transicionales (o fijarlos como definitivos según casing de la DB); renombrar tipos TS (`Barberia`, `Barbero` en ~35 archivos); `prisma.barberia.*→prisma.negocio.*`, `prisma.barbero.*→prisma.profesional.*`. **Nuevo:** `enum Nicho` + campo `Nicho nicho @default(barberia)` en `Negocio` + migración `ALTER TABLE negocio ADD COLUMN nicho` con default. Alinear nombres de constraints de DB si `prisma migrate dev` detecta drift.
- **Archivos:** `schema.prisma` + ~35 TS/TSX (types, lib, api, components, pages, seed, next-auth.d.ts) + migración nicho.
- **Riesgo:** **ALTO** (renombrar modelos rompe todos los `prisma.<modelo>` y anotaciones de tipo a la vez — hacer en un solo commit atómico).
- **Verificación:** `npx prisma validate`; `npx prisma generate`; `npx tsc --noEmit` = 0; `git grep -w "Barberia\|Barbero"` = 0 en código vivo; `npm run build` OK; manual: CRUD completo + super-admin + finanzas + agendar cita con nicho `unas` (si aplica UI).
- **Rollback:** `git revert` (schema + código juntos); si hubo `migrate dev`, incluir su SQL en el revert.

### 6.6 — Strings visibles, seed, SW y zonas grises
- **Scope:** labels UI ("Barberos"→"Profesionales", títulos `metadata`, copy landing), mensajes de error/validación, `prisma/seed.ts` (nombres demo + decisión de reseed), bumpear `CACHE_NAME` a `barberflow-v2` en `public/sw.js`, resolver TOP-3 zonas grises, copy por nicho.
- **Archivos:** `sidebar.tsx`, `config-form.tsx`, páginas dashboard/public, `seed.ts`, `public/sw.js`, `CHANGELOG.md` (entrada nueva).
- **Riesgo:** BAJO.
- **Verificación:** `npx tsc --noEmit` = 0; `git grep -i "barbero\|barberia"` = 0 en strings de UI (código vivo); manual: UI sin textos "barbería"; DevTools → SW `barberflow-v2-static` activo + cache v1 purgado en `activate`.
- **Rollback:** `git revert`.

### 6.7 — Verificación global + cierre
- **Scope:** suite de verificación completa (Checklist general), Lighthouse, prueba multi-dispositivo, forzar re-login, tag `v6.0.0`, entrada CHANGELOG consolidada. Cero cambios salvo fixes puntuales.
- **Riesgo:** BAJO.
- **Verificación:** ver Checklist general abajo.
- **Rollback:** ver Plan de rollback global.

## Plan de rollback global

Si el refactor falla a mitad (por sub-fase o después de varias):

### 1. Código (git)
```bash
# Opción A — revert selectivo (mantiene historia, preferida tras varios commits):
git revert <sha-6.6> <sha-6.5> <sha-6.4> <sha-6.3>   # orden inverso 6.7→6.2

# Opción B — vuelta total a la línea base (solo si TODO se descarta):
git checkout main && git branch -D feat/fase6-multinicho   # o:
git reset --hard c2e22c4    # en la rama feat, descarta sin confirmación
```
- ⚠️ **Nunca** hacer revert de 6.2 (DB) sin restaurar el backup SQL — el código viejo (`barberiaId`) fallaría contra columnas renombradas.

### 2. Base de datos (restore del backup)
```bash
# Restaurar el dump completo tomado en 6.1 (nombre variable según configuración):
mysql -u root -p barberflow < backups/pre-fase6.sql

# Luego restaurar el schema Prisma de línea base:
git checkout c2e22c4 -- prisma/schema.prisma
npx prisma generate
```

### 3. Clientes con Service Worker
- Si se desplegó el SW nuevo: bumpear `CACHE_NAME` a `barberflow-v3-revert` (o manualmente DevTools → Unregister + Clear storage) para purgar HTML cacheado con rutas viejas.

### 4. Cómo comunicar a usuarios (si aplica)
1. Aviso previo: "Ventana de mantenimiento el [fecha] por refactoring interno — ~X min".
2. Si se revierte: "Restauramos la versión anterior; cierra sesión y vuelve a entrar si ves datos raros."
3. Post-refactor: **forzar re-login** (el JWT viejo lleva `barberiaId`): aviso "Por favor, cerrá sesión y volvé a entrar una vez".
4. Dado que hoy el único tenant es `zebulum-barber` (uso interno), el impacto es acotado — aun así documentar el incidente en `CHANGELOG.md`.

## Checklist general (para 6.7 y cierre)

- [ ] `git status` limpio; rama `feat/fase6-multinicho` mergeada.
- [ ] `npx prisma validate` → OK.
- [ ] `npx prisma generate` → sin errores.
- [ ] `npx tsc --noEmit` → **0 errores**.
- [ ] `npm run build` → **EXIT_OK, 0 warnings**.
- [ ] Greps de cierre (excl. historial `CHANGELOG.md` + `prisma/migrations/` + `_legacy`):
  - [ ] `git grep -i "barberia" -- . ':(exclude)CHANGELOG.md' ':(exclude)prisma/migrations' ':(exclude)_legacy'` → **solo permitidos:** valor del enum `Nicho.barberia` y el slug histórico `zebulum-barber`.
  - [ ] `git grep -i "barbero"` → **0** en código vivo.
  - [ ] `git grep "barberiaId\|barberoId"` → **0**.
  - [ ] `git grep -w "Barberia\|Barbero"` → **0** en modelos/tipos.
- [ ] Smoke manual completo: login → dashboard → CRUD negocio → CRUD profesionales → servicios → agenda → crear cita admin → finanzas → super-admin → landing `/c/zebulum-barber` → flujo público `reservar` completo (con hold + pago simulado).
- [ ] `SELECT COUNT(*)` de tablas = pre-refactor (cero pérdida de datos).
- [ ] DevTools: SW `barberflow-v2` activo, cache v1 purgada, Manifest OK, sin 404 de favicon.
- [ ] Re-login post-refactor verificado (sesión vieja no rompe).
- [ ] Lighthouse PWA ≥ score previo.
- [ ] `CHANGELOG.md`: entrada "Fase 6 — generalización multi-nicho" + deudas nuevas (si las hay).
- [ ] Tag `v6.0.0` (o el que corresponda).

---
*Documento generado por auditoría 6.0 — solo lectura. Commit previsto (tras OK del usuario): `docs: mapa de refactor Fase 6 (multi-nicho)`.*





# DEUDAS.md — Registro único de deudas técnicas · Citas Rápidas

> **Última actualización:** 2026-10-13
> **Fuente única** de deudas. `CONSTITUTION.md` (§8) y `CHANGELOG.md` solo
> citan IDs; el detalle vive aquí.

---

## 1. Cómo se usa

- **Cada deuda tiene un ID inmutable `D-nn`.** Nunca se reutiliza, nunca se
  renumera y nunca se borra. Los IDs nuevos se agregan al final.
- **Numeración histórica:** los antiguos `#1`–`#31` equivalen a `D-01`–`D-31`
  (mismo número). Ver la correspondencia completa en la sección 5.
- **Al abrir una deuda:** agregar una fila nueva (siguiente ID libre) y, si
  es Crítica/Alta/Media, una entrada en la sección 4.
- **Al cerrarla:** cambiar su estado a `✅ Resuelta` y citar la fase o el
  commit en la última columna. No borrar la fila.
- **Un agente** debe leer, al iniciar sesión, solo las deudas **Críticas y
  Altas abiertas** (resumen en la sección 2).
- **Contraseñas y secretos:** nunca se escriben en este archivo ni en
  ningún otro documento del repositorio.

### Severidad

| Nivel | Significado |
|---|---|
| 🔴 Crítica | Riesgo de seguridad real o de fuga de datos; resolver antes de seguir con pagos o producción |
| 🟠 Alta | Bloquea el deploy, los pilotos o una fase próxima, o muestra información incorrecta a clientes |
| 🟡 Media | Debe resolverse, pero no bloquea el siguiente hito |
| 🟢 Baja | Pulido, DX o mejora futura |

### Estados

| Estado | Significado |
|---|---|
| Abierta | Pendiente |
| ✅ Resuelta | Cerrada (con fase o commit) |
| ⚪ Obsoleta | Dejó de aplicar |
| ⚪ Absorbida | Pasó a formar parte de otro ID |
| 📝 Nota | No es una deuda; es una nota de proceso vigente |

---

## 2. Resumen (al 2026-10-13)

| Severidad | Abiertas | IDs |
|---|---|---|
| 🔴 Crítica | 0 | — |
| 🟠 Alta | 2 | **D-59** (parcial), **D-128** |
| 🟡 Media | 20 | **D-140**, **D-135**, **D-136**, **D-130**, **D-123**, **D-126**, **D-127**, D-03, D-08, D-46, D-50, **D-57**, **D-58**, **D-60**, **D-63**, **D-75**, **D-76**, **D-87**, **D-88**, **D-110** |
| 🟢 Baja | 40 | 40 deudas (ver tabla; nuevas: **D-137**, **D-138**, **D-139**, **D-131**, **D-134**, **D-124**, **D-125**, D-74, D-79, D-81, D-84, D-93, D-95, D-96, D-98, D-99, D-102, D-103, D-105, D-111, D-112, D-113, D-115, D-116) |

**Total:** 140 registros · 62 abiertas · 68 resueltas ·
10 obsoletas, absorbidas o notas.

\* **D-39 quedó resuelta en la UI** (bloque del login eliminado, 2026-10-08), 
pero la credencial **sigue expuesta** en el historial de git. **D-53 también 
quedó resuelta** ese mismo día (README). El remedio real de ambas es **D-41**.

**Camino crítico hacia producción:** ~~D-40/D-41~~ ✅ → ~~D-52 (Supabase)~~ ✅ 
→ D-24/D-34/D-35/D-48 (absorben) → D-42/D-44/D-45 (Fase 4) → 
Wompi (Fase 7.2–7.6) → Deploy.

---

## 3. Tabla de deudas

| ID | Deuda | Severidad | Estado | Fase/Commit |
|---|---|---|---|---|
| D-01 | Slots solapados por `STEP_MIN=15` (9:00 y 9:15). El `@@unique` no cubre 540 vs 555; el guard real es `POST /api/citas` con `getBusyIntervals`. Queda la carrera entre GET slots y POST. **RESUELTA (2026-10-13):** el `POST` toma un candado por profesional y día (`pg_advisory_xact_lock`) dentro de una transacción y relee los choques antes de crear | 🟠 Alta | ✅ Resuelta | Fase 4.7 · 2026-10-13 |
| D-02 | `extractErrorMessage` es local al wizard (`booking-wizard.tsx`); moverla a `lib/utils.ts`. **RESUELTA (2026-10-14, `28e5486`):** está en `lib/utils.ts` y la usan también `profesionales-crud.tsx` y el panel del super-admin | 🟢 Baja | ✅ Resuelta | 2026-10-14 |
| D-03 | Bug B: 6 endpoints devuelven `parsed.error.flatten()` como objeto y `panel.tsx` / `profesionales-crud.tsx` lo renderizan como React child | 🟡 Media | Abierta | Fase 1 / Fase 3 |
| D-04 | Nota de Fase 1 sobre horario fijo 9–19 en el refine de Zod | — | ⚪ Obsoleta | Eliminada en 3.4c; dinámica en 3.4d |
| D-05 | `Horario` sin `createdAt`: el `orderBy id` de `getHorarioEfectivo()` es un desempate no cronológico | 🟢 Baja | Abierta | Fase 3 |
| D-06 | `computeFreeSlots` no recibe `negocioId` → 1 query extra por llamada | 🟢 Baja | Abierta | Fase 3 |
| D-07 | Slug `Zebulum-Barber` con mayúsculas; no cumple `^[a-z0-9-]+$`. Revisar enlaces externos/QR antes de normalizar | 🟢 Baja | Abierta | Fase 3 |
| D-08 | Seed desalineado con la DB real (crea "El Vikingo" y el correo del super admin `[REDACTED]`; la real es Zebulum y el correo del owner `[REDACTED]`). No se ha ejecutado. **Además:** el seed crea usuarios con contraseñas fijas; **no debe ejecutarse en producción** | 🟡 Media | Abierta | Fase 3 / 6.5 / 6.7.1 |
| D-09 | Futuro: reemplazar `deleteMany+createMany` de `api/horarios` por índice funcional + upsert (resuelto por D-52 al pasar a PostgreSQL) | 🟢 Baja | Abierta | Fase 3 (backlog) → absorbible por D-52 |
| D-10 | Warning "Dynamic server usage" en `/api/clientes`: falta `export const dynamic = 'force-dynamic'` | 🟢 Baja | Abierta | Fase 3 |
| D-11 | Caché obsoleta en `/configuracion` pese a Ctrl+Shift+R (incógnito OK). Re-verificar tras el fix del SW (D-19). **Sumar (2026-10-13):** verificar si la landing `/c/[slug]` queda cacheada como estática en producción (no exporta `dynamic` ni `revalidate`); si es así, mostraría horario y servicios viejos | 🟢 Baja | Abierta | Fase 3 |
| D-12 | Landing `/c/[slug]` muestra horarios hardcoded 09:00–19:00; debe usar `getHorarioEfectivo()`. **RESUELTA (2026-10-13):** la landing usa `getResumenHorarioNegocio()` (`lib/availability.ts`), que lee el horario default del negocio y lo agrupa por tramos de días (p. ej. "Lun – Sáb · 12:00 – 22:00"); los días cerrados se omiten | 🟠 Alta | ✅ Resuelta | 2026-10-13 |
| D-13 | Minutos no múltiplos de 30 (ej. 22:15) insertados por SQL dejan el `SelectValue` vacío | 🟢 Baja | Abierta | Fase 3 |
| D-14 | Rango del Select de horarios limitado a múltiplos de 30 min (48 opciones). Relacionada con D-13 | 🟢 Baja | Abierta | Fase 3 |
| D-15 | Upload local (`public/uploads/`) no persiste en serverless/contenedores. Migrar a storage externo (Cloudinary, R2 o S3) **Resuelta en código (2026-10-15):** `lib/storage.ts` sube a Supabase Storage (bucket público `media`, ruta `<negocioId>/<tipo>-<uuid>.<ext>`) por la API REST con `fetch` y la llave de servicio, sin dependencias. Sin `SUPABASE_URL`/`SUPABASE_SERVICE_ROLE_KEY`: en desarrollo guarda en `public/uploads/`; en producción responde 502 en lugar de escribir en el disco efímero de Railway. `next.config.mjs` permite el host exacto de `SUPABASE_URL` (solo `/storage/v1/object/public/media/**`). Pruebas: `test-storage.mts` 13/13, subida real en desarrollo 200 y `test-tenant-isolation` 51/51. **Falta configurar (usuario):** crear el bucket público `media` y cargar las 2 variables en Railway antes del build (checklist de `docs/DEPLOY-RAILWAY.md`) | 🟠 Alta | ✅ Resuelta | Fase 3 → antes de Fase 8 |
| D-16 | Archivos de logo/foto reemplazados no se borran (acumulación) | 🟢 Baja | Abierta | Fase 3 |
| D-17 | Service Worker con versión manual (`CACHE_NAME`); bump manual al cambiar assets críticos | 🟢 Baja | Abierta | Fase 5 |
| D-18 | Offline fallback solo sirve `/` cacheada; falta página `/offline` | 🟢 Baja | Abierta | Fase 5 |
| D-19 | Service Worker rompe `.next` en dev tras cada build | — | ✅ Resuelta | 6.8.3 (SW solo en producción) |
| D-20 | Marca "BarberFlow" / "para barberías" en home y metadata raíz | — | ✅ Resuelta | 6.6.1 |
| D-21 | Copy inconsistente en el resumen del wizard: "Profesional" vs "Cualquiera disponible" (`booking-wizard.tsx:429`). **RESUELTA (2026-10-14, `93155d4`):** el resumen dice "Cualquier <profesional del nicho> disponible", igual que el paso de elegir profesional (en barbería, "Cualquier barbero disponible"). A 393 px ocupa 2 líneas, sin desborde | 🟢 Baja | ✅ Resuelta | 2026-10-14 |
| D-22 | Enum `Rol` con claves `admin_barberia` / `barbero` desalineado con el schema | — | ✅ Resuelta | 6.5 |
| D-23 | Fila duplicada de `20260922235259_fase3_1_horario_default_barberia` en `_prisma_migrations` (una con `finished_at` NULL). Obsoleta si D-52 se ejecuta (nueva DB limpia) | — | ⚪ Absorbida | Fase 7.0 → D-52 (DB nueva) |
| D-24 | `migrate dev` falla con P3006: el historial no se puede reproducir desde cero (`20260925_fase6_1_rename`, errno 150 en `_profesionaltoservicio`). **Reclasificada: bloquea el deploy.** Solución definitiva en D-52 (nuevo baseline PostgreSQL) | — | ⚪ Absorbida | Fase 7.0 → D-52 (baseline `0_init_postgres`) |
| D-25 | DDL no transaccional en MariaDB: `migrate deploy` puede dejar `finished_at = NULL`; ninguna migración es re-ejecutable (sin `IF NOT EXISTS`). Obsoleta si D-52 se ejecuta | — | ⚪ Absorbida | Fase 7.0 → D-52 (PostgreSQL tiene DDL transaccional) |
| D-26 | CTA "Ver demo" en `app/page.tsx:17` hardcodea `/c/Zebulum-Barber`. **Se cierra con D-56** (la nueva landing elimina ese CTA) | 🟢 Baja | ✅ Resuelta | `df89b9c` · 2026-10-13 (la landing nueva no tiene ese enlace) |
| D-27 | Nota de proceso: al grepear la marca, las keys de `TipoNegocio` y `NICHO_LABELS` contienen "barberia" a propósito; el scope de búsqueda debe cubrir todo `app/` y `components/` | — | 📝 Nota | 6.7.1 (vigente) |
| D-28 | Sidebar con `w-64` hardcodeado causaba desborde horizontal en mobile | — | ✅ Resuelta | 6.8.1 |
| D-29 | `app/api/citas/[id]`: la hipótesis original (fuga por orden de autenticación) se descartó; el problema real era un filtro de tenant *fail-open*. Seguimiento: D-49 | — | ✅ Resuelta | 6.8.4 · `edc72ee` (reclasificada) |
| D-30 | Nav mobile apilado (~500 px) en el dashboard | — | ✅ Resuelta | 6.8.2 (drawer) |
| D-31 | Accesibilidad del `Sidebar`: faltan `aria-label`, `aria-current` y gestión de foco en el drawer. **RESUELTA (2026-10-14, `a27a03d`):** `<nav aria-label>`, `aria-current="page"` (también en subrutas), íconos `aria-hidden`; el drawer es un `dialog` modal, el foco entra al abrir y vuelve al botón Menú al cerrar. Los links no llevan `aria-label` porque su texto visible ya los nombra. Sin probar en navegador (requiere sesión) | 🟢 Baja | ✅ Resuelta | 2026-10-14 |
| D-32 | `Horario`: un solo turno por día y profesional (`@@unique`); la pausa de almuerzo requiere refactor | 🟢 Baja | Abierta | Fase 2 |
| D-33 | `Usuario.email` es `@unique` global; no se puede reutilizar entre negocios | 🟢 Baja | Abierta | Fase 2 |
| D-34 | Case sensitivity: tablas antiguas en minúsculas y nuevas en PascalCase; funciona en Windows, puede romper en Linux. **Obsoleta si D-52 se ejecuta** (PostgreSQL no distingue) | — | ⚪ Absorbida | Fase 7.0 → D-52 |
| D-35 | Bloque idempotente de `slotKey` usa `ADD COLUMN IF NOT EXISTS` (válido en MariaDB 10.4, no en MySQL 8). Obsoleta con D-52 | — | ⚪ Absorbida | Fase 7.0 → D-52 |
| D-36 | Migración no reproducible en DB fresca (resuelta con el baseline `0_init`; reabierta como D-24) | — | ✅ Resuelta | 2026-09-22 (Fase 2) |
| D-37 | Test IDOR del Fix 1 (DELETE servicios) con un 2º tenant | — | ⚪ Absorbida | Fase 1 → D-42 |
| D-38 | `panel.tsx` sin newline final (cosmético). **RESUELTA (2026-10-14, `3de5165`)** | 🟢 Baja | ✅ Resuelta | 2026-10-14 |
| D-39 | Credenciales demo visibles en el login público (`app/login/page.tsx:105-110`). **RESUELTA en la UI (2026-10-08):** bloque 105-110 eliminado + `useState` iniciales limpiados (líneas 13-14: el formulario nacía prellenado con el correo del admin demo `[REDACTED]` y la password). **D-41 (rotar passwords en la DB) sigue abierta como remedio real:** la credencial sigue viva en el historial de git y persiste en `README.md:26-30` (→ D-53) | 🔴 Crítica | ✅ Resuelta | `1847864` · 2026-10-08 |
| D-40 | **RESUELTA (2026-10-08).** Eliminado el `useState` con la password conocida y el input manual del panel super-admin; el backend ahora genera password aleatoria de 16 caracteres con `generarPassword()` y la devuelve una sola vez para mostrarla en modal. Negocios ya creados mantienen password vieja (cubierto por D-41) | 🔴 Crítica | ✅ Resuelta | `ad5a334` · 2026-10-08 |
| D-41 | **RESUELTA (2026-10-08).** Rotadas las passwords de las **2 cuentas reales** de la DB (`owner@barberflow.com`, `admin@zebulum.com`). **Corrección de alcance:** las cuentas fantasma `super@barberflow.com` (D-39) y `admin@vikingo.com` (D-53) **no existen en la DB**, no se rotaron. **Nota:** el "login fallido tras rotar" fue causado por el **autofill del navegador** (ver §6.5), no por los hashes | 🔴 Crítica | ✅ Resuelta | `eb0c01d` · 2026-10-08 |
| D-42 | Sin tests multi-tenant con un 2º tenant (en la DB solo existe Zebulum). Absorbe D-37. **RESUELTA (2026-10-13):** batería repetible `scripts/test-tenant-isolation.mts` (30 casos por HTTP contra el servidor de desarrollo) | 🟠 Alta | ✅ Resuelta | Fase 4.6 · 2026-10-13 |
| D-43 | Barrido del patrón fail-open multi-tenant en `app/api` + `lib` | — | ✅ Resuelta | 2026-10-07 (4 greps; 0 casos fuera de `edc72ee`) |
| D-44 | `requireSession()` no relee el estado desde la DB (`usuario.activo`, `negocio.activo`, suscripción). **Bloquea Fase 7.4** (suspensión por pago). Verificar en código antes de la Fase 7.4 | 🟠 Alta | ✅ Resuelta | Fase 4.1 · `1e471a1` · 2026-10-13 |
| D-45 | Rate limiting en endpoints públicos (login, reservas, tracking); en serverless usar Redis o DB, no memoria. **Supabase ofrece rate limiting nativo; evaluar con D-52** | 🟠 Alta | ✅ Resuelta | Fase 4.2 · `4ea0797` · 2026-10-13 |
| D-46 | Checklist de seguridad Wompi en sandbox. Incluye: checkout con firma de integridad en el servidor; webhook validado con checksum y respondido rápido; idempotencia por referencia única; re-consulta de la transacción; manejo de APPROVED/DECLINED/VOIDED/ERROR/PENDING; decidir cobro manual vs automático; período de gracia; probar en sandbox antes de producción. **Sub-tarea:** eliminar `NEXT_PUBLIC_WOMPI_CHECKOUT_URL` de `.env` y `.env.example` cuando Fase 7.2 implemente el checkout firmado | 🟡 Media | Abierta | Fase 7.2–7.6 |
| D-47 | Legal Ley 1581 (Colombia): consentimiento en el wizard, política de tratamiento de datos y términos para negocios (el negocio es responsable; la plataforma es encargada). **Resuelta en código (2026-10-15):** casilla obligatoria y sin marcar (`components/legal/casilla-datos.tsx`) en el wizard y en el formulario de contacto; `aceptaDatos: z.literal(true)` en `crearCitaSchema` y `solicitudContactoSchema`; constancia en `Cita` y `SolicitudContacto` (`consentimientoDatosAt` + `politicaDatosVersion`, migración `4_consentimiento_datos`); páginas `/privacidad` y `/terminos` (responsable: Jeyver Ballesteros Aguas, persona natural; versión en `lib/legal.ts`). Pruebas: `test-consentimiento` 6/6 (falló antes), API sin la casilla → 400. **Falta (usuario):** completar cédula/NIT y dirección en `lib/legal.ts`; revisión de un abogado; aplicar la migración en desarrollo (`npx prisma migrate deploy`; producción la aplica el pre-deploy) | 🟠 Alta | ✅ Resuelta | Antes de abrir al público (Fase 8) |
| D-48 | Baseline de migraciones nuevo para un deploy limpio en Linux (ver D-24, D-34, D-35). **Se ejecuta como parte de D-52** (baseline PostgreSQL) | — | ⚪ Absorbida | Fase 7.0 → D-52 (baseline `0_init_postgres`) |
| D-49 | Defensa en profundidad: `update`/`delete` por `id` sin `negocioId` en el `where` (seguimiento de D-29). Nota: `updateMany` puede romper `include`; validar `negocioId` antes del `update` como alternativa | 🟡 Media | ✅ Resuelta | Fase 4.4 · `e6eb729` · 2026-10-13 |
| D-50 | Zona horaria: guardar en UTC y mostrar en America/Bogota; verificar el manejo actual de fechas. PostgreSQL maneja `TIMESTAMPTZ` nativo (mejora con D-52) | 🟡 Media | Abierta | Propuesta del auditor (verificar) · mejora con D-52 |
| D-51 | MariaDB 10.4 (XAMPP) ya no tiene soporte; en producción usar 10.11 LTS u 11.4 LTS. **Obsoleta con D-52** (se abandona MariaDB) | — | ⚪ Absorbida | Fase 7.0 → D-52 (se abandona MariaDB) |
| **D-52** | **Migración a Supabase/PostgreSQL.** Reemplazar MariaDB por PostgreSQL gestionado en Supabase para eliminar el bloqueo de despliegue (D-24, D-34) y preparar el entorno de producción. **Absorbe D-23, D-24, D-25, D-34, D-35, D-48, D-51.** Aprovecha que la DB actual está prácticamente vacía (solo 1 negocio). Detalle completo en sección 4. | 🟠 Alta | ✅ Resuelta | Fase 7.0 · `ef740ea` · 2026-10-13 |
| D-53 | Credenciales demo expuestas en `README.md:26-30` (sección "Cuentas demo (seed)"). **RESUELTA (2026-10-08):** sección eliminada y reemplazada por un hint de 2 líneas sin credenciales (el seed imprime las cuentas en consola). **La credencial del super admin sigue viva en el historial de git** → el remedio real es D-41. El resto de obsolescencias del README quedan en D-55 | 🔴 Crítica | ✅ Resuelta | `d503cb6` · 2026-10-08 |
| **D-54** | **Auto-exposición del registro de deudas.** `docs/DEUDAS.md` citaba en texto claro credenciales reales: la **password por defecto del panel** (D-40) y los **correos de las cuentas admin/super** (D-08, D-39, D-41, D-53), violando su propia regla de las líneas 21-22. **SANITIZADO el 2026-10-08:** todas las citas usan `[REDACTED]` conservando `archivo:línea` + tipo de credencial. No hubo fuga fuera del repo: el historial de git ya contenía estas cadenas (ver D-41, D-53) | 🟡 Media | ✅ Resuelta | 2026-10-08 (sanitización aplicada) |
| D-55 | README desactualizado: título `BarberFlow` (marca cambió a Citas Rápidas), `MySQL 8` (es MariaDB 10.4), `npx prisma db push` (flujo incorrecto — usar migrate diff + deploy). Revisar cuando se limpie CHANGELOG/CONSTITUTION. **RESUELTA (2026-10-14, `51f71cd`):** README reescrito (Citas Rápidas, PostgreSQL/Supabase, `migrate deploy`, variables reales, estructura). Quedan fuera: `.env.example` desactualizado (D-46) y el script `db:push` de `package.json` | 🟢 Baja | ✅ Resuelta | 2026-10-14 |
| D-56 | **Landing pública rediseñada + CTA directorio.** Reemplazar `app/page.tsx` con nueva landing que siga la **estructura** del mockup provisto por el usuario (header sticky, hero con widget de reserva embebido, secciones informativas, footer). **Los detalles visuales (paleta, tipografía, animaciones, transiciones) NO están definidos** — se diseñan en sesión con Claude Pro + ECC. **Alcance funcional:** (a) CTA "SACAR CITAS AHORA" del header y hero redirige a `/negocios` si el visitante no tiene link directo de un negocio; (b) nueva ruta `/negocios` — directorio público de negocios activos (slug, nombre, logo, nicho, ciudad); (c) widget de reserva del hero conectado a `pickAnyProfesional` + `computeFreeSlots`; (d) eliminar CTA hardcoded `/c/Zebulum-Barber` (cierra D-26). SEO metadata completa en `app/page.tsx`. **Resuelta (2026-10-15):** landing nueva en el mundo "Dock" elegido por el usuario (styles.refero.design): encabezado fijo, hero con "Sacar cita" + pestañas por nicho (D-122), para negocios (agenda de ejemplo, candado de horarios, WhatsApp, precio de la base), cómo funciona (cliente y negocio), multipropósito (etiquetas de `lib/nicho`), instalar la PWA (botón real o pasos; sin APK), formulario con vista previa en vivo (también en el celular, con la casilla de D-47), sobre nosotros y CTA final. Solo funciones reales (decisión del usuario). Código en `components/landing/dock/*` y `.mundo-dock` (`app/globals.css`); el panel conserva el mundo oscuro. Revisión de cierre del skill de diseño: dos rondas, correcciones aplicadas; mundo documentado en `docs/DESIGN.md` §11. Fuera de alcance: el widget de reserva embebido en el hero (lleva a `/negocios?tipo=`) | 🟠 Alta | ✅ Resuelta | Detectada 2026-10-08 · pre-Fase 8 |
| D-57 | **Mejoras visuales integrales con Claude Pro + ECC.** Rediseño visual del software en 3 bloques: (1) Dashboard del negocio (`app/(dashboard)/*`): agenda (vista lista + calendario), KPIs (`kpi-grid.tsx`), sidebar; (2) Panel super-admin (`app/(superadmin)/super-admin/*`): tabla de negocios con filtros/búsqueda/acciones, vista de detalle, wizard de alta; (3) Consistencia de design tokens en todo el software. **Herramientas:** Claude Pro + repo ECC (`emil-design-eng`, `impeccable`, `taste-skill`) + MCPs Chrome DevTools y Playwright. **Depende de D-56** (la nueva landing define el design system antes de aplicarlo al resto). **Actualización (2026-10-15):** D-56 resuelta; las rutas públicas ya están en el mundo Dock. **Decisión pendiente:** ¿el panel sigue oscuro con tokens nuevos o migra a claro? Recomendación del auditor: mantener oscuro para trabajar, con una paleta cobalto nocturna; marketing claro, panel de trabajo oscuro (como Linear, Vercel o Stripe). **Sección nueva a incluir:** "WhatsApp" en el panel del negocio, que explique las dos opciones (manual/click-to-chat vs. automatizado vía BSP) y deje elegir; alcance del automatizado en D-128. **Avance (2026-10-16):** Sesión 1 (tokens, componentes, `lib/color.ts`) cerrada; Sesión 2 parcial: layout, sidebar, indicadores, agenda, clientes, servicios, barberos, finanzas, configuración y seguridad del dashboard en Dovetail; super-admin visual hecho (`252fde4`). Falta: pantalla 9 (banner de gracia, D-98), verificación con el negocio demo, sección WhatsApp (D-128) | 🟡 Media | Abierta | Detectada 2026-10-08 · post-D-56 |
| D-58 | **Theming por negocio + personalización acotada + branding obligatorio.** Extender el theming actual (`colorPrimario`, `logoUrl`, `tipoNegocio`, `NICHO_LABELS`) a: (a) 6 presets base por nicho (barbería, uñas, spa, tatuajes, veterinaria, otro) con identidad visual curada; (b) UI de personalización en dashboard (elegir preset, ajustar variables dentro de valores validados, subir logo + hero); (c) preview en vivo; (d) aplicación vía CSS variables por tenant; (e) **branding obligatorio** con formato `[Nombre del Negocio]` + `powered by Citas Rápidas` (letras más pequeñas) ubicado en el frontend público del negocio. **Modelo comercial: plan único** (sin tiers) — theming incluido en la suscripción base. Política de "precio fundador" para los primeros 20 clientes. **Depende de D-56 + D-57.** Alcance acotado: NO diseño custom por cliente, ni layout variants, ni CSS libre. Ver detalle en sección 4 | 🟡 Media | Abierta | Detectada 2026-10-08 · post-D-57 |
| D-59 | **Centro de Ayuda (FAQ + Guías + Soporte).** Sistema de ayuda autoservicio escalonado en 3 niveles para el dueño del negocio: (a) **Preguntas frecuentes** — FAQ con búsqueda, respuestas cortas y videos de 30-60 seg; (b) **Guías paso a paso** — documentación navegable para configuración inicial, agenda, clientes, servicios, profesionales, reportes; (c) **Contactar soporte** — canal único (WhatsApp con horario comercial L-V 9am-6pm) al que solo llega el ~5% de consultas que FAQ y guías no resuelven. **Accesible desde el dashboard del negocio** (botón "? Ayuda"). **Crítico para escalar con precio bajo:** sin este sistema, el 100% del soporte cae en el fundador y consume el margen. Ejecutar antes de vender los primeros 20 negocios. Ver detalle en sección 4  **Primera versión (2026-12-10):** página `/ayuda` en el panel con preguntas frecuentes (empezar, agenda, cuenta y pagos) y botón de soporte por WhatsApp L-V 9-6; se ve también con la suscripción vencida. **Falta:** buscador, guías paso a paso y videos| 🟠 Alta | 🟡 Parcial (2026-12-10) | Detectada 2026-10-08 · pre-venta |
| D-60 | **Vista previa del dashboard en la landing pública.** Mostrar el dashboard del dueño del negocio en la landing principal (D-56): (a) sección dedicada con preview visual; o (b) modal/popup al hacer clic en "Para Negocios". Opciones técnicas: screenshot estático de alta calidad, video loop de 10-15 seg, o iframe con datos demo. Recomendado empezar con screenshot o video; evitar iframe por mantenimiento. Objetivo: "show, don't tell" para conversión. **Depende de D-56 + D-57.** Ver detalle en sección 4 | 🟡 Media | Abierta | Detectada 2026-10-08 · post-D-57 |
| D-61 | **Redes sociales + videos de onboarding (post-venta).** (a) **Reservar handles** `@citasrapidas` en Instagram, TikTok, X aunque no se usen todavía (evita que terceros los tomen); (b) **Contenido post-venta:** videos cortos de onboarding para el dueño del negocio, tips y casos de uso, testimonios de primeros clientes. **Postergable:** primero vender, después hacer contenido. Evaluar después de los primeros clientes con casos reales. Ver detalle en sección 4 | 🟢 Baja | Abierta | Detectada 2026-10-08 · post-venta |
| D-62 | **Drift schema↔DB en `Usuario.id`.** El schema declara `id String @id @default(uuid())` pero la DB real tiene IDs numéricos (`1003072526`, `1003072527`). Probablemente insertados por SQL manual en fases tempranas. No afecta el login (se filtra por `email`), pero es inconsistencia estructural. Revisar en sesión dedicada a sanear la DB. Ver detalle en sección 4. **RESUELTA (2026-10-13):** al migrar a Supabase se regeneraron todos los ids como uuid | 🟢 Baja | ✅ Resuelta | Fase 7.0 · 2026-10-13 (con D-52) |
| D-63 | **Recuperación de contraseña (self-service).** Feature "¿Olvidaste tu contraseña?" para dueños y super-admin. Requiere: (a) servicio de email transaccional (Resend / SendGrid / Postmark); (b) modelo Prisma `PasswordResetToken` con TTL 1h + single-use; (c) endpoints `/api/auth/forgot-password` y `/api/auth/reset-password`; (d) páginas `/recuperar` + `/recuperar/[token]`; (e) rate limiting (D-45); (f) templates HTML de email. **Alternativa para dev:** usar `set-dev-password.mjs`. Ver detalle en sección 4 | 🟡 Media | Abierta | Detectada 2026-10-08 |
| D-64 | **Actualización de Prisma pendiente.** El CLI avisa `5.22.0 → 8.0.0-rc.22`. Es un salto de 3 versiones mayores y además release candidate: **no actualizar** hasta que haya versión estable y una sesión dedicada con pruebas (cliente, migraciones, `directUrl`, tipos `Decimal`/`Json`) | 🟢 Baja | Abierta | Detectada 2026-10-13 |
| D-65 | **`GET /api/negocios/[slug]` público, sin uso y con fuga de campos internos.** Ningún componente lo llama, pero responde sin autenticación con la fila completa de `Negocio` (plan, `estadoSuscripcion`, `fechaVencimiento`) y de cada `Profesional` (incluida `comision`). Solución: borrar el endpoint, o devolver solo campos públicos con `select` explícito. Revisar también `middleware.ts`, que lista `/api/negocios` como API pública. **RESUELTA (2026-10-14):** endpoint borrado (no lo usaba ninguna parte de la app); `GET /api/negocios/<slug>` responde 404 y la página pública `/c/<slug>` sigue en 200. `middleware.ts` todavía exime el prefijo `/api/negocios` del chequeo de `negocioId` en GET; hoy no tiene efecto (lo único que queda es `PATCH /api/negocios/config`, con sesión) | 🟡 Media | ✅ Resuelta | 2026-10-14 |
| D-66 | **`POST /api/citas` acepta `abonoPagado` y `metodoPago` del cliente** (`app/api/citas/route.ts`). Una reserva pública puede declararse como ya pagada. Solución: en reservas públicas forzar `abonoPagado = 0` en el servidor y dejar que solo el webhook de pago o un usuario autenticado del negocio registre abonos. **Resolver antes de Wompi (Fase 7.2).** **RESUELTA (2026-10-13):** `crearCitaSchema` ya no acepta `abonoPagado`, el `POST` no lo escribe (la cita nace con el default 0) y el wizard no lo envía. `metodoPago` queda solo como intención del cliente. El botón "Pagar abono con Wompi (30%)" se ocultó hasta la Fase 7.2: abría un checkout sin firma de integridad (ver D-46) | 🟠 Alta | ✅ Resuelta | Fase 4.3 · `b6abda4` · 2026-10-13 |
| D-67 | **Latencia del rate limit.** Cada chequeo es una escritura en la DB. Medido el 2026-10-13 desde la máquina de desarrollo (Colombia → us-east-1): ~0,5 s por llamada, incluyendo abrir la conexión (no se midió por separado). Medir en el deploy con la app cerca de la DB; si pesa, bajar a un chequeo por request en el login (hoy son 2) o migrar el contador a Redis/Upstash (es reemplazar `checkRateLimit`) | 🟢 Baja | Abierta | Detectada 2026-10-13 · medir en Fase 8 |
| D-68 | **`GET /api/disponibilidad` (público) no valida que el `profesionalId` pertenezca al `negocioId`, y con `hold=true` crea un hold por GET.** Cualquiera puede bloquear horarios de cualquier negocio durante el TTL del hold (5 min) y repetirlo: en el peor caso, **DoS completo de la reserva de un negocio** (todos los slots bloqueados de forma continua). El rate limit de 120/min por IP (D-45) lo mitiga pero no lo elimina. Solución: validar `{ id: profesionalId, negocioId, activo: true }` antes de calcular slots; mover la creación del hold a un `POST`; limitar holds simultáneos por IP. Relacionada con D-06 (`computeFreeSlots` sin `negocioId`) y D-01. **RESUELTA (2026-10-13):** el endpoint valida `{ id: profesionalId, negocioId, activo }` (404 si no coincide); para apartar exige `servicioId`, así la duración del hold sale de la DB y no del cliente (antes aceptaba hasta 240 min); tope de 10 holds / 5 min por IP. **Resto aceptado:** el hold se sigue creando con GET (pasarlo a POST cambia el contrato wizard↔API) y el tope es por IP, así que un atacante con muchas IPs aún puede apartar en masa | 🟠 Alta | ✅ Resuelta | Fase 4.5 · `74ea908` · 2026-10-13 |
| D-69 | **`PATCH /api/super-admin/negocios` sin validación Zod.** El body se castea a un tipo TS; un `plan` o `estadoSuscripcion` inválido llega a Prisma y termina en error 500 sin `try/catch`. Solo lo alcanza un super_admin autenticado. Solución: schema Zod con los enums reales (los 6 estados) + respuesta 400. **RESUELTA (2026-10-14):** `superAdminNegocioPatchSchema` (id, `plan` y los 6 estados) → 400 con datos inválidos o cuerpo que no es JSON; 404 si el `id` no existe (P2025). Probado: esquema 8/8 casos y 403 sin sesión; los caminos 400/404/200 con sesión de super-admin no se probaron por HTTP (no hay credenciales de prueba para ese rol) | 🟡 Media | ✅ Resuelta | 2026-10-14 |
| D-70 | **`PATCH /api/citas/[id]`: marcar "completada" dos veces incrementa `totalVisitas` dos veces.** No compara con el estado anterior. Solución: incrementar solo si `existing.estado !== "completada"` (y decidir si se descuenta al revertir). **RESUELTA (2026-10-14, Fase 11):** solo suma al pasar a "completada"; al revertir no se descuenta (decidido por el usuario). Caso nuevo en `scripts/test-tenant-isolation.mts` (falló con el código viejo: 2 visitas; pasa con el fix) | 🟢 Baja | ✅ Resuelta | 2026-10-14 |
| D-71 | **Saltos de línea de las migraciones vs. checksum de Prisma.** `prisma/migrations/1_enable_rls/migration.sql` se creó y se aplicó con CRLF, pero git lo guarda con LF (`core.autocrlf=true`): en un clon limpio o en el deploy el archivo tendrá otro contenido que el aplicado, y Prisma guarda un checksum por migración. **Sin verificar** qué hace Prisma 5.22 ante esa diferencia (se cree que `migrate deploy` solo avisa y `migrate dev` pide reset). Plan: (1) confirmarlo en la documentación de Prisma; (2) probar `migrate status` en un clon limpio; (3) decidir entre `.gitattributes` con `-text` para `prisma/migrations/` o corregir el checksum en `_prisma_migrations`. Hoy `migrate status` da "up to date" en la máquina de desarrollo. Reemplaza la nota §6.12 **Resuelta por verificación (2026-10-14, Fase 15) — no hace falta fix:** (1) los checksums de `_prisma_migrations` coinciden con los bytes que hoy están en el disco (0, 2 y 3 en LF; `1_enable_rls` en CRLF); (2) un clon limpio **no** reproduce esos bytes: en Linux/Vercel (`autocrlf=false`) difiere `1_enable_rls`; en Windows (`autocrlf=true`) difieren 0, 2 y 3; (3) pero Prisma 5.22 compara con `script_matches_checksum` (prisma-engines, `schema-connector/src/checksum.rs`), que acepta el archivo tal cual, con CRLF→LF o con LF→CRLF, para tolerar las conversiones de git; (4) réplica de esa comparación sobre los dos clones: las 8 combinaciones aceptadas; `migrate status` da "up to date" en ambos. Ver §6.12. **Volver a verificar** al subir Prisma de versión mayor | 🟡 Media | ✅ Resuelta | Detectada 2026-10-13 · Fase 15 (análisis) |
| D-72 | **Datos inventados en la landing pública del negocio** (`app/(public)/c/[slug]/page.tsx`): calificación fija "4.9 · 128 reseñas" con 4 estrellas, igual para todos los negocios, y etiqueta "más popular" puesta siempre al servicio más barato. No existe ningún sistema de reseñas. Muestra información falsa a clientes reales (mismo problema de fondo que D-12). Solución mínima: quitar ambos elementos; un sistema real de reseñas sería una feature aparte. **Pendiente de decisión del usuario.** Verificar de paso si la landing queda cacheada como estática en producción (no exporta `dynamic` ni `revalidate`; relacionado con D-11). **RESUELTA (2026-10-13):** se quitaron la calificación y la etiqueta "más popular". **La duda sobre el caché estático de la landing sigue sin verificar y queda en D-11** | 🟠 Alta | ✅ Resuelta | 2026-10-13 |
| D-74 | **Las suscripciones anteriores no se cierran al renovar.** Cada pago aprobado deja su `Suscripcion` en `activa` (`lib/suscripciones.ts`, `aplicarTransaccionWompi`) y no toca las anteriores: Zebulum tiene 4 `activa` encadenadas (22/09/2027 → 20/01/2028), una por cada uno de sus 4 pagos aprobados. **Sin efecto en el acceso hoy:** `getAccesoSuscripcion()` no lee `Suscripcion`, solo `Negocio.estadoSuscripcion` y `Negocio.fechaVencimiento`, y ningún código busca suscripciones por `estado: "activa"`. Riesgo: cualquier código futuro que lo haga elegiría una al azar. Decidir: marcar las anteriores como cerradas/reemplazadas o documentar que `Suscripcion` es un historial de periodos pagados. Relacionado: nada impide pagar varias renovaciones seguidas ("renovar por adelantado" las acumula) | 🟢 Baja | Abierta | Detectada 2026-10-14 (prueba de Wompi en sandbox) |
| D-75 | **Suscripciones `pendiente` huérfanas.** `POST /api/wompi/checkout` crea una `Suscripcion` pendiente en cada intento; si el usuario abandona el checkout de Wompi, nunca se cierra. Zebulum tiene 4. El tope de 10 checkouts por hora por negocio acota el volumen, pero no las limpia. Solución posible: reusar la pendiente existente del negocio o cerrarlas por antigüedad en el job de la Fase 7.5. Severidad subida a Media por el usuario (2026-10-14). **Hallazgo (2026-10-14, Fase 6):** la documentación de Wompi (Widget & Checkout Web) pide una "referencia única de pago" y dice que no se puede reutilizar una referencia que ya exista. Reusar la pendiente solo sería válido si Wompi todavía no creó ninguna transacción con esa referencia (el usuario pudo abrir el checkout, pagar con error y abandonar); como el servidor no lo sabe sin consultar a Wompi, **la opción preferida es cerrarlas por antigüedad**, no reusarlas. Ver D-88 | 🟡 Media | Abierta | Detectada 2026-10-14 |
| D-76 | **Fechas de Zebulum incoherentes.** Antes del primer pago, `Negocio.fechaVencimiento` era 22/09/2027 16:42:59, y `Negocio.createdAt` es 22/10/2026 16:42:59: posterior a la fecha actual de la DB (14/10/2026) y con la misma hora exacta. No lo escribió Wompi (la primera renovación partió de ese valor, como corresponde). **Origen confirmado en MariaDB (2026-10-14):** el respaldo `backup_pre_supabase_20261013-110457.sql` ya tenía esa fila con `createdAt` 2026-10-22 16:42:59 y `fechaVencimiento` 2027-09-22 16:42:59, y `scripts/migrate-mariadb-to-supabase.mjs` las copió tal cual. **Hipótesis sin verificar:** `prisma/seed.ts` fija el vencimiento en "ahora + 365 días"; corrido el 22/09/2026 da exactamente 2027-09-22 16:42:59, y el `createdAt` corrido un mes con la misma hora sugiere una edición manual en MariaDB. Ya no se puede confirmar sin el historial de esa base. **Dato sucio en la misma fila:** el Instagram de Zebulum termina en `\r\n` (`albertotapias03\r\n`), copiado a Supabase. Las 4 suscripciones con `fechaInicio` lejana son de los pagos de Wompi; ninguna se creó sin pago. Pendiente: decidir si se corrigen a mano `createdAt` y el Instagram | 🟡 Media | Abierta | Detectada 2026-10-14 |
| D-77 | **Dos pagos aprobados a la vez pierden un periodo.** `aplicarTransaccionWompi()` (`lib/suscripciones.ts`) lee `Negocio.fechaVencimiento` antes de abrir la transacción: si dos pagos distintos del mismo negocio se aplican al mismo tiempo (p. ej. el webhook de uno y la página de resultado de otro), los dos calculan el mismo fin y el segundo pisa al primero: el dueño paga dos meses y recibe uno. Los dos `Pago` quedan guardados. Solución: candado por negocio dentro de la transacción y releer el vencimiento ahí. **RESUELTA (2026-10-14):** candado `renovacion:<negocioId>` al principio de la transacción (antes del `INSERT` del `Pago`, para no causar deadlocks) y vencimiento releído adentro; caso nuevo en `scripts/test-wompi-suscripcion.mts` | 🟡 Media | ✅ Resuelta | 2026-10-14 |
| D-80 | **Negocios sin `fechaVencimiento` tienen acceso indefinido.** `getAccesoSuscripcion()` da acceso `total` a un negocio `activa` sin fecha de vencimiento, y `POST /api/super-admin/negocios` permite crearlo sin fecha. Decidido por el usuario: forzar `now() + 30 días` al crear el negocio desde el super-admin; las cuentas de cortesía, si hacen falta, irán en una sesión futura con un campo `esCortesia` (requiere tocar `schema.prisma` con OK). **RESUELTA (2026-10-14, Fase 10):** el `POST /api/super-admin/negocios` usa la fecha recibida o, si no llega (el panel nunca la manda), `now() + 30 días`; una fecha inválida responde 400 (antes, 500). Por ahora **todo negocio nuevo tiene fecha**. Probado desde el panel con un super_admin temporal: el negocio nació con 30,000 días; fecha inválida → 400; datos temporales borrados. **Queda:** `12345-1`, creado antes del fix, sigue con `fechaVencimiento` nula (acceso indefinido); corregirlo es escritura sobre datos reales, con OK (ver `docs/DEPLOY-PLAN.md` §5.6) | 🟡 Media | ✅ Resuelta | 2026-10-14 |
| D-81 | **Los pagos que aplica el webhook no guardan su origen.** La página de resultado guarda `{ origen: "pagina_resultado", transaccion }` como payload del `Pago`; el webhook guarda el evento crudo, sin campo `origen` (en el 4.º pago de la prueba de sandbox quedó `null`). Para saber de dónde vino un pago hay que inferirlo por la forma del payload. Solución: pasar el origen como parámetro a `aplicarTransaccionWompi()` y guardarlo siempre | 🟢 Baja | Abierta | Detectada 2026-10-14 (prueba de Wompi en sandbox) |
| D-82 | **`.env.example` desactualizado** (sub-tarea de D-46). Le faltan `WOMPI_ENV`, `WOMPI_PRIVATE_KEY`, `WOMPI_INTEGRITY_SECRET` y `NEXT_PUBLIC_APP_URL`, y sobra `NEXT_PUBLIC_WOMPI_CHECKOUT_URL` (solo la usa código muerto del wizard). El README ya lista las variables reales. **RESUELTA (2026-10-14):** `.env.example` reescrito con las 10 variables que usa el código, comentadas, y plantillas de llaves con los prefijos que exige `getWompiConfig()`; sin `NEXT_PUBLIC_WOMPI_CHECKOUT_URL`. De D-46 sigue pendiente el código muerto de Wompi en el wizard | 🟡 Media | ✅ Resuelta | 2026-10-14 |
| D-83 | **Script `db:push` obsoleto en `package.json`.** El flujo es `migrate diff` + `migrate deploy` (`docs/DEUDAS.md` §6.2); `prisma db push` sobre Supabase saltea migraciones y RLS. Quitarlo. **RESUELTA (2026-10-14):** script quitado; ningún otro archivo lo usaba | 🟢 Baja | ✅ Resuelta | 2026-10-14 |
| D-84 | **Instagram de Zebulum termina en `\r\n`** (`albertotapias03\r\n`), copiado de MariaDB. Corregir el dato (UPDATE con OK) y evaluar recortar espacios al guardar el perfil del negocio. Ver D-76. **Verificado el 2026-10-14 (SELECT):** largo 17, últimos bytes `33 0d 0a`; es el único negocio con espacios sobrantes en `nombre`, `direccion`, `whatsapp` o `instagram`. **Fix listo, NO ejecutado (requiere OK):** `UPDATE "Negocio" SET instagram = btrim(instagram, E' \t\r\n') WHERE id = 'a9aea7b5-5037-42c5-9957-fadd022a5674' AND instagram ~ '\s$';` (1 fila). **Verificar:** `SELECT length(instagram) FROM "Negocio" WHERE id = 'a9aea7b5-5037-42c5-9957-fadd022a5674';` → 15. **Rollback:** `UPDATE "Negocio" SET instagram = instagram \|\| E'\r\n' WHERE id = 'a9aea7b5-5037-42c5-9957-fadd022a5674';` | 🟢 Baja | Abierta | Detectada 2026-10-14 |
| D-85 | **Rediseño de las pantallas de suscripción** (`app/(dashboard)/configuracion/suscripcion/page.tsx`, `resultado/page.tsx`, `pagar-button.tsx`, `auto-refresh.tsx`; escritas sin las skills de diseño). **Diseño:** colores a mano (`bg-[#161616]`, `border-white/10`, `text-white/60`, `text-red-400`) → tokens (`surface-2`, `border`, `muted-foreground`, `danger-foreground`); el estado "Vencida" en gracia usa el mismo rojo que "Sin acceso" → `warning`; tres tamaños grandes compiten (título 4xl, estado 3xl, precio 3xl dorado) → un protagonista (estado y fecha); "Pagos recientes" como `<p>` → lista/tabla con `tabular-nums` y método. **UX:** "Renovar por adelantado" sin decir hasta cuándo → "Si pagas hoy, vence el …"; rechazado sin "Intentar de nuevo"; aprobado sin "Ir al panel"; "Confirmando" sin indicador de progreso; pagos con "Error" → "No se cobró". **Accesibilidad:** el resultado cambia sin anunciarse → `role="status"`/`aria-live="polite"`; link "Volver" distinguible solo por color (WCAG 1.4.1); verificar la etiqueta de `CardTitle` (posible salto de nivel de título). Contraste correcto (~7:1 calculado). **Estimación: 3 commits** (a11y + acciones; fecha nueva; tokens + jerarquía + lista). **RESUELTA (2026-10-14):** 4 commits — `ce8d857` (estado anunciado, `<h2>`, ícono de "confirmando" que respeta `prefers-reduced-motion`, "Ir al panel" / "Intentar de nuevo", "No se cobró"), `0c87347` (`calcularPeriodoRenovacion` extraída en `lib/suscripciones.ts`), `732b43f` ("Si pagas hoy, vence el …" con esa misma función) y el de tokens + jerarquía (fecha como protagonista, etiqueta de estado en `success`/`warning`/`danger`, tabla de pagos con `tabular-nums` y fecha corta). Verificado con capturas a 393 y 1440 px en los 3 estados y en el resultado aprobado/rechazado, con un negocio temporal `test-ui-*` borrado al final; contraste mínimo medido 4,86 : 1 (nota al pie) y 5,94 : 1 (etiqueta "Sin acceso"). La columna de método de pago quedó fuera (D-96) | 🟡 Media | ✅ Resuelta | 2026-10-14 |
| D-86 | **Landing y `/negocios`: pendientes de la revisión final.** Medido el 2026-10-14 (servidor de desarrollo): Lighthouse accesibilidad 100, buenas prácticas 100, SEO 91–92; contraste AA en todo lo visible (mínimo 4,86 : 1); 15 elementos enfocables en orden lógico, landmarks completos. **Falta:** (1) `metadataBase` en `app/layout.tsx` (el `canonical` es relativo, único fallo de Lighthouse); (2) anillo de foco propio con el dorado + selección de texto y barra de scroll en `globals.css` (hoy el anillo del navegador, casi negro sobre fondo casi negro); (3) enlace "saltar al contenido"; (4) `TurnoReverso` visible sin depender del IntersectionObserver (mide opacidad 0 hasta entrar en pantalla); (5) capturas reales del panel en lugar de la agenda de ejemplo (la landing no tiene imágenes reales). Rendimiento sin medir (la herramienta lo excluye y en desarrollo no es representativo). **Estimación:** 1–4 en unos 2 commits; 5 en 1 commit más, con datos de demo presentables. **RESUELTA (2026-10-14), puntos 1–4:** `04de827` (`metadataBase`), `638e825` (anillo `:focus-visible` de 2 px en `--tenant`/`--brand`), `88bfa99` ("Saltar al contenido", primer foco, 44 px de alto) y `f288276` (`TurnoReverso` arranca inclinado con opacidad completa; ya no depende del observer para verse). Lighthouse móvil y escritorio: accesibilidad, buenas prácticas y SEO en 100, 0 auditorías fallidas. El punto 5 pasa a **D-87**; el foco de 1 px de los campos, a **D-99** | 🟡 Media | ✅ Resuelta | 2026-10-14 |
| D-87 | **Capturas reales del panel en la landing** (resto de D-86). La sección "El mismo turno, del otro lado" muestra una agenda de ejemplo rotulada "Ejemplo ilustrativo"; la landing no tiene ninguna imagen real. Reemplazarla por capturas reales del panel, lo que requiere un negocio de demostración con datos presentables (no los de Zebulum). **Avance (2026-10-14, Fase 12):** `scripts/seed-demo.mts` crea y borra "Estudio Bella" (uñas, datos genéricos, teléfonos `30000001xx`); con él se hicieron capturas del panel a 1440 y 393 px en `docs/screenshots/demo/` (fuera del repo) y el demo se borró. **Evaluación:** se recomienda **mantener la agenda ilustrativa** hasta resolver D-106, D-107 y D-108: hoy una captura real mostraría las citas un día antes, la barra del calendario en inglés y títulos cortados; la ilustrativa está diseñada para la landing y rotulada como ejemplo. **Decisión pendiente del usuario** (mantener o reemplazar después de esos fixes) | 🟡 Media | Abierta | 2026-10-14 (D-86) |
| D-99 | **Afinamientos de accesibilidad de la landing.** (a) Los 7 campos (buscador y formulario de contacto) no usan el anillo de foco (`focus-visible:outline-none`): su indicador es la línea inferior que pasa de gris a dorado, de 1 px; cumple WCAG 2.4.7, pero es más débil que el anillo de 2 px del resto. Propuesta: `focus-visible:border-b-2` o una sombra inferior de 2 px. (b) En `app/page.tsx`, el `<header>` y el `<footer>` están dentro de `<main>`; Lighthouse no lo marca, pero los puntos de referencia quedan anidados. Visto en la verificación de D-86 | 🟢 Baja | Abierta | 2026-10-14 (D-86) |
| D-88 | **Sin verificar: qué hace Wompi si se reusa una referencia con un pago ya aprobado.** **Código (verificado):** `POST /api/wompi/checkout` genera una referencia nueva por intento (`sub_` + UUID) y crea su `Suscripcion` pendiente (`wompiReference` es `@unique`), así que el panel nunca reusa una referencia a propósito. **Riesgo:** reabrir la misma URL de checkout (historial del navegador, otra pestaña) después de un pago aprobado. Si Wompi aceptara una segunda transacción APPROVED con esa referencia, `aplicarTransaccionWompi()` guardaría el `Pago` (su `wompiEventId` lleva el id de la transacción, distinto) pero no extendería el vencimiento, porque la suscripción ya está `activa`: el dueño pagaría sin recibir días. **Documentación de Wompi (Widget & Checkout Web, leída el 2026-10-14):** la referencia debe ser "única" y "no podrás reutilizar una referencia que ya exista", pero no dice qué hace el checkout si se reabre una URL con una referencia ya usada (si la rechaza o cobra de nuevo). **Plan de verificación: `docs/TEST-WOMPI-REFERENCE.md`** (2026-10-14, Fase 14): dos escenarios (reabrir la URL tras un pago aprobado; dos pestañas antes de pagar), consultas de solo lectura, tabla de resultados y rollback; se ejecuta en sandbox con el usuario. **Precisión:** `Pago.referencia` guarda el id de la transacción, no la `reference`; con el código actual un doble cobro **de la misma `reference`** deja 2 `Pago` y extiende +30 una sola vez. **Dos checkouts distintos no tienen este problema** (2026-10-14): cada uno crea su propia `Suscripcion` pendiente y cada pago suma su período; lo cubre `test-wompi-suscripcion.mts` (renovación +30 → 60 días; dos pagos simultáneos → 120 días, D-77). Se descartó registrar ese caso como deuda aparte. **Plan de verificación (sesión con el usuario, sandbox, sin datos reales):** (1) pagar una renovación con Nequi `3991111111`; (2) volver a abrir la misma URL del checkout e intentar pagar otra vez; (3) anotar si Wompi la rechaza o crea otra transacción, y qué llega por el webhook. Si cobra de nuevo: en `aplicarTransaccionWompi()`, ante un APPROVED sobre una suscripción ya `activa`, extender igual o marcarlo para reembolso (decisión de producto; toca `lib/suscripciones.ts`, con OK) | 🟡 Media | Abierta | 2026-10-14 (Fase 6) |
| D-89 | **`POST /api/citas` devuelve datos de más a un visitante sin sesión.** La creación hace `include: { profesional, servicio, cliente, negocio }` y responde todo. Como el cliente se busca por teléfono, quien conozca el teléfono de un cliente recibe sus `notas` internas, `totalVisitas` y `ultimaVisita`; además sale la fila completa del negocio (`fechaVencimiento`, `plan`, `estadoSuscripcion`…) y la `comision` del profesional. El wizard solo usa `cita.id`. Fix: responder solo `{ id }`. Ver `docs/AUDITORIA-FASE4.md` #1. **RESUELTA (2026-10-14):** la creación usa `select: { id: true }` y responde `{ id }`; caso nuevo en `scripts/test-booking-race.mts` | 🟠 Alta | ✅ Resuelta | 2026-10-14 |
| D-90 | **Reservar con el teléfono de un cliente existente le cambia el nombre.** `POST /api/citas` hace `upsert` con `update: { nombre }`. Decisión de producto: no sobrescribir (solo crear) o guardar el nombre nuevo aparte. Auditoría #2. **Decidido por el usuario (2026-10-14):** no actualizar ningún campo de un cliente existente desde la reserva pública, porque cualquiera con el teléfono podría modificar el CRM del negocio; la cita solo se vincula al cliente. **RESUELTA (2026-10-14):** `upsert` con `update: {}`; casos nuevos en `scripts/test-booking-race.mts` (reserva aceptada y nombre sin cambios) | 🟡 Media | ✅ Resuelta | 2026-10-14 |
| D-91 | **El límite por IP confía en el primer valor de `x-forwarded-for`** (`lib/rate-limit.ts`, `getClientIp`). Si el hosting no sobrescribe el header, se falsifica y se esquivan todos los límites (reservas, disponibilidad, contacto, login). Verificar con el hosting elegido antes del deploy. Auditoría #3 **Resuelta en código (2026-10-15, hosting Railway):** los reportes de Railway se contradicen y una prueba mostró que su proxy **agrega** la IP real al final (`8.8.8.8, <IP real>`), así que el primer valor lo controla el cliente. `getClientIp` ahora cuenta desde la **derecha** (`PROXY_SALTOS`, por defecto 1; 2 si hay un CDN delante). Prueba `scripts/test-client-ip.mts` (8 casos; 4 fallaban con el código viejo). **Verificar después del deploy:** mandar un `X-Forwarded-For` falso y comprobar que el límite no se esquiva | 🟡 Media | ✅ Resuelta | Auditoría Fase 4 (2026-10-14) |
| D-92 | **Sin cabeceras de seguridad HTTP.** `next.config.mjs` no define CSP, `frame-ancestors`/`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy` ni HSTS. Agregar `headers()` y probar contra Wompi y `next/image`. Auditoría #4 **Resuelta (2026-10-15):** `headers()` en `next.config.mjs` para todas las rutas: `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` (sin cámara, micrófono ni ubicación), HSTS de 1 año con subdominios y CSP mínima (`frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'`). Prueba `scripts/test-headers.mts` (24 casos; fallaban todos antes); sin violaciones de CSP en el wizard. **Mejora futura:** CSP con `script-src` (necesita nonces en el middleware y probarla contra Wompi) | 🟡 Media | ✅ Resuelta | Auditoría Fase 4 (2026-10-14) |
| D-93 | **El rol `profesional` no se restringe en ningún endpoint** (`requireTenantAccess()` solo mira el negocio). Latente: hoy hay 0 usuarios con ese rol y ninguna pantalla los crea. Resolver antes de crearlos; toca `lib/tenant.ts` (con OK). Auditoría #5. **Fix propuesto (2026-10-14, Fase 11; no aplicado, límite duro):** (1) en `lib/tenant.ts`, `requireTenantAccess(negocioId, rolesPermitidos = ["admin_negocio"])`; el `super_admin` sigue pasando siempre y cualquier otro rol fuera de la lista recibe 403 "Sin permiso para esta acción". Así, por defecto, todo endpoint queda solo para el dueño: falla cerrado. (2) Abrir explícitamente a `profesional` solo lo que su trabajo necesita: `GET /api/citas` (su agenda; además filtrar por su propio `profesionalId`) y `PATCH /api/citas/[id]` (cambiar el estado de **sus** citas; hoy ese handler usa `requireSession()` y necesita el mismo chequeo de rol). Quedan solo para el dueño: `clientes`, `servicios`, `profesionales`, `horarios`, `negocios/config`, `upload`, el checkout de Wompi y las páginas de finanzas y configuración (guard de rol en `getDashboardContext()`). (3) Casos en `scripts/test-tenant-isolation.mts` con un usuario `profesional` temporal: 403 en lo del dueño, 200 en su agenda, 404 en citas de otro profesional. Estimación: 1–1,5 h. Hacerlo antes de crear el primer usuario `profesional` | 🟢 Baja | Abierta | Auditoría Fase 4 (2026-10-14) |
| D-94 | **Endurecimientos menores de validación.** (a) `configNegocioSchema` sin `.max()` en textos y `logoUrl` libre; (b) `GET /api/citas` no valida `fecha` (valor inválido → 500); (c) `POST /api/upload` decide el tipo por el `Content-Type` del cliente y lee el cuerpo entero antes de medirlo (se resuelve con D-15). Auditoría #6, #7 y #8. **RESUELTA (2026-10-14, Fase 11):** (a) `.max()` en `nombre` 80, `logoUrl` 500, `direccion` 200, `whatsapp` 20, `instagram` 60 (`logoUrl` no se restringe al storage hasta D-15, para no romper el logo actual de Zebulum); (b) `citasQuerySchema` (formato y fecha posible) → 400; (c) el tipo sale de los primeros bytes (JPG, PNG, WebP) y la extensión del tipo real; cuerpo de más de 2 MB + 64 KB → 413 antes de leerlo. 3 casos nuevos en `scripts/test-tenant-isolation.mts`; con el código viejo, la subida de texto como PNG **se guardaba** en `public/uploads/` | 🟢 Baja | ✅ Resuelta | 2026-10-14 |
| D-95 | **`middleware.ts` exime `/api/negocios` sin uso.** La exención del prefijo `/api/negocios` (en la lista de APIs públicas que no exigen `negocioId` en GET) quedó huérfana al borrar el `GET /api/negocios/[slug]` en D-65; bajo ese prefijo solo queda `PATCH /api/negocios/config`, con sesión. Hoy no tiene efecto. Limpiar la exención en una sesión de limpieza | 🟢 Baja | Abierta | Detectada 2026-10-14 (D-65) |
| D-96 | **Columna de método de pago en la tabla de suscripción (opcional).** Evaluar agregarla cuando haya variedad real de métodos (PSE, CARD y NEQUI mezclados); hoy todos los aprobados son NEQUI y los rechazados no tienen método. Requiere un `select` anidado (`suscripcion: { select: { metodoPago: true } }`) en la consulta de pagos de `app/(dashboard)/configuracion/suscripcion/page.tsx`; `Suscripcion.metodoPago` solo se llena al aprobarse un pago. Decidido dejarla fuera de D-85 | 🟢 Baja | Abierta | 2026-10-14 (D-85) |
| D-97 | **Con la suscripción sin acceso, el menú lateral muestra todas las secciones.** En `solo_pago` el `Sidebar` sigue listando Dashboard, Agenda, Clientes, etc., pero cada una redirige a `/configuracion/suscripcion` (guard de `getDashboardContext()`). El dueño ve opciones que no puede usar. **Fix decidido por el usuario:** si `acceso === "solo_pago"`, dejar habilitado solo Configuración → Suscripción y el resto deshabilitado con un tooltip que explique el motivo. Visto en `docs/screenshots/D-85/sinacceso-*.png` **RESUELTA (2026-10-16):** `ef4f12b`: con `acceso === "solo_pago"` el menú deja como único enlace "Suscripción"; el resto queda como `<span aria-disabled>` con `title` y `aria-describedby` a un aviso visible. El acceso se lee de la DB en el layout. Verificado por código, no en navegador (D-131) | 🟢 Baja | ✅ Resuelta | 2026-10-16 |
| D-98 | **En días de gracia, la pantalla de suscripción repite el aviso.** El banner del layout ("Tu suscripción venció. Te quedan N días… Renovar ahora") y la tarjeta de estado dicen lo mismo en `/configuracion/suscripcion`, y el enlace del banner lleva a la misma página. **Fix decidido por el usuario:** suprimir el banner del layout cuando la ruta sea `/configuracion/suscripcion` (un condicional en `app/(dashboard)/layout.tsx`). Visto en `docs/screenshots/D-85/gracia-393-viewport.png` | 🟢 Baja | Abierta | 2026-10-14 (capturas de D-85) |
| D-100 | **`NEXTAUTH_URL` apunta al túnel de ngrok.** En el `.env` de desarrollo, `NEXTAUTH_URL` (y `NEXT_PUBLIC_APP_URL`) tienen la URL del túnel para probar Wompi; los callbacks de NextAuth dependen de ella: el 2026-10-14, al iniciar sesión en `localhost`, NextAuth redirigió al túnel. Si el túnel cambia o se apaga, el login deja de volver bien. Actualizar al dominio real antes del deploy (Fase 8) y documentar qué valor usar en desarrollo sin Wompi. Relacionada con D-91 y D-92 **Resuelta (2026-10-15, con OK del usuario para editar `.env`):** en desarrollo `NEXTAUTH_URL="http://localhost:3000"` (respaldo del `.env` fuera del repo); `/api/auth/providers` devuelve `signinUrl` y `callbackUrl` en localhost y `test-tenant-isolation` 51/51. `NEXT_PUBLIC_APP_URL` sigue con el túnel para las pruebas de Wompi. **En producción (Railway):** las dos con el dominio real, cargadas antes del primer build (checklist de `docs/DEPLOY-RAILWAY.md`) | 🟠 Alta | ✅ Resuelta | 2026-10-14 |
| D-101 | **El optimizador de imágenes acepta cualquier dominio.** `next.config.mjs` tiene `images.remotePatterns` con `hostname: "**"` para `https` y `http`: cualquiera puede pedir `/_next/image?url=<imagen de cualquier sitio>` y la app la descarga, la redimensiona y la sirve. Abuso de ancho de banda y de cómputo (y de costo, si el hosting cobra la optimización). Acotar a los dominios reales: el storage que elija D-15 (y los logos actuales, si alguno es externo) y quitar `http`. Antes del deploy **Resuelta (2026-10-14):** `remotePatterns` solo con `https`, host exacto y ruta acotada: `ui-avatars.com/api/**`, `i.pravatar.cc/**`, `tse2.mm.bing.net/th/id/**` (no `/th?u=`, que haría de proxy). Sin `*.supabase.co`, que incluye proyectos ajenos: al implementar D-15 se agrega el host exacto del proyecto de producción con `/storage/v1/object/public/**`. Prueba `scripts/test-optimizador.mts` (8 casos; 5 fallaban con la config anterior). Neutraliza la RCE del optimizador de D-114 para orígenes remotos | 🟡 Media | ✅ Resuelta | 2026-10-14 (Fase 7, plan de deploy) · cierre sesión pre-deploy |
| D-102 | **Salto inicial de `TurnoReverso` en pantallas altas.** Cuando la agenda ya está en pantalla al cargar (ventanas de más de ~970 px de alto útil), se pinta derecha, salta a −18° al hidratarse y gira hasta 0°. Dura lo que tarda en cargar el JavaScript: medido en el servidor de desarrollo, ~480 ms derecha antes del salto; sin medir en producción (debería ser menos). Evitarlo requiere que el servidor ya la mande inclinada, lo que la dejaría torcida sin JavaScript. **Aceptado como trade-off** por el usuario (2026-10-14) | 🟢 Baja | Abierta | 2026-10-14 (D-86) |
| D-103 | **Los avatares de respaldo dependen de `ui-avatars.com` y le envían el nombre del profesional.** Si un profesional no tiene foto, `app/(public)/c/[slug]/page.tsx` y `components/booking/booking-wizard.tsx` piden `https://ui-avatars.com/api/?name=<nombre>…`: el nombre sale a un tercero (dato personal, ver D-47), la imagen depende de un servicio externo y pasa por el optimizador de Next (obliga a permitir ese dominio en D-101). Propuesta: un componente local con las iniciales y el color del negocio, sin red | 🟢 Baja | Abierta | 2026-10-14 (Fase 9) |
| D-104 | **No se puede guardar la configuración de un negocio con algún campo vacío.** `components/dashboard/config-form.tsx` manda los campos vacíos como `null` (`logoUrl`, `whatsapp`, `instagram`, `direccion`), pero `configNegocioSchema` (`lib/validations.ts`) solo acepta texto o ausente: responde 400. Ningún negocio con, por ejemplo, el Instagram vacío puede guardar cambios desde el panel. Comprobado el 2026-10-14 con un caso en `scripts/test-tenant-isolation.mts`. Fix: aceptar `null` en esos campos (`.nullish()`) y guardarlo como vacío. **RESUELTA (2026-10-14, Fase 11):** `logoUrl`, `direccion`, `whatsapp` e `instagram` aceptan `null` (se guarda nulo); el caso de la batería falló antes (400) y pasa con el fix (200) | 🟡 Media | ✅ Resuelta | 2026-10-14 |
| D-105 | **Un pago con referencia desconocida no deja rastro en la DB.** Si Wompi informa una transacción cuya referencia no es de ninguna `Suscripcion` (`referencia_desconocida` en `aplicarTransaccionWompi()`), no se puede guardar el `Pago`, porque `Pago.negocioId` es obligatorio y no hay negocio al que asignarlo; solo queda un `console.error` en el webhook. Si fuera un cobro real (por ejemplo, un checkout armado a mano con nuestra llave pública), no habría registro para conciliar. Requiere cambio de esquema (`negocioId` opcional) o una tabla auxiliar de eventos sin conciliar; toca `prisma/schema.prisma`, con OK | 🟢 Baja | Abierta | 2026-10-14 (D-78) |
| D-106 | **La agenda muestra las citas en el día (o la hora) equivocados.** `Cita.fecha` es DATE y se guarda como medianoche UTC (`2026-10-14T00:00Z`, igual que hace `POST /api/citas`). `app/(dashboard)/agenda/page.tsx` arma cada evento con `new Date(c.fecha)` + `setHours(...)`, que usa la zona horaria **del servidor**: en desarrollo (servidor en hora de Colombia) la cita aparece **un día antes**, a la hora correcta (visto el 2026-10-14 con el negocio demo: las citas de hoy, miércoles 14, salían el martes 13); en producción con servidor en UTC (Vercel) caería el día correcto pero **5 horas antes** en el navegador de Bogotá. Mismo origen en `components/dashboard/clientes-table.tsx`: "Última visita" e historial con `toLocaleDateString` de una medianoche UTC → un día antes. Afecta a los datos reales. Fix propuesto: armar el instante explícitamente en Bogotá (`new Date(\`${fechaISO}T${HH}:${MM}:00-05:00\`)`, Colombia no tiene horario de verano) y formatear las fechas DATE con `timeZone: "UTC"`; agregar una prueba. Relacionada con D-50. **Resuelta (2026-10-14):** helpers `instanteCita`, `hoyEnBogota`, `formatFechaDB` y `formatInstanteBogota` en `lib/utils.ts`; agenda, dashboard ("hoy" en Bogotá) y clientes los usan; prueba `scripts/test-fechas.mts` (8 casos, pasa con `TZ=UTC` y `TZ=America/Bogota`); verificado con el negocio demo | 🟠 Alta | ✅ Resuelta | 2026-10-14 (Fase 12) · fix D-106 |
| D-107 | **La agenda tiene la barra en inglés y corta los títulos.** `components/dashboard/agenda-calendar.tsx` (react-big-calendar) muestra "Today / Back / Next / Month / Week / Day / Agenda" porque no recibe `messages` en español; y en los eventos cortos el título ("Cliente · Servicio · Profesional") se corta a media palabra ("Valenti", "Andre Manic"). Fix: pasar `messages` en español y mostrar en el evento solo el cliente (el resto, en el detalle). Visto en `docs/screenshots/demo/agenda-1440.png` **RESUELTA (2026-10-16):** `db32e1d`: `messages` en español en react-big-calendar y el evento muestra solo el cliente; servicio, profesional y horario van en el detalle | 🟢 Baja | ✅ Resuelta | 2026-10-16 |
| D-108 | **El panel se desborda en el celular (393 px).** En `/clientes` la tabla mide 672 px: "Última visita" queda cortada y "Historial" no se ve sin desplazar la página de lado. En `/agenda`, la vista de lista mide 438 px y corta la columna del evento y el avatar del encabezado. Contradice el principio "Móvil primero" de `docs/DESIGN.md`. Fix: contenedor con desplazamiento horizontal propio para las tablas (o tarjetas en móvil) y revisar la vista de lista del calendario. Visto en `docs/screenshots/demo/clientes-393.png` y `agenda-393.png`. También se desbordan `/servicios` (469 px) y `/profesionales` (553 px) **RESUELTA (2026-10-16):** tablas con `PanelTable` (scroll horizontal propio) en clientes (`3241969`), servicios (`5999427`) y barberos (`aeacfc9`); en la agenda (`db32e1d`) el celular solo ofrece las vistas Agenda y Día, con alto real y celdas que parten línea. Verificado sin desborde a 393 px con datos vacíos; falta repetir con el negocio demo (seed) | 🟡 Media | ✅ Resuelta | 2026-10-16 |
| D-109 | **La página 404 manda a un negocio cualquiera.** `app/not-found.tsx` hace `prisma.negocio.findFirst()` sin filtro ni orden y el botón "Volver" lleva a `/c/<ese slug>`: cualquier URL inexistente (incluida `/c/<slug-que-no-existe>`) deriva al visitante a un negocio arbitrario, que puede estar suspendido o no tener relación con lo que buscaba, y cada 404 consulta la base. Tampoco explica qué pasó ni ofrece el directorio. Fix: 404 estática sin base, con enlaces a `/` y `/negocios`, `noindex`. Vista en la Fase 13 (§10.15). **Resuelta (2026-10-14):** 404 estática con "Buscar negocios" e "Ir al inicio", `noindex`; prueba `scripts/test-404.mts` (10 casos) | 🟢 Baja | ✅ Resuelta | 2026-10-14 (Fase 13) · 404 personalizada |
| D-110 | **El color del negocio se usa como color de texto sin control de contraste.** La página pública (`/c/[slug]`) y el wizard pintan precios, títulos y acentos con `style={{ color: negocio.colorPrimario }}` sobre el fondo oscuro. Con un color oscuro (Zebulum usa `#a80000`) el contraste cae a 2,3 : 1 (AA pide 4,5 : 1): Lighthouse accesibilidad 95 en `/c/Zebulum-Barber` (landing y `/negocios`: 100). Afecta a datos reales. **Decidido (2026-10-14): opción A** — aclarar el color solo cuando se usa como texto; fix propuesto en la sección 4, sin implementar (va con D-58) | 🟡 Media | Abierta | 2026-10-14 (Fase 13, §10.13) |
| D-111 | **Evaluar Cloudflare Turnstile si el spam en reservas llega a ser problema.** Hoy las reservas públicas tienen 3 capas: campo señuelo (`website`), tiempo mínimo de 2 s desde que el servidor sirvió `/reservar` (`lib/antispam.ts`) y límite por IP (30/hora). El formulario de contacto tiene señuelo (`sitioWeb`) y límite por IP. Las dos primeras capas solo frenan bots simples: la marca de tiempo viaja en el cuerpo y se puede falsificar. Turnstile requiere dependencia y llave. Sin urgencia | 🟢 Baja | Abierta | 2026-10-14 (Fase 13, §10.17) |
| D-112 | **`NEXT_PUBLIC_WHATSAPP_PLATFORM` reutilizable en D-59 (Centro de Ayuda).** La landing ya la usa para prospectos (`enlaceWhatsappPlataforma` en `lib/utils.ts`, mensaje de pre-venta). En D-59 va como último nivel del embudo de soporte (después de FAQ y guías): mismo número, otro mensaje (el segundo parámetro de la función). Cargar la variable en producción | 🟢 Baja | Abierta | 2026-10-14 (Fase 13, §10.18) |
| D-113 | **Vulnerabilidades npm de herramientas de build (preexistentes).** `npm audit` (2026-10-14): tailwindcss 3 (chokidar, braces, micromatch, fast-glob, postcss-nested, postcss-selector-parser), eslint-config-next 14 (glob), postcss y source-map-js. Corren al compilar o en desarrollo, no en el servidor de producción. Los arreglos de npm son saltos mayores (tailwindcss 4, eslint-config-next 16): **no correr `npm audit fix --force`**. Revisar antes del deploy. No introducidas por `@vercel/analytics`. Next.js va aparte en D-114 | 🟢 Baja | Abierta | 2026-10-14 (Fase 13) |
| D-114 | **Next.js 14.2.35 con 23 avisos de seguridad sin parche en la línea 14.** 14.2.35 es la última 14.x; todos se corrigen recién en `next` ≥ 15.5.24 (versión mayor). Incluye 2 **críticos** (ejecución remota de código: en el optimizador de imágenes con AVIF, GHSA-2xp9-vwfh-vxw4, y en servidores Windows, GHSA-p293-qw3h-jr36) y varios altos (DoS en Server Components y Server Actions, SSRF). El optimizador está abierto a cualquier dominio (D-101), lo que agrava los de imágenes. Bloquea el deploy. **Decidido (2026-10-14): no migrar ahora; mitigación activa** (D-101 cerrado, ngrok apagado salvo pruebas de Wompi, producción en Vercel/Linux) y migración a Next 15.5.24+ en sesión dedicada antes del deploy. Ver sección 4  **Resuelta:** el proyecto ya usa `next` 15.5.29 (≥ 15.5.24) y está en producción. Quedan avisos de `npm audit` en dependencias internas (postcss dentro de next, sharp, source-map-js), seguidos en D-113| 🔴 Crítica | ✅ Resuelta (verificado 2026-12-10) | 2026-10-14 (Fase 13, `npm audit`) |
| D-115 | **La landing se genera al compilar (estática).** `npm run build` la marca `○ /`: el precio del plan (`PlanSuscripcion`) queda fijo hasta el próximo deploy, y `NEXT_PUBLIC_WHATSAPP_PLATFORM` se incrusta al compilar (como toda variable `NEXT_PUBLIC_*`). Si el precio cambia en la base, la landing muestra el viejo. **Fix sugerido (sin aplicar):** `export const revalidate = 3600` en `app/page.tsx` si el precio puede cambiar sin redeploy (revalida cada hora). Alternativa: `revalidate = false` + `revalidatePath("/")` cuando cambie el precio; hoy no hay pantalla ni endpoint para cambiarlo (solo SQL), así que habría que crearlo o revalidar a mano. **No aplicar ahora:** depende de la frecuencia real de cambios de precio. El número de WhatsApp no se arregla con esto: las `NEXT_PUBLIC_*` se fijan al compilar y un cambio exige redeploy | 🟢 Baja | Abierta | 2026-10-14 (Fase 13, build) |
| D-116 | **Imagen para compartir propia de cada negocio (pendiente).** Hoy `/c/[slug]` comparte el logo del negocio si tiene; si no, la imagen de la plataforma (`app/opengraph-image.tsx`). La versión con nombre y color del negocio (`opengraph-image.tsx` dentro de `/c/[slug]`) se probó y se quitó: necesita Prisma, que solo corre en el runtime de Node, y ahí `next/og` de Next 14.2 falla en Windows al cargar su fuente (`ERR_INVALID_URL` con `noto-sans-v27-latin-regular.ttf`). Por eso el ícono de Apple y la imagen de la plataforma usan `runtime = "edge"`. En Linux (Vercel) probablemente funcione, pero no se pudo verificar acá. Retomar con la migración a Next 15 (D-114). Además, las imágenes usan la fuente por defecto de `next/og` (Noto Sans), no Oswald | 🟢 Baja | Abierta | 2026-10-14 (Fase 16) |
| D-117 | **Jerga técnica ("SaaS multi-tenant") en textos que ve la gente.** (1) `app/manifest.ts` línea 7, `description: "SaaS multi-tenant white-label de reservas para negocios."`: se ve al instalar la PWA. Es límite duro (PWA): requiere OK explícito. (2) `app/(public)/c/[slug]/page.tsx` línea 200, pie de **cada página pública de negocio**: "Powered by Citas Rápidas · SaaS multi-tenant", visible para los clientes finales (además pinta "Citas Rápidas" con el color del negocio, ver D-110). Cambio de texto: decisión del usuario. Diffs propuestos (1 línea cada uno) en `docs/HANDOFF.md` §4.1. El `"multi-tenant"` de `lib/tenant.ts:22` es un error interno de la API: correcto ahí **Resuelta (2026-10-14, con OK del usuario para el manifest):** descripción del manifest igual a la de `app/layout.tsx` y pie "Powered by Citas Rápidas"; `test-metadatos.mts` suma 2 casos (fallaban antes) | 🟢 Baja | ✅ Resuelta | 2026-10-14 (cierre, revisión del manifest) |
| D-118 | **Las pruebas con base de datos no se protegen contra producción.** `test-tenant-isolation`, `test-booking-race`, `test-wompi-suscripcion` y `seed-demo.mts` usan el `DATABASE_URL` del `.env` sin verificar a qué proyecto apunta: contra producción crearían y borrarían datos `test-*` (y `demo-*`) y consumirían el límite de reservas. Hoy la única barrera es la regla escrita (`docs/DEPLOY-PLAN.md` §3.3). Fix propuesto: guardia compartida al empezar (abortar si el host no es el de desarrollo o si falta `PERMITIR_PRUEBAS_DB=1`). Antes del deploy. Ver `docs/SCRIPTS-AUDIT.md` **Resuelta (2026-10-14):** `scripts/guardia-db.ts` (`exigirBaseDeDesarrollo()`), llamada al empezar los 4 scripts antes de cualquier consulta: lee `DATABASE_URL` (entorno o `.env`), saca el project-ref de Supabase y aborta si no está en `PROYECTOS_DE_DESARROLLO` ni es una base local, salvo `PERMITIR_PRUEBAS_DB=1`; nunca imprime la URL. Prueba `test-guardia-db.mts` (9 casos); con un `DATABASE_URL` ajeno los 4 scripts abortan con exit 1, con el `.env` real pasan. **Al crear el proyecto de producción, no agregarlo a la lista** | 🟢 Baja | ✅ Resuelta | 2026-10-14 (auditoría de scripts) |
| D-119 | **La transacción que aplica un pago de Wompi usa el timeout por defecto de Prisma (5 s).** `aplicarTransaccionWompi()` (`lib/suscripciones.ts:138`) llama a `prisma.$transaction(async (db) => …)` sin opciones. Con el pooler lento la transacción puede expirar: el 2026-10-14 `test-wompi-suscripcion` falló una vez con "Transaction already closed … 5673 ms passed" y pasó 25/25 al reintentar. En producción, un webhook así respondería error; Wompi reintenta el evento y la idempotencia (`wompiEventId`) evita duplicados, así que el pago termina aplicándose, pero tarde. Fix propuesto (límite duro, sin aplicar): cerrar con `}, { timeout: 15_000 });` en la línea 198. Relacionada con §6.8 **Resuelta (2026-10-14, con OK del usuario; límite duro):** `{ timeout: 15_000 }` en la transacción. Prueba nueva en `test-wompi-suscripcion.mts`: otra transacción retiene 7 s el candado `renovacion:<negocioId>`; con el código viejo el pago fallaba y el vencimiento no avanzaba (25/27), con el fix se activa y suma sus 30 días (27/27). Pendiente posible: `maxWait` (espera de conexión, 2 s por defecto) si los cortes del pooler siguen | 🟢 Baja | ✅ Resuelta | 2026-10-14 (corrida completa de pruebas) |
| D-120 | **`prisma/seed.ts` borraba todos los datos y creaba cuentas con contraseña fija, sin ningún freno.** Hace `deleteMany()` de citas, clientes, servicios, profesionales, usuarios y negocios, y crea un super_admin y un admin con contraseña `123456789`. Se ejecuta con `npm run db:seed` (y Prisma lo lanza en `migrate reset`/`migrate dev`). **Incidente 2026-10-15:** se corrió por error contra la base de desarrollo (ver §6.14). **Resuelta (2026-10-15):** el seed llama a `exigirBaseDeDesarrollo()` (D-118) y exige `CONFIRMAR_SEED=borrar-todo`; verificado solo con URLs falsas (aborta por la guardia y por falta de confirmación). La guardia pasó a `scripts/guardia-db.ts` para poder importarla desde `prisma/` | 🟠 Alta | ✅ Resuelta | 2026-10-15 (Fase 8.3) |
| D-121 | **En Railway, el límite por IP agrupa a todos los visitantes bajo la IP de un salto interno.** Verificación de D-91 en producción (2026-10-15): con `X-Forwarded-For: 8.8.8.8` la clave guardada fue `disponibilidad:152.233.23.194` (CDN77 Miami), ni la falsa ni la real (181.78.x, que sí figura como `srcIp` en los logs HTTP de Railway). El último valor de `x-forwarded-for` es un salto de la infraestructura de Railway, así que todos los clientes que entran por ese salto comparten el contador: unos pocos visitantes agotan el límite de `disponibilidad`/`citas`/`contacto` para el resto. Railway documenta `X-Real-IP` con la IP del cliente, puesta por su edge. **Resuelta en código (2026-10-15):** `ipDelRequest()` (`lib/rate-limit.ts`) usa `x-real-ip` solo si corre en Railway (`RAILWAY_ENVIRONMENT_ID`, variable que pone la plataforma); si no, sigue con `x-forwarded-for` desde la derecha (D-91). Rutas `citas`, `contacto` y `disponibilidad` migradas. `test-client-ip.mts` 12/12 (falló antes del fix). **Verificada en producción (2026-10-15, commit `c05c0b0`):** con `X-Forwarded-For: 8.8.8.8` y `X-Real-IP: 9.9.9.9` falsos, la clave guardada fue la IP real del cliente (`disponibilidad:181.78.x`); el edge de Railway reemplaza el `X-Real-IP` del cliente | 🟠 Alta | ✅ Resuelta | 2026-10-15 (verificación post-deploy) |
| D-122 | **El fondo de la landing no cambia con el tipo de negocio que busca el visitante** (pedido del usuario, 2026-10-15). Propuesta aceptada: híbrido, el degradado del hero toma el tono del nicho y la maqueta de reserva cambia a un negocio de ejemplo de ese nicho (rotulado "Ejemplo"); sin fotos (Dock evita fotografía, cuidar LCP). Se hace dentro del rediseño de la landing (D-56). **Resuelta (2026-10-15):** `components/landing/dock/hero-nichos.tsx`: degradados apilados por nicho (fundido de opacidad), maqueta que se re-arma con el negocio de ejemplo; hover previsualiza, clic fija, flechas/Inicio/Fin; "Sacar cita" lleva a `/negocios?tipo=<nicho>` | 🟡 Media | ✅ Resuelta | 2026-10-15 (rediseño de la landing) |
| D-123 | **Registro del cliente final para reservar: evaluar si vale la pena.** El usuario propuso un registro obligatorio para que un cliente no reserve 2, 3 o 4 horarios por ansiedad. Análisis: el problema real no es el spam (ya mitigado con señuelo, límite por IP y holds) sino el sobrecupo por ansiedad; un registro no impide reservar varios horarios, solo agrega fricción. Referentes (Calendly, Booksy, Fresha, Square) no piden registro al cliente final; costo estimado: caída fuerte de la conversión. Alternativas más baratas: (1) una reserva activa por teléfono (D-124); (2) confirmación y recordatorio por WhatsApp (D-125 para el texto; el recordatorio, Fase 9); (3) cancelación fácil desde el recordatorio (D-126); (4) lista de espera si no hay horario (D-127). Hoy no existen ni los mensajes automáticos de WhatsApp (exigen la API de WhatsApp Business, con costo) ni la cancelación por parte del cliente. **Decisión:** implementar primero las alternativas y re-evaluar el registro en 6 meses con datos reales de inasistencias | 🟡 Media | Abierta | 2026-10-15 (propuesta del usuario) |
| D-124 | **Una sola reserva activa por teléfono en cada negocio** (alternativa 1 de D-123). Objetivo: evitar citas fantasma (3-5 reservas por ansiedad), no ofrecer cancelación self-service (eso es D-126). En `POST /api/citas`, antes de crear la cita, buscar citas del mismo `negocioId` con el teléfono del cliente en estado `pendiente`, `confirmada` o `en_silla`. Si existe, responder 409 con: "Ya tienes una cita el DD/MM a las HH:MM en [negocio]. Si quieres cambiarla, contáctanos por WhatsApp." La consulta va dentro de la transacción con candado (D-90) para que dos reservas simultáneas no se salten el límite. No filtrar datos a quien solo conoce el teléfono (lección de D-89): solo día, hora y negocio. Se implementa en sesión aparte (toca lógica de reserva), junto con D-125 | 🟢 Baja | Abierta | 2026-10-15 (propuesta del usuario) |
| D-125 | **Texto de confirmación del wizard.** El mensaje final debe reforzar (1) que la cita quedó reservada, (2) que habrá recordatorio por WhatsApp 24 h antes y (3) cómo cancelar. Ejemplo: "Tu cita está reservada. Te vamos a recordar 24 h antes. Si no puedes venir, contáctanos por WhatsApp." **Condición:** la frase del recordatorio solo se publica cuando exista (Fase 9); antes sería una promesa falsa (PRODUCT.md: solo lo real). Toca `components/booking/booking-wizard.tsx`, ~15 min. Se implementa junto con D-124 | 🟢 Baja | Abierta | 2026-10-15 (propuesta del usuario) |
| D-126 | **Cancelación en 1 clic desde el recordatorio de WhatsApp** (alternativa 3 de D-123). Enlace firmado con token de un solo uso y vida corta; página pública `/c/[slug]/cancelar/[token]` que valida el token, cancela la cita (libera el horario) y muestra la confirmación. Depende de la Fase 9 (WhatsApp Cloud API). Cuidar: el token no debe permitir ver ni cambiar otra cita, y la ruta va con límite por IP. Estimado: 1-2 h cuando llegue la Fase 9 | 🟡 Media | Abierta | 2026-10-15 (propuesta del usuario) |
| D-127 | **Lista de espera cuando no hay horarios** (alternativa 4 de D-123). Modelo `ListaEspera` (`negocioId`, `telefono`, `servicioId`, `profesionalId`, fecha preferida, `createdAt`) + UI en el wizard ("No hay horarios este día, ¿te avisamos si se libera uno?") + aviso cuando se libera un horario. **Toca el schema:** migración con `ENABLE ROW LEVEL SECURITY` (límite duro, requiere OK) y consentimiento D-47 para guardar el teléfono. Estimado: 2-4 h. Solo si los datos muestran demanda real sin horarios; re-evaluar después de los primeros clientes | 🟡 Media | Abierta | 2026-10-15 (propuesta del usuario) |
| D-128 | **WhatsApp Business API automatizado para el negocio:** recordatorios automáticos de cita, confirmaciones y cancelaciones. **Avance (2026-12-10):** recordatorio 1 h antes listo en código y en producción (pg_cron cada 5 min → `/api/cron/recordatorios`). Número propio +57 conectado a la Cloud API en la cuenta de producción; la plantilla `recordatorio_cita` (`es`, Utilidad) está **en revisión de Meta**, así que la entrega real todavía no está confirmada. El "OK" del primer envío no implicaba entrega (ver CHANGELOG). Falta: aprobación de la plantilla y prueba de entrega; webhook de estado de entrega; verificar el negocio en Meta (límite de 250 al día); confirmaciones y cancelaciones automáticas. **Modelos de facturación evaluados:** A (Direct Billing): el negocio paga directo a Meta vía un BSP intermediario, sin riesgo financiero para la plataforma, onboarding más lento; B (Credit Line): la plataforma paga a Meta y cobra al negocio, más control pero riesgo financiero real y exige ser Tech Provider; C (click-to-chat manual): lo que existe hoy, sin costo y sin automatizar. **Decisión del usuario (2026-10-15):** C por defecto; A como opción para el negocio que quiera automatizar, presentada en el panel del admin (D-57); B descartado (riesgo financiero sin justificación con menos de 20 clientes). **Datos del usuario, por verificar antes de implementar:** precios de BSP (360dialog ~5 USD/mes, Wati ~29 USD/mes); mensajes utility en Colombia ~0,001-0,005 USD (1.000 recordatorios/mes ≈ 1-5 USD por negocio, a cargo del negocio); regla de Meta: la línea de crédito no se puede cambiar después de adjuntarla a una WABA, así que la decisión es permanente por negocio y el modelo A se contrata al inicio o no se contrata. **Alcance:** onboarding del negocio a Meta (Embedded Signup vía BSP), webhook de mensajes entrantes (con HMAC y idempotencia, CLAUDE.md regla 2), plantillas aprobadas por Meta (recordatorio, confirmación, cancelación), cron para recordatorios 24 h antes, UI en el panel (elegir modo, configurar, historial de envíos) y, cuando exista, una sección en la landing. Habilita D-125 (recordatorio) y D-126 (cancelación en 1 clic). **No tocar la landing hasta que el feature exista:** hoy dice que el cliente confirma escribiendo por WhatsApp (verdadero); anunciar "automatizado" antes sería una promesa falsa. Estimado: 4-8 semanas; hacer después de los primeros 10 clientes, con demanda real y flujo de caja | 🟠 Alta | Abierta | 2026-10-15 (propuesta del usuario) |
| D-129 | **Cálculo de contraste WCAG duplicado.** `luminancia`/`contraste` están copiados en `lib/panel-tenant.ts` (panel Dovetail) y en `components/booking/color-negocio.ts` (páginas del negocio, mundo Dock); la mezcla con blanco y la validación `#RRGGBB` también. Que un módulo importe del otro acoplaría los mundos (el panel no debe depender de la página pública ni al revés). Arreglo: extraer `contraste`, `mezclarConBlanco` y `esHexValido` a `lib/color.ts`, funciones puras sin conocimiento de ningún mundo, y que ambos importen de ahí. **RESUELTA (2026-10-16, `eb9a30e`):** `lib/color.ts` exporta `contraste`, `mezclarConBlanco` y `esHexValido`; `lib/panel-tenant.ts` importa las tres y `color-negocio.ts` importa `contraste` y `esHexValido` (en `c5f4162`). Ninguno exporta ya su propia copia; las pruebas importan `contraste` de `@/lib/color` (`test-color-tenant-panel` 18/18, `test-color-negocio` 8/8) | 🟢 Baja | ✅ Resuelta | 2026-10-16 |
| D-130 | **"Ingresos por profesional" del dashboard suma las citas canceladas y no-show.** En `app/(dashboard)/dashboard/page.tsx`, "Ingresos Hoy" solo suma `completada`, `confirmada` y `en_silla`, pero el mapa `byProfesional` del gráfico recorre todas las citas del día sin filtrar estado: una cita cancelada infla los ingresos del profesional y el gráfico no cuadra con el indicador. Fix: aplicar al gráfico el mismo filtro de estados que a "Ingresos Hoy" (extraerlo a una constante compartida). Detectada al rediseñar los indicadores (Sesión 2 de D-57, `56f029d`) | 🟡 Media | Abierta | 2026-10-16 (Sesión 2 de D-57) |
| D-131 | **El estado `solo_pago` del sidebar (D-97) está verificado por código, no en navegador.** Probarlo exige un negocio con la suscripción vencida y sin días de gracia en desarrollo; Zebulum vence en 2028 y no se fuerzan datos sin OK | 🟢 Baja | Abierta | 2026-10-16 (Sesión 2 de D-57) |
| D-132 | **Invalidar las sesiones activas tras un cambio o reseteo de contraseña.** Hoy el JWT de NextAuth sigue válido hasta vencer aunque la contraseña cambie. Toca NextAuth o `lib/auth.ts` (límite duro): por ejemplo, una versión de credenciales en `Usuario` que el callback `jwt` compare. Implementar junto con el cambio y el reseteo de contraseña. **Sube a 🟠 Alta (2026-10-16, revisión de seguridad H1):** el JWT dura 30 días (`lib/auth.ts` no fija `maxAge`) y el reseteo del super-admin (D-134) no corta una cuenta comprometida. Fix propuesto: `Usuario.passwordChangedAt` + compararlo con `iat` en `requireSession`; toca schema, `lib/auth.ts` y `lib/tenant.ts` (requiere OK)  **Resuelta:** `Usuario.passwordChangedAt` (columna presente en producción), `authAt` en el JWT (`lib/auth.ts`) y `requireSession` rechaza sesiones anteriores al cambio (`lib/tenant.ts`); lo aplican el cambio de contraseña y el reseteo del super-admin. Prueba: `scripts/test-sesion-password.mts`| 🟠 Alta | ✅ Resuelta (verificado 2026-12-10) | 2026-10-16 (Sesión 2 de D-57) |
| D-133 | **`ImageUploader` y `HorariosFields` siguen en el estilo oscuro anterior.** Los comparten el panel del dueño (configuración, barberos) y el super-admin (`components/super-admin/panel.tsx`); por eso no se tocaron en la Sesión 2. Rediseñarlos cuando los dos paneles estén en Dovetail. **RESUELTA (2026-10-16, `f7c7067`):** borde `#6b6b6b` sobre el canvas, `PanelButton` para subir la imagen, interruptor en cornflower y selectores de hora con nombre accesible ("Abierto el lunes", "Apertura del lunes") | 🟢 Baja | ✅ Resuelta | 2026-10-16 |
| D-134 | **Resetear la contraseña del admin desde el super-admin.** `POST /api/super-admin/resetear-password` (rol releído de la DB, límite por IP y por usuario, contraseña de 16 caracteres con `crypto.randomBytes`, bcrypt 10, respuesta `no-store`, rastro `reset_password_admin` en el log sin la contraseña) + botón por fila, confirmación y diálogo con copiar y "Enviar por WhatsApp". **Pendiente:** (1) probar el ciclo completo con la sesión del super-admin (negocio de prueba → resetear → entrar con la nueva → la vieja falla → borrar) antes de commitearlo; (2) las sesiones abiertas del admin siguen vivas (D-132); (3) el enlace de WhatsApp lleva la contraseña en la URL y usa el número del negocio, que puede no ser el del admin (se avisa en el diálogo); (4) sin chequeo de `Origin` (hoy cubierto por `SameSite=Lax`; agregarlo exige confirmar el origen detrás del proxy de Railway) | 🟢 Baja | Abierta | 2026-10-16 (Sesión 3 de D-57) |
| D-135 | **PWA completa e instalable en Android y iPhone (base de D-136 a D-139).** Hoy existen `app/manifest.ts`, `public/sw.js`, `components/pwa-register.tsx`, `appleWebApp` en `app/layout.tsx` y el botón `InstalarApp` de la landing. ~~(1) `public/sw.js` borraba solo cachés `barberflow-` y las `citasrapidas-` viejas nunca se limpiaban~~ y ~~(2) página `/offline` de respaldo~~ ✅ 2026-12-09 (SW v3: limpia ambos prefijos, guarda `/offline` al instalarse, la muestra si no hay red ni copia, y ya no guarda respuestas con error; probado con build de producción y el servidor apagado). ~~`id` y `shortcuts` (Agenda, Clientes) en el manifest~~ ✅ 2026-12-09. Falta: (3) `screenshots` en el manifest (capturas reales de 1080×1920 y 1920×1080) para la ficha de instalación enriquecida de Chrome; ~~(4) splash screens de iOS (`apple-touch-startup-image`)~~ ✅ 2026-12-09 (12 tamaños de iPhone en `lib/pantallas-ios.ts`, dibujados por `app/splash/[pantalla]/route.tsx`; 404 para otros tamaños; iPad y horizontal sin cubrir) — las instrucciones "Compartir → Agregar a inicio" ya estaban en `InstalarApp`; (5) push en iPhone solo funciona con la PWA instalada (iOS 16.4+). Evaluar Serwist (`@serwist/next`) en lugar del SW escrito a mano: precache de los assets de cada build sin mantener la lista. Verificar con Lighthouse (PWA) y en un iPhone real | 🟡 Media | Abierta | 2026-12-09 |
| D-136 | **Modo sin conexión con cola de sincronización (panel del negocio).** Sin internet, el panel debe mostrar la última agenda, clientes, servicios y profesionales guardados, y dejar registrar cambios que se suben al volver la conexión. **Las citas y la reserva pública exigen internet siempre** (la disponibilidad y el candado de D-01 viven en el servidor): sin conexión, crear o mover una cita queda bloqueado con un aviso claro. Propuesta: (1) lectura offline: IndexedDB (Dexie) como copia local de lo que trae cada pantalla, cacheada por `negocioId` y borrada al cerrar sesión (multi-tenant, regla 1); (2) escritura offline solo para datos que no chocan entre sí (notas y datos del cliente, estado de una cita ya creada, p. ej. "completada"): cola en IndexedDB con un id único por operación (`clientMutationId`) para que reenviarla no duplique (misma idea que la idempotencia de los webhooks); (3) al reconectar, el SW o el evento `online` vacía la cola en orden; el servidor revalida sesión, tenant y estado (regla 3) y responde 409 si el registro cambió, y la UI muestra el conflicto en vez de pisarlo; (4) indicador visible "Sin conexión · N cambios pendientes". Background Sync no existe en Safari/iOS: el vaciado al abrir la app y con el evento `online` es obligatorio, no un extra. Riesgo: datos personales de clientes guardados en el dispositivo; avisarlo en la política de datos (D-47). **Opción A hecha (2026-12-09), solo lectura:** `lib/panel-offline.ts` guarda `/agenda` y `/clientes` con sus JS y CSS en la caché `citasrapidas-panel` al entrar al panel y al volver la red (`components/dashboard/aviso-sin-conexion.tsx`, que además muestra el aviso "Sin conexión"); cerrar sesión (`cerrarSesion()` en los 3 botones) y abrir `/login` con red la borran; `public/sw.js` v4 ya no guarda páginas del panel en su caché general (antes quedaban tras cerrar sesión); sin red, cambiar el estado de una cita avisa y no envía. Probado con build de producción y una cuenta temporal en desarrollo (servidor apagado: agenda y clientes abren con la cita, servicios muestra "Sin conexión", el cambio de estado se bloquea; al salir, la copia se borra). **Falta (opción B):** IndexedDB, cola de cambios con `clientMutationId`, conflictos 409, más pantallas; y los chunks viejos se acumulan en `citasrapidas-panel` hasta la siguiente versión del SW | 🟡 Media | Abierta | 2026-12-09 |
| D-137 | **App Android (APK/AAB) a partir de la PWA.** Empaquetar como Trusted Web Activity con Bubblewrap o PWABuilder: la app es la misma PWA a pantalla completa, sin reescribir código, y se actualiza sola con cada deploy. Requiere D-135 lista, un dominio propio estable (no conviene atar la app a `*.vercel.app`), `/.well-known/assetlinks.json` con la huella SHA-256 de la llave de firma y guardar esa llave fuera del repo (si se pierde, no se puede actualizar la app). APK para instalar directo desde la web; AAB si se publica en Google Play (cuenta de desarrollador, pago único de USD 25, política de privacidad pública). Capacitor solo si algún día hace falta una API nativa que la web no da. **Hecho (2026-12-09):** `android/twa-manifest.json` (paquete `co.citasrapidas.app`) + Bubblewrap → APK y AAB firmados (1 MB) con la llave de `C:/Users/jball/citas-rapidas-firma/` (fuera del repo; si se pierde no se puede actualizar la app); `public/.well-known/assetlinks.json` lleva su huella SHA-256 para abrir sin barra del navegador. **Publicado (2026-12-09)** en el Release v1.0.0 de GitHub (`CitasRapidas.apk`, enlazado desde la landing). **1.0.1 (2026-12-10):** logo nuevo, versionCode 2, misma llave (huella verificada contra assetlinks). **Falta:** probarlo en un Android real, Play Store (cuenta USD 25) | 🟢 Baja | Abierta | 2026-12-09 |
| D-138 | **Versión de escritorio (Windows) descargable.** Opción recomendada: la misma PWA instalada desde Chrome/Edge (ya funciona como ventana propia y entra al menú Inicio, sin instalador). Si se exige un `.exe`/`.msi`: Tauri 2 (instalador de ~5–10 MB, usa WebView2 de Windows) cargando la URL de producción, mejor que Electron (~100 MB+). Pendiente: firma de código (sin certificado, SmartScreen muestra "Windows protegió su PC"), actualización automática del instalador, y decidir si apunta a la URL en línea (recomendado: un solo código, el offline lo da D-136) o empaqueta el frontend. Alternativa sin instalador propio: publicar la PWA en Microsoft Store con PWABuilder. **Hecho (2026-12-09):** `desktop/` (Electron) → instalador NSIS `CitasRapidas-Setup-1.0.0.exe` (121 MB) con `npm run dist`; sale en `%USERPROFILE%/citas-rapidas-instaladores` porque dentro de `C:/xampp` falla el paso del desinstalador. **Publicado (2026-12-09)** en el Release v1.0.0 (`CitasRapidas-Setup.exe`, enlazado desde la landing). **1.0.1 (2026-12-10):** instalador con el logo nuevo en el Release 1.0.1. **Falta:** firma de código (sin ella Windows muestra SmartScreen) y actualización automática | 🟢 Baja | Abierta | 2026-12-09 |
| D-139 | **Acuerdo de licencia (EULA) al instalar.** Redactar la licencia de uso del software (titularidad, uso permitido, prohibiciones, limitación de responsabilidad, ley colombiana) y mostrarla: en el instalador de Windows (Tauri/WiX la muestra antes de instalar), y en APK y PWA como pantalla de aceptación en el primer inicio de sesión, con la constancia guardada en la DB (fecha y versión, igual que `consentimientoDatosAt` y `politicaDatosVersion` de D-47); un cambio de versión vuelve a pedir la aceptación. Para Google Play se enlaza desde la ficha. Debe ser coherente con `/terminos` y `/privacidad` y pasar revisión legal antes de publicarse. **Hecho en escritorio (2026-12-09):** `desktop/LICENCIA.txt` se muestra y se acepta en el instalador. **Falta:** revisión legal, guardar la aceptación en la DB y mostrarla en el APK (fuera de Play, Android no tiene paso de instalación propio) | 🟢 Baja | Abierta | 2026-12-09 |
| D-140 | **Foto de portada, eslogan y fotos por servicio en la página pública del negocio (`/c/[slug]`).** Hoy la portada usa el color del negocio (commit `5cc25bf`). Alcance: (1) migración con campos opcionales `Negocio.portadaUrl`, `Negocio.eslogan` y `Servicio.fotoUrl` (RLS y OK del usuario para producción); (2) campos en Configuración y Servicios con `ImageUploader` + `/api/upload` (ver D-133, estilo oscuro) e indicación "foto horizontal, mínimo 1200 px"; (3) en la portada, foto de fondo con degradado oscuro abajo para que el nombre y el chip de horario se lean en blanco con cualquier foto; si no hay portada, queda el color como hoy; (4) probar fotos claras, oscuras y verticales en celular y escritorio. Sin reseñas ni calificaciones hasta que existan reseñas reales. Estimado: unas 2 h. Decisión del usuario: después de la presentación SENA | 🟡 Media | Abierta | 2026-12-10 (propuesta del usuario) |
| D-78 | **Un pago aprobado con monto incorrecto o referencia desconocida no deja rastro en la DB.** `aplicarTransaccionWompi()` devuelve `monto_invalido` / `referencia_desconocida` antes de crear el `Pago`; el webhook responde 200 y solo queda un `console.error`. Si pasa, el dinero se cobró y no hay registro para conciliar. Solución: guardar el `Pago` igual, sin activar nada. **RESUELTA (2026-10-14, Fase 11), para `monto_invalido`:** se guarda un `Pago` con estado `MONTO_INVALIDO` (constante `ESTADO_PAGO_MONTO_INVALIDO`), `metodo: "wompi"` (el enum `MetodoPago` no admite `CARD`/`PSE`; el método real queda en el `payload`), sin activar la suscripción; un evento repetido se ignora por el `wompiEventId` único. En la pantalla de suscripción se muestra "En revisión". `referencia_desconocida` sigue sin rastro: pasa a **D-105** | 🟢 Baja | ✅ Resuelta | 2026-10-14 |
| D-79 | **Una anulación posterior (`VOIDED`) no quita los días.** Si Wompi anula una transacción ya aprobada, se guarda el `Pago` VOIDED pero la suscripción sigue `activa` y `Negocio.fechaVencimiento` no retrocede. Raro en Nequi y tarjeta. Decidir si se revierte el periodo o se maneja a mano. **Comportamiento actual (verificado 2026-10-14):** el bloque `tx.status !== "APPROVED"` de `aplicarTransaccionWompi()` solo cancela la suscripción si estaba `pendiente`; un VOIDED sobre una `activa` guarda el `Pago` y devuelve `"registrado"`, sin tocar estados ni días. **Fix propuesto (aprobado como dirección por el usuario; no aplicado, toca `lib/suscripciones.ts`):** al activar un pago APPROVED, guardar en el `payload` del `Pago` la `fechaVencimientoPrevia` del negocio; al recibir VOIDED de esa transacción, restaurar esa fecha en `Negocio.fechaVencimiento` y **no** cambiar `Suscripcion.estado` (el historial queda intacto). Pendientes antes de aplicarlo: (a) el caso de renovaciones posteriores al pago anulado (restaurar la fecha previa borraría también esos periodos); (b) probarlo con Wompi en sandbox junto con el usuario, porque VOIDED solo aparece en anulaciones o disputas. **Rechazado por ahora** (2026-10-14): es raro y se prefiere manejarlo a mano | 🟢 Baja | Abierta | Detectada 2026-10-14 (revisión de código de 7.2–7.4) |
| D-73 | **Borde de los inputs con contraste 1,4 : 1 contra el fondo.** El token `--input` (gris 18 %, `app/globals.css`) no llega al 3 : 1 que pide WCAG 1.4.11 para el borde de un control. Detalle y alternativas en `docs/DESIGN.md` §9. Requiere decisión de diseño del usuario (cambia el aspecto de todos los formularios) **RESUELTA (2026-10-16):** en el panel del dueño todos los campos usan `PanelInput` con borde `--pd-border-input` `#6b6b6b` (3,72:1 sobre el canvas, 3,13:1 sobre tarjeta): configuración (`ee91d34`), servicios (`5999427`), barberos (`aeacfc9`) y búsqueda de clientes (`3241969`). Quedan con el borde viejo los componentes compartidos con el super-admin (D-133) y las rutas fuera del panel | 🟡 Media | ✅ Resuelta | 2026-10-16 |

---

## 4. Detalle de deudas Críticas, Altas, Medias y Bajas

> Incluye resueltas recientes con contexto histórico (D-39, D-53, D-54) y las abiertas.

### 🔴 Críticas

#### D-114 — Next.js 14 sin parches de seguridad (abierta)

**Detectada:** 2026-10-14 con `npm audit` al instalar `@vercel/analytics` (no la introdujo esa instalación).

**Situación:** `next` 14.2.35 es la última versión de la línea 14 y tiene 23 avisos abiertos; ninguno tiene parche en 14.x. Todos se corrigen en `next` ≥ 15.5.24.

**Los que más pesan:**
- Crítico — RCE en el optimizador de imágenes cuando hay archivos AVIF (GHSA-2xp9-vwfh-vxw4). Agravado por D-101 (`remotePatterns` con `hostname: "**"`).
- Crítico — RCE en servidores Windows (GHSA-p293-qw3h-jr36). Producción en Vercel no es Windows, pero **el servidor de desarrollo sí**, y queda expuesto a internet mientras el túnel de ngrok está abierto.
- Altos — DoS en Server Components y Server Actions, SSRF en Server Actions y en rewrites.

**Opciones:**
- **A — Migrar a Next 15.5.24+ (recomendada antes del deploy):** salto mayor; cambia APIs (`params`/`searchParams` y `cookies()`/`headers()` pasan a ser asíncronos, React 19, caché por defecto). Sesión dedicada, con las pruebas automáticas como red; revisar compatibilidad de NextAuth 4 y del resto de dependencias.
- **B — Mitigar mientras tanto:** cerrar D-101 (lista de dominios de imágenes), mantener el túnel de ngrok apagado salvo durante pruebas de Wompi, no usar AVIF. No elimina el resto de los avisos.

**Requiere OK del usuario:** `npm install` de una versión mayor (límite duro 12).

**Mitigación activa (decisión del usuario, 2026-10-14):**
- D-101 cerrado: dominios del optimizador de imágenes acotados.
- ngrok apagado excepto durante las pruebas de Wompi.
- Producción en Vercel (Linux), no Windows.
- Migración a Next 15.5.24+ agendada para una sesión dedicada antes del deploy real.
- **NO deployar** en Next 14.2.35 sin estas mitigaciones.
- Estimación de la migración: 4-8 h, con riesgo real. Las pruebas automáticas sirven de red de seguridad.
- Verificar la compatibilidad de NextAuth 4 durante la migración.

**Impacto de las 2 RCE:**
- RCE en el optimizador de imágenes: neutralizada por D-101 (cerrado el 2026-10-14) para orígenes remotos; las imágenes locales solo entran como JPG, PNG o WebP (D-94).
- RCE en servidor Windows: producción no corre en Windows; en desarrollo se neutraliza apagando ngrok.
- Los demás avisos (DoS en Server Components y Server Actions, SSRF, envenenamiento de caché) siguen abiertos hasta la migración.


**D-40 — RESUELTA el 2026-10-08 (`ad5a334`).** Se eliminó el `useState` con la 
password conocida y el input manual de `components/super-admin/panel.tsx`. Ahora 
`lib/utils.ts` exporta `generarPassword()` (16 chars, alfabeto sin 
`0/O/1/l/I/+/=`); `route.ts` la usa al crear el negocio y devuelve 
`{ negocio, adminPassword }`; el panel la muestra en modal (con `DialogClose` 
para cerrar limpio) y recarga la tabla al cerrar. **Negocios ya creados 
conservan la password vieja → cubierto por D-41.**

**D-41 — RESUELTA el 2026-10-08 (`eb0c01d`).** Rotación de passwords en la 
DB. Rotadas **solo las 2 cuentas reales**: `owner@barberflow.com` (super_admin) 
y `admin@zebulum.com` (admin_negocio). Fantasmas `super@barberflow.com` y 
`admin@vikingo.com` **no existen en la DB** (verificado). **Bug aparente durante 
el cierre:** los intentos iniciales fallaban con `bcrypt.compare: false` por 
**autofill del navegador**, que rellenaba con la password vieja — no por 
problema real de hash. Ver §6.5.

**D-53 (✅ Resuelta el 2026-10-08) — Credenciales demo en el README.** 
`README.md:26-30` exponía el correo del admin demo, el del super admin y 2 
passwords de 6 dígitos, más el slug del tenant demo. **Fix aplicado 
(Opción C-2):** se eliminó la sección completa y se reemplazó por un hint de 
2 líneas sin credenciales, que redirige a `prisma/seed.ts` y advierte contra 
documentar credenciales en el README.

**Hallazgo del auditor:** las credenciales que el README publicaba **eran 
incorrectas** — no coincidían ni con el seed ni con la DB real (el correo del 
admin no existía, y la password de 6 dígitos no correspondía: el seed usa 9). 
O sea: la sección filtraba el correo del super admin **y** no servía para 
entrar. Se verificó que el seed imprime las cuentas en consola 
(`prisma/seed.ts:169-170`), por lo que el hint conserva el valor de 
onboarding. **La credencial sigue en el historial de git → D-41 es el remedio 
real.** El resto de obsolescencias del README quedan en **D-55**.

**D-39 (✅ Resuelta el 2026-10-08 · `1847864`) — detalle del cierre.** Se 
eliminó el bloque `app/login/page.tsx:105-110` (comentario `{/* Demo hint */}` 
+ `<div>` con las 2 credenciales) y se limpiaron los `useState` iniciales de 
las líneas 13-14, que **prellenaban el formulario** con el correo del admin 
demo `[REDACTED]` y la password. Ese prellenado **no estaba documentado en la 
deuda original** y es la parte importante del cierre: el login ya no nace con 
credenciales cargadas. Verificación: las búsquedas de los correos demo, la 
marca y la password dieron **0 coincidencias** en el archivo. **La credencial 
sigue en el historial de git → D-41 es el remedio real.** Ver también D-53.

**D-40 — Password por defecto en el panel.** El formulario de alta de 
negocios nace con una contraseña conocida y compartida 
(`components/super-admin/panel.tsx:41,73`, 13 caracteres). *Solución:* 
generar una contraseña aleatoria por negocio, mostrarla una sola vez y 
exigir cambio en el primer login. Revisar también `prisma/seed.ts` (D-08).

**D-41 — Password documentada en el CHANGELOG.** La cuenta admin de 
Zebulum (correo `[REDACTED]`) tiene una contraseña débil escrita en el 
CHANGELOG (commit `516f9df`) y repetida en el seed. Aunque se edite el 
archivo, **seguirá en el historial de git**: la solución real es **rotar 
la contraseña en la DB**; retirarla de los documentos es complementario. 
Además, la cuenta del super admin (correo `[REDACTED]`) tiene un password 
desconocido: resetearlo o eliminarlo antes de producción. Verificar que el 
repo sea privado. **Cuentas a rotar:** las cuentas admin/super documentadas 
en D-08/D-39 (y en D-53, ya resuelta el 2026-10-08 — **las cuentas siguen 
pendientes de rotar**), más las que cree `seed.ts` (ver D-08). Los correos se 
verifican contra la DB, no se listan aquí (ver D-54).

*Nota histórica:* este bloque atribuye la contraseña al CHANGELOG (commit 
`516f9df`) y la da por "repetida en el seed". Verificado el 2026-10-08: 
`prisma/seed.ts:169-170` imprime su **propia** credencial por consola; el 
seed **no reutiliza el valor del CHANGELOG**. Se conserva la nota por valor 
histórico, sin afirmar equivalencia entre ambos valores.

### 🟠 Altas

**D-01 — RESUELTA el 2026-10-13 (Fase 4.7).** Reproducida con 
`scripts/test-booking-race.mts`: antes del fix, 4 reservas simultáneas al mismo 
horario se aceptaban las 4, y 4 más repartidas entre 11:00 y 11:15 también 
(8 citas, 6 pares solapados). Fix en `POST /api/citas`: transacción con 
`pg_advisory_xact_lock(hashtext('cita:<profesionalId>:<fecha>'))`, relectura de 
choques con el candado tomado (`getBusyIntervals` acepta el cliente de la 
transacción) y recién ahí alta de cliente y cita. Después del fix: 1 aceptada y 
3 con 409 en cada grupo, 0 solapes. El candado se libera al terminar la 
transacción; funciona con el pooler en modo transacción. **Resto aceptado:** 
`PATCH /api/citas/[id]` no revisa choques al reactivar una cita cancelada sobre 
un horario que se volvió a ocupar. **Nota:** el índice único 
`(profesionalId, fecha, slotKey)` sigue sin uso (el endpoint no llena 
`slotKey`); solo cubriría la misma hora de inicio, no solapes. **Correr 
`npx tsx scripts/test-booking-race.mts` después de tocar la reserva.**

**D-01 — Carrera en la reserva (descripción original).** El guard actual recalcula colisiones en 
el POST, pero dos POST simultáneos pueden pasar ambos el chequeo. 
*Solución:* transacción con bloqueo (por ejemplo `SELECT … FOR UPDATE` 
sobre el profesional) en la Fase 4. **PostgreSQL** permite mejor 
implementación con `SELECT ... FOR UPDATE` + isolation level (mejora con 
D-52).

**D-12 — Landing con horarios hardcoded.** Muestra datos falsos a 
clientes reales. Arreglar antes de cualquier piloto.

**D-15 — Uploads en disco local.** No sobreviven a un redeploy ni a 
serverless. Migrar a storage externo antes de la Fase 8. **Supabase ofrece 
Storage**; evaluar como alternativa a Cloudinary/R2/S3 junto con D-52.

**D-24 / D-34 / D-35 / D-48 — Migraciones y deploy (absorberse en D-52).** 
La DB de producción se crea desde cero en Linux, y hoy `migrate deploy` 
falla en una base vacía (`20260925_fase6_1_rename`) y las mayúsculas de 
tablas no se han probado en Linux. *Solución definitiva:* migrar a 
PostgreSQL en Supabase (D-52) y generar un nuevo baseline.

**D-42 — RESUELTA el 2026-10-13 (Fase 4.6).** `scripts/test-tenant-isolation.mts` 
crea dos negocios temporales (A y B, slug `test-iso-…`, cuentas con password 
aleatoria generada en el script), inicia sesión por HTTP como admin de A y 
ejecuta 30 casos: 1 sin sesión (401), 17 ataques contra datos de B (lecturas y 
altas → 403; edición/borrado con ids de B → 404; vincular servicios de B → 400; 
disponibilidad cruzada → 404; super-admin → 403), 6 controles sobre datos propios 
(200) y 6 comprobaciones en la DB de que B quedó intacto. Borra todo al terminar. 
Resultado del 2026-10-13: 30/30. **Correrla después de tocar cualquier endpoint:** 
`npm run dev` en otra terminal y `npx tsx scripts/test-tenant-isolation.mts`. 
**No cubre:** `/api/upload` y `/api/horarios` (usan solo el negocio de la sesión, 
no aceptan `negocioId` del cliente), ni el rol `profesional`.

**D-42 — Sin tests con un 2º tenant (descripción original).** El aislamiento multi-tenant solo se 
ha verificado leyendo código. *Solución:* crear un tenant B en una DB de 
pruebas y escribir pruebas de acceso cruzado por endpoint sensible.

**D-44 — RESUELTA el 2026-10-13 (Fase 4.1, `1e471a1`).** `requireSession()` 
(`lib/tenant.ts`) relee el usuario por id en cada request: `rol`, `negocioId` y 
`negocioSlug` salen de la DB, no del JWT; 401 si el usuario no existe o está 
inactivo, 403 si el negocio está inactivo. Hallazgos extra cerrados en el mismo 
fix: (a) `authorize()` traía `activo` pero no lo revisaba — una cuenta 
desactivada podía volver a loguearse; (b) 3 lecturas de sesión por fuera de 
`requireSession()` (`lib/dashboard.ts`, página y route de super-admin) ahora 
pasan por `getSessionOrNull()`; (c) bucle `/login` ↔ `/dashboard` con sesión 
inválida (el middleware solo ve el JWT): las páginas redirigen a 
`/login?sesion=expirada` y el middleware borra la cookie. Verificado en 
navegador: desactivar cuenta → cae al login sin bucle; login rechazado; 
reactivar → entra; sesión previa a la migración → cae al login. Costo: 1 
consulta extra por request autenticado (sin caché). **No incluye** el bloqueo 
por suscripción vencida: eso es Fase 7.4 (`requireSuscripcionActiva`).

**D-44 — `requireSession()` y el estado en DB (descripción original).** Verificar si relee 
`usuario.activo`, `negocio.activo` y la suscripción desde la DB; si solo 
confía en el JWT, un negocio suspendido sigue operando hasta que el token 
expire. **Bloquea la Fase 7.4.**

**D-45 — RESUELTA el 2026-10-13 (Fase 4.2, `4ea0797`).** Opción elegida: contador 
en una tabla de Supabase (`RateLimit`, migración `2_rate_limit` con RLS), sin 
dependencias nuevas. `lib/rate-limit.ts` exporta `checkRateLimit` (ventana fija, 
una sola sentencia atómica `INSERT ... ON CONFLICT`; fail-open con log si la DB 
falla), `getClientIp` y `rateLimitResponse`. Límites: login 10 / 15 min por IP y 
por email (dentro de `authorize()`, porque el middleware corre en edge y no puede 
usar Prisma); `POST /api/citas` 30 / hora; `GET /api/disponibilidad` 120 / min. 
**Costos aceptados:** (a) limitar por email permite que un tercero bloquee el 
login de una cuenta 15 min con 10 intentos; (b) la IP sale de `x-forwarded-for`, 
confiable solo detrás del proxy de la plataforma; (c) una escritura extra por 
request protegido (ver D-67). **Fuera de alcance:** `/api/negocios/[slug]` 
(→ D-65). **Fix relacionado (`a858bda`):** negocios en `pausada`, `suspendida` 
o `cancelada` no pueden loguearse ni mantener sesiones abiertas (ver §6.11).

**D-45 — Rate limiting (descripción original).** Login, reservas públicas y tracking sin límite. 
En serverless, el límite en memoria no sirve: usar Redis o la DB. 
**Supabase** tiene rate limiting nativo que puede simplificar esto.

**D-47 — Ley 1581 (datos personales).** Casilla de consentimiento en el 
wizard, política de tratamiento de datos y términos para los negocios (el 
negocio es responsable de los datos de sus clientes; la plataforma actúa 
como encargada). No es asesoría legal: revisar con un profesional.

**D-52 — RESUELTA el 2026-10-13 (Fase 7.0).** Provider `postgresql` + `directUrl`; 
baseline `0_init_postgres` (sin cambios de tipos); migración `1_enable_rls` (RLS 
sin policies en las 14 tablas); configuración base migrada con 
`scripts/migrate-mariadb-to-supabase.mjs` (ids regenerados como uuid → cierra 
D-62; passwords rotadas; clientes y citas de prueba descartados). Cambio de 
comportamiento atendido: búsqueda de clientes con `mode: "insensitive"`. 
Pendiente relacionado: el slug ahora distingue mayúsculas (ver D-07). El plan 
original se conserva abajo como referencia.

**D-52 — Migración a Supabase/PostgreSQL (plan original).** 

**Motivación:** La base de datos local MariaDB (XAMPP) impide un 
despliegue limpio y presenta problemas de compatibilidad (case-sensitivity 
en Linux, `migrate dev` fallido). Migrar a PostgreSQL en Supabase resuelve 
de forma definitiva las deudas **D-23, D-24, D-25, D-34, D-35, D-48, 
D-51** y prepara el proyecto para producción en un entorno gestionado.

**Arquitectura de la migración:**

1. **Preparación:** Crear proyecto en Supabase (plan Free). Obtener 
   `DATABASE_URL` (pooled, puerto 6543) y `DIRECT_URL` (directo, puerto 
   5432). Backup fresco de MariaDB.

2. **Adaptación del schema Prisma:**
   - `provider = "postgresql"` en `datasource`
   - Añadir `directUrl = env("DIRECT_URL")` para migraciones
   - Revisar tipos: `@db.Text` → `String` (opcional), `@db.VarChar(191)` → 
     `String` (opcional), `@db.Decimal(10,2)` se mantiene
   - Añadir `@db.Timestamptz(3)` para fechas (mejor que `DateTime` puro)

3. **Generación de nuevo baseline:**
   ```
   npx prisma migrate diff --from-empty --to-schema-datamodel prisma/schema.prisma \
     --script --output prisma/migrations/0_init/migration.sql
   npx prisma migrate resolve --applied 0_init
   npx prisma migrate deploy
   ```
   Marcar todas las migraciones viejas como obsoletas en un branch 
   separado.

4. **Migración de datos:**
   - La DB actual está prácticamente vacía (1 negocio: Zebulum-Barber)
   - Re-crear el negocio con un seed limpio (sin credenciales fijas — 
     ver D-08, D-41)
   - No hace falta `pgloader` para producción

5. **Ajustes de código:**
   - `.env` y `.env.example`: reemplazar `DATABASE_URL` con las URLs de 
     Supabase
   - Nuevo flujo de migraciones (ver sección 6)
   - Documentar que RLS de Supabase NO aplica a Prisma (conecta como 
     `postgres`): el aislamiento multi-tenant debe seguir siendo a nivel 
     de aplicación (§5 CONSTITUTION)

**Riesgos:**
- Fuga de datos durante la migración: mitigado (DB vacía)
- Cambio de comportamiento de tipos: verificar con `tsc --noEmit`
- Supabase Free tier: 500 MB de DB, 2 GB de transferencia/mes. Suficiente 
  para piloto, upgradear al crecer

**Dependencias:** Ninguna. Se ejecuta pre-Fase 8. Aprovecha que no hay 
clientes reales.

**Estimado:** 1 sesión (setup + migración) + 0.5 sesión (ajustes de código).

**D-56 — Landing pública rediseñada + CTA directorio.**

**Problema actual:**
- La landing pública no comunica el producto de forma profesional.
- El CTA "Ver demo" hardcodea `/c/Zebulum-Barber` (`app/page.tsx:17`, D-26) → si el tenant no existe, da 404.
- No hay forma para un visitante **sin link directo** de encontrar un negocio para reservar.

**Objetivo estructural:**
Reemplazar `app/page.tsx` siguiendo la **estructura** del mockup que el usuario proveyó (orden de secciones, jerarquía, flujo). El **diseño visual completo se define en sesión aparte con Claude Pro + repo ECC + cooperación del usuario** — no está predefinido en esta deuda.

**Secciones del mockup (solo estructura):**
1. Header con logo, nav, CTA principal
2. Hero con título, subtítulo, CTA y stats numéricas
3. Widget de reserva embebido (formulario funcional)
4. "Para Negocios" (beneficios)
5. "Cómo Funciona" (pasos + snippet técnico)
6. "Multipropósito" (nichos soportados)
7. "Descargar" (APK + PWA iOS)
8. "Sobre Nosotros" (storytelling + credenciales)
9. Footer con CTA final

**Alcance funcional:**
- **CTA "SACAR CITAS AHORA"** (header + hero + footer):
  - Si el visitante llegó por link directo (`/c/[slug]`) → wizard del negocio
  - Si no → nueva ruta `/negocios` (directorio público)
- **Nueva ruta `app/negocios/page.tsx`** (hoy no existe):
  - Lista de negocios con `activo = true` y suscripción activa
  - Card por negocio: logo, nombre, nicho (labels de `lib/nicho.ts`), ciudad si está
  - Cada card linkea a `/c/[slug]`
  - Paginación o "load more" si supera N (definir N)
  - SEO metadata
- **Widget de reserva del hero:** conectado a endpoints reales:
  - `GET /api/negocios` (nuevo endpoint público) o `server component` con Prisma directo
  - `pickAnyProfesional` + `computeFreeSlots` para horarios disponibles
  - Al confirmar: redirige a `/c/[slug]/reservar` prellenado
- **Eliminar** el CTA hardcoded `/c/Zebulum-Barber` (`app/page.tsx:17`) → cierra D-26 de paso
- **SEO metadata completa** en `app/page.tsx` y `app/negocios/page.tsx` (title, description, OG, canonical)

**Riesgos:**
- SEO: la landing es la página más vista → metadata + Lighthouse > 90
- Performance: LCP < 2.5s, lazy load de imágenes
- Accesibilidad: WCAG AA (contraste, focus, aria-labels) — el diseño visual lo validará
- Alcance visual: definir un "Definition of Done" con el usuario antes de empezar

**Estimado:** 2 sesiones con Claude Pro
**Dependencia:** ninguna (puede hacerse antes de D-57)

**D-59 — Centro de Ayuda (Ayuda + Guías + Soporte).**

**Contexto:**
Con precio bajo + política de "precio fundador" para los primeros 20 clientes, 
el soporte humano se convierte en el mayor riesgo de margen. Sin autoservicio, 
cada consulta básica consume tiempo del fundador que no se recupera. Con 20 
clientes × ~3 consultas/semana × ~5 min cada una = ~5 horas/semana solo en 
soporte. Eso mata el margen con precio bajo.

**Modelo de embudo escalonado (referencia: Facebook, Google, Shopify):**

```
┌──────────────────────────────────────┐
│ Nivel 1: Preguntas frecuentes (FAQ)  │  ← ~80% de casos resueltos
│ Búsqueda + respuestas cortas +       │
│ videos de 30-60 seg                  │
├──────────────────────────────────────┤
│ Nivel 2: Guías paso a paso            │  ← ~15% de casos
│ Documentación navegable con capturas │
├──────────────────────────────────────┤
│ Nivel 3: Contactar soporte            │  ← ~5% de casos
│ WhatsApp con horario comercial        │
└──────────────────────────────────────┘
```

**Objetivo:**

**Parte A — Preguntas frecuentes (Ayuda):**
- Búsqueda por palabra clave
- Respuestas cortas + videos de 30-60 seg
- Ejemplos: "¿Cómo cambio mi horario?", "¿Cómo agrego un servicio?", 
  "¿Mis clientes pueden cancelar?", "¿Cómo funciona el recordatorio de 
  WhatsApp?", "¿Qué pasa si no pago un mes?", "¿Puedo exportar mis datos?"
- Arranque: 10 preguntas más probables; ampliar con feedback real

**Parte B — Guías paso a paso:**
- Documentación navegable para el dueño (NO técnica)
- Secciones: Configuración inicial, Agenda, Clientes, Servicios y 
  profesionales, Reportes básicos
- Capturas de pantalla actualizadas
- Formato: web navegable + guía descargable PDF corta

**Parte C — Contactar soporte:**
- Botón "No encontré respuesta → Contactar soporte" desde el FAQ
- Canal único: WhatsApp dedicado con horario comercial (L-V 9am-6pm Colombia)
- Respuestas rápidas predefinidas (plantillas WhatsApp Business)
- Derivación a FAQ cuando la consulta es respondible por autoservicio
- **NO ofrecer 24/7.** No escala con precio bajo.

**Ubicación en el producto:**
- Botón `? Ayuda` en el dashboard del negocio (esquina superior derecha)
- Página `/ayuda` accesible también desde el footer público

**Riesgos:**
- Documentación desactualizada → mantener tan cerca del producto que actualizar 
  sea trivial (revisar en cada release)
- FAQ vacío al principio → arrancar con las 10 preguntas más probables
- Soporte fuera de horario → dejar claro en footer + bienvenida

**Estimado:** 2 sesiones
- Sesión 1: FAQ + Guías (parte A + B)
- Sesión 2: Canal + plantillas + proceso (parte C)

**Dependencia:** D-56 (landing debe existir para agregar sección de FAQ)
**Cuándo ejecutar:** antes de vender los primeros 20 negocios

### 🟡 Medias

**D-46 — Wompi en sandbox.** Confirmar cada punto contra la documentación 
vigente de Wompi:
- Checkout con firma de integridad calculada en el servidor; monto y 
  referencia salen del servidor, no del cliente.
- El secreto de integridad ya está en el `.env` local; falta agregarlo al 
  `.env.example` (el archivo existe en el repo).
- Webhook: validar el checksum con el secreto de eventos y responder 
  rápido.
- Idempotencia: referencia única en `Pago`; el mismo evento dos veces no 
  extiende la suscripción dos veces.
- Re-consultar la transacción a la API de Wompi antes de activar o 
  extender.
- Manejar APPROVED, DECLINED, VOIDED, ERROR y PENDING.
- Decidir cobro manual mensual vs. cobro automático (tokenización + cron).
- Período de gracia y avisos antes de suspender.
- **Eliminar `NEXT_PUBLIC_WOMPI_CHECKOUT_URL`** de `.env` y 
  `.env.example` cuando Fase 7.2 implemente el checkout firmado (el link 
  estático actual no protege el monto).

**D-03 — Bug B.** Normalizar la forma del error (string o `fieldErrors`) 
en los 6 endpoints y en los 2 componentes que lo renderizan.

**D-08 — Seed.** Alinearlo con la DB real o generalizarlo, sin 
credenciales fijas (ver D-41). **Además:** el seed no debe ejecutarse en 
producción.

**D-25 — Criterio ante `finished_at = NULL`.** Antes de elegir, verificar 
con `SHOW COLUMNS` (o el equivalente del DDL): si el cambio **está 
aplicado** → `migrate resolve --applied <nombre>`; solo si quedó a medias o 
se revirtió a propósito → `resolve --rolled-back`. `resolve --applied` no 
actualiza la fila fallida: inserta una nueva, y hay que limpiar las filas 
sobrantes junto con D-23.

**D-49 — RESUELTA el 2026-10-13 (Fase 4.4, `e6eb729`).** La auditoría encontró más 
que defensa en profundidad: **`PATCH /api/profesionales` permitía escritura entre 
negocios.** Validaba que el `negocioId` del body fuera el del usuario, pero 
actualizaba el profesional solo por `id`, sin comprobar que ese registro fuera 
de ese negocio. Además `POST`/`PATCH` aceptaban `servicioIds` de otros negocios. 
D-43 no lo detectó porque buscaba el patrón de spread condicional; **este es 
otro patrón: validar el `negocioId` que manda el cliente en vez del `negocioId` 
del registro.** Fix: lectura previa con `{ id, negocioId }` + 404; validación de 
`servicioIds` contra el negocio; y `where: { id, negocioId }` en todos los 
`update`/`delete` de profesionales, servicios y citas (Prisma 5 lo admite en 
`update`/`delete`, sin `updateMany` ni romper `include`). Verificado con un 
`PATCH` cruzado real desde la sesión del segundo negocio: 404 y el registro 
intacto. Hallazgos derivados: D-68, D-69, D-70.

**D-49 — Defensa en profundidad (descripción original).** `update`/`delete` con `negocioId` en el 
`where` (`updateMany`/`deleteMany`), como ya se hace en el borrado de 
servicios. Nota: `updateMany` puede romper `include`; validar `negocioId` 
antes del `update` como alternativa.

**D-50 — Zona horaria.** Guardar en UTC y mostrar en America/Bogota; 
verificar cómo se manejan hoy las fechas con la DB y las librerías. 
**PostgreSQL** maneja `TIMESTAMPTZ` nativo (mejora con D-52).

**D-51 — MariaDB 10.4.** Usar una versión con soporte en producción y 
usuario de DB dedicado con privilegios mínimos. **Obsoleta con D-52.**

**D-57 — Mejoras visuales integrales con Claude Pro + ECC.**

**Contexto:**
El mockup que el usuario proveyó para D-56 define un **estándar de calidad visual** que el resto del software no tiene hoy. El dashboard, la agenda y el panel super-admin son funcionales pero no están al mismo nivel de pulido.

**Objetivo:**
Aplicar el design system resultante de D-56 al resto del software:

**Bloque 1 — Dashboard del negocio (rutas en `app/(dashboard)/*`; componentes en `components/dashboard/*`):**
- `agenda-calendar.tsx` / vista lista: rediseño
- `kpi-grid.tsx`: jerarquía visual clara
- `sidebar.tsx` + `shell.tsx`: navegación con estado activo claro
- `config-form.tsx`, `horarios-editor.tsx`: consistencia visual

**Bloque 2 — Panel super-admin (ruta en `app/(superadmin)/super-admin/page.tsx`; componente en `components/super-admin/panel.tsx`):**
- `panel.tsx`: tabla de negocios con filtros, búsqueda, acciones agrupadas
- Vista de detalle por negocio (nueva si no existe)
- Wizard de alta (nueva si no existe)

**Bloque 3 — Design tokens:**
- Definir palette / spacing / typography tokens compartidos
- Documentar en `docs/DESIGN.md` (nuevo archivo)
- Aplicar consistentemente en todo el software

**Herramientas:**
- **Claude Pro** como agente principal
- **Repo ECC** (`affaan-m/ECC`, ya clonado en `.claude/`): recortar con `ecc:agent-sort` a Next.js + Prisma + TypeScript + Tailwind + diseño. Activar skills: `emil-design-eng`, `impeccable`, `taste-skill`
- **MCPs:** Chrome DevTools MCP (ver render en vivo), Playwright MCP (screenshots para iterar)
- **Base técnica:** mantener `react-big-calendar`, `shadcn/ui`, Tailwind, `lucide-react`

**Restricciones:**
- No romper funcionalidad existente — tests manuales por página
- Mobile-first (breakpoint 393px prioritario)
- WCAG AA mínimo
- Consistencia con D-56 (la landing define el tono)

**Riesgos:**
- Alcance abierto → definir "Definition of Done" por página antes de empezar
- Regresiones visuales → screenshots antes/después por página
- Consistencia → tokens definidos primero, después aplicar

**Estimado:** 3–4 sesiones con Claude Pro
**Dependencia:** D-56 mergeada (define el design system)

**D-58 — Theming por negocio + personalización acotada + branding obligatorio.**

**Contexto:**
La plataforma ya tiene theming mínimo (`negocio.colorPrimario`, `negocio.logoUrl`, 
`negocio.tipoNegocio`, `NICHO_LABELS`). Se extiende a un sistema profesional de 
presets + personalización incluido en el plan único de suscripción.

**Modelo comercial (decisión del usuario):**
- **Plan único de suscripción** (sin tiers).
- **Theming incluido** en el plan base (no add-on).
- **Sin feature gating** por tier.
- **WhatsApp como costo externo:** el dueño paga su consumo directo a Meta.
- **Precio bajo para penetración** de mercado (Colombia).
- **Política "precio fundador"** para los primeros 20 negocios (documentar 
  desde el día 1; después sube el precio para nuevos clientes).
- **Branding obligatorio:** formato `[Nombre del Negocio]` + `powered by Citas 
  Rápidas` en letras más pequeñas. Ubicación: frontend público del negocio 
  (`app/(public)/c/[slug]/*`) — NO en el wizard de reserva donde el cliente 
  final solo debe ver el negocio.
- **Modelo actual: plan único.** Sin tiers por ahora.
- **Futuro:** si el mercado lo justifica (después de 6-12 meses con 
  clientes reales y casos documentados), se evalúa agregar un tier 
  superior. Features candidatos: dominio propio, reportes avanzados, 
  exportación de datos, múltiples sucursales. **No se promete ni se 
  documenta hoy** para no comprometer al usuario con clientes actuales 
  que podrían quejarse si luego se diferencia por tiers.

**Objetivo técnico:**

**Fase 1 — Presets automáticos por nicho (MVP):**
- `lib/themes.ts` con 6 presets: barbería, uñas, spa, tatuajes, veterinaria, otro
- Cada preset define: identidad visual curada (valores de preset + iconografía)
- Aplicación vía CSS variables en `app/(public)/c/[slug]/layout.tsx`
- El negocio hereda el preset por defecto de su `tipoNegocio`
- Agregar `veterinaria` al enum `TipoNegocio` en `prisma/schema.prisma` 
  (hoy tiene 5 valores: `barberia`, `unas`, `spa`, `tatuajes`, `otro`; también 
  falta en `lib/nicho.ts`)

**Fase 2 — UI de personalización:**
- Ruta `app/(dashboard)/configuracion/apariencia/page.tsx`
- Controles: elegir preset, ajustar variables dentro de valores validados, subir 
  logo + hero
- Preview en vivo (iframe o render condicional)
- Branding obligatorio (no toggle)

**Fase 3 — Branding + ajustes finales:**
- Componente reutilizable de branding: `[Nombre Negocio] powered by Citas Rápidas`
- Aplicado en `app/(public)/c/[slug]/page.tsx` (header y footer)
- Ajustes por feedback real post primeros clientes

**Alcance ACOTADO — explícitamente NO incluye:**
- Diseño 100% custom por cliente
- Layout variants (mismo layout para todos)
- CSS libre o inyección de estilos
- Tipografías arbitrarias (solo curadas)
- Iconos personalizados (solo presets del nicho)
- Dominio propio por negocio (no incluido; ver "Futuro" arriba)

**Dependencia CRÍTICA:**
- **D-56 primero** (landing define el design system de Citas Rápidas)
- **D-57 después** (aplica ese design system al dashboard + superadmin)
- **D-58 al final** (extiende el theming a presets por nicho)

**Riesgos:**
- Ancla de precio baja → mitigado con "precio fundador primeros 20"
- Sin diferenciación futura → mitigado con features reservados (dominio, reportes)
- Scope creep → límites explícitos en contrato + UI
- Contenido inapropiado en imágenes → moderación + slots específicos
- Mantenimiento N×M → limitar a 6 presets
- Soporte se come el margen → mitigado con D-59

**Cambios de schema requeridos:**
- ⚠️ **Requiere migración Prisma.** El archivo `prisma/schema.prisma` está 
  protegido (§13.7 CONSTITUTION) — cualquier cambio necesita justificación 
  explícita del usuario. La migración sigue el flujo documentado en §6.1 
  de DEUDAS.md (migrate diff + deploy, no migrate dev).

**Estimado:** 2-3 sesiones

---

**D-60 — Vista previa del dashboard en la landing.**

**Contexto:**
La sección "Para Negocios" de la landing (D-56) es donde el dueño potencial 
decide si comprar. Mostrar el producto en lugar de describirlo aumenta conversión.

**Objetivo:**
Mostrar el dashboard del dueño del negocio en la landing principal.

**Opciones de implementación (decidir en el momento):**

**Opción A — Screenshot estático:**
- Imagen de alta calidad del dashboard rediseñado (D-57)
- Pros: simple, sin mantenimiento, carga rápida
- Contras: estático

**Opción B — Video loop corto (10-15s):**
- Muestra agenda + KPIs en movimiento
- Pros: impactante, simple de mantener
- Contras: peso del archivo, requiere grabación

**Opción C — Iframe con datos demo:**
- Iframe apuntando a demo real con datos ficticios
- Pros: interactivo, impactante
- Contras: mantenimiento alto (cada cambio del dashboard rompe el iframe)

**Recomendación:** empezar con A o B, evitar C.

**Ubicación:**
- Sección dedicada dentro de la landing, o
- Modal/popup al hacer clic en "Para Negocios"

**Dependencia:** D-56 (landing) + D-57 (dashboard rediseñado)
**Estimado:** 0.5-1 sesión

#### D-110 — Contraste del color de cada negocio

**Dónde:** `app/(public)/c/[slug]/page.tsx` y `components/booking/booking-wizard.tsx` (10 usos de `style={{ color: ... }}` con `colorPrimario`).

**Medido (2026-10-14):** `#a80000` sobre `#161616` → 2,29 : 1; sobre `#0F0F0F` → 2,43 : 1. WCAG AA: 4,5 : 1 (texto normal), 3 : 1 (texto grande).

**Decisión del usuario (2026-10-14): opción A.** Se descartó B (validar al guardar): obligaría a Zebulum a cambiar su color y un color "validado" contra un fondo puede no alcanzar contra otro.

**Fix propuesto (sin implementar):**
- Función pura `colorAccesibleTexto(color, fondo)` en `lib/utils.ts`: calcula el contraste WCAG (luminancia relativa); si es menor a 4,5 : 1, aclara el color manteniendo el tono hasta alcanzarlo, y lo devuelve.
- Aplicarla **solo** donde el color de marca pinta texto: títulos, precios, enlaces y énfasis.
- **No** aplicarla en botones con fondo de marca, badges, bordes ni decoración: ahí se mantiene el color original.
- Prueba pura con `#a80000` sobre `#0F0F0F` y `#161616` (debe quedar ≥ 4,5 : 1), con un color que ya cumple (no cambia) y con blanco/negro.

**Ventaja:** respeta la elección del negocio; lo que guardó no cambia.

**Alcance:** página pública del negocio y wizard de reserva (hoy el panel no pinta texto con el color del negocio; revisarlo al implementar). Estimado 2-3 h. Va con **D-58** (theming por negocio).

### 🟢 Bajas

**D-61 — Redes sociales + videos de onboarding (post-venta).**

**Contexto:**
No hay presencia en redes sociales ni videos de onboarding. No es urgente 
para vender, pero ayuda a la conversión y reduce soporte.

**Objetivo:**

**Parte A — Reservar handles (bajo costo, hacer ahora):**
- `@citasrapidas` en Instagram, TikTok, X (aunque no se usen todavía)
- Evita que terceros los tomen

**Parte B — Contenido (post-venta):**
- Videos cortos de onboarding para el dueño del negocio
- Tips y casos de uso
- Testimonios de primeros clientes

**Cuándo:** después de tener los primeros clientes contentos y casos reales.

**Estimado:** variable, post-venta

**D-62 — Drift schema↔DB en `Usuario.id`.** Detectado durante D-41: 
`SELECT id FROM Usuario` devuelve `1003072526` / `1003072527` (numéricos) pero 
el schema declara `id String @id @default(uuid())` ([prisma/schema.prisma:82](prisma/schema.prisma#L82)). 
No bloquea nada hoy (todas las queries filtran por `email`), pero hay que sanear 
la DB en sesión dedicada. Probablemente resabio de inserts manuales en fases 
tempranas.

**D-54 (✅ Resuelta el 2026-10-08) — Auto-exposición del registro de deudas.** 
Este archivo prohíbe escribir secretos (líneas 21-22) pero citaba credenciales 
en texto claro:
- D-40 (fila §3 `:110`): la **password por defecto del panel** en texto claro
- D-41 (fila §3 `:111`, detalle en §4): correos de las cuentas admin y super 
  admin
- D-08 (fila §3 `:78`): correo del super admin del seed + correo real del 
  owner
- D-39 (fila §3 `:109`, detalle en §4): correo del admin demo y la lista de 
  patrones de verificación
- D-53 (fila §3 `:123`, detalle en §4): correos del admin demo y del super 
  admin

*Solución aplicada:* reemplazar las citas literales por `[REDACTED]` 
manteniendo el contexto (`archivo:línea` + tipo de credencial). Es un fix 
puramente documental: **no revoca ninguna credencial**. Las exposiciones 
reales siguen en `README.md` (D-53), en el historial de git y en la DB 
→ el remedio real es **D-41**.

**D-63 — Recuperación de contraseña self-service.** Ver fila en §3 para 
requisitos completos. **Alternativa temporal:** usar `set-dev-password.mjs` 
(script parametrizado sin credenciales hardcodeadas). **Depende de:** D-45 
(rate limit) + servicio de email transaccional.

---

## 5. Correspondencia con la numeración histórica

| Origen | Antes | Ahora |
|---|---|---|
| Lista acumulada (Fase 3, 5, 6.4, 6.6, 6.8) | `#1`–`#31` | `D-01`–`D-31` |
| Fase 2 — deuda técnica documentada | 1, 2, 3, 4, 5 | `D-32`, `D-33`, `D-34`, `D-35`, `D-36` |
| Fase 1 — `flatten()` devuelve objeto | (sin número) | `D-03` |
| Fase 1 — test IDOR con 2º tenant | (sin número) | `D-37` → `D-42` |
| Fase 1 — `panel.tsx` sin newline final | (sin número) | `D-38` |
| Fase 1 — pre-check de email | (sin número) | cubierto por el `catch` de P2002; no es deuda |
| Nueva (2026-10-08) | — | `D-52` (Supabase) |
| Nueva (2026-10-08) | — | `D-53` (credenciales en README) |
| Nueva (2026-10-08) | — | `D-54` (auto-exposición del registro de deudas) |
| Nueva (2026-10-08) | — | `D-55` (README desactualizado) |
| Nueva (2026-10-08) | — | `D-56` (landing rediseñada + directorio) |
| Nueva (2026-10-08) | — | `D-57` (mejoras visuales con ECC) |
| Nueva (2026-10-08) | — | `D-58` (theming + branding por negocio) |
| Nueva (2026-10-08) | — | `D-59` (Centro de Ayuda: FAQ + Guías + Soporte) |
| Nueva (2026-10-08) | — | `D-60` (vista previa dashboard en landing) |
| Nueva (2026-10-08) | — | `D-61` (redes sociales + videos) |
| Nueva (2026-10-08) | — | `D-62` (drift Usuario.id) |
| Nueva (2026-10-08) | — | `D-63` (recuperación de contraseña) |
| Nueva (2026-10-13) | — | `D-64` (actualización de Prisma pendiente) |
| Nueva (2026-10-13) | — | `D-65` (`/api/negocios/[slug]` expone campos internos) |
| Nueva (2026-10-13) | — | `D-66` (`abonoPagado` desde el cliente) |
| Nueva (2026-10-13) | — | `D-67` (latencia del rate limit) |
| Nueva (2026-10-13) | — | `D-68` (holds sobre cualquier negocio vía `/api/disponibilidad`) |
| Nueva (2026-10-13) | — | `D-69` (`PATCH` super-admin sin Zod) |
| Nueva (2026-10-13) | — | `D-70` (doble incremento de `totalVisitas`) |
| Nueva (2026-10-13) | — | `D-71` (saltos de línea de migraciones vs. checksum) |
| Nueva (2026-10-13) | — | `D-72` (calificación y "más popular" inventados en la landing) |

**Nota sobre el CHANGELOG 6.8.3:** esa entrada cita el fix del Service 
Worker como "#28". En la lista de deudas, `#28` es el Sidebar `w-64` 
(resuelto en 6.8.1) y el Service Worker es `#19` (`D-19`).

### ⚠️ Incompatibilidad con la CONSTITUTION.md anterior

La CONSTITUTION.md anterior listaba:
- `#28` = Service Worker
- `#31` = A11y Sidebar

Al reconstruir la numeración desde el CHANGELOG, el orden real fue:
- `D-19` = Service Worker (resuelta 6.8.3)
- `D-28` = Sidebar w-64 (resuelta 6.8.1)
- `D-31` = A11y Sidebar (abierta)

Esta v2.2 de `DEUDAS.md` adopta la numeración verificada contra el 
CHANGELOG. Al reemplazar `CONSTITUTION.md` §8, esa sección se elimina y 
se delega a este documento, resolviendo la contradicción.

---

## 6. Notas operativas (no son deudas)

### 6.1. Flujo de migraciones — HISTÓRICO (MariaDB, pre-D-52)

Verificado el 2026-10-07 (Fase 7.1):

1. Editar `prisma/schema.prisma`
2. `npx prisma validate`
3. Generar SQL:
   ```
   npx prisma migrate diff --from-schema-datasource prisma/schema.prisma 
     --to-schema-datamodel prisma/schema.prisma --script 
     --output <folder>/migration.sql
   ```
4. **Verificar bytes del SQL**: los primeros 10 deben ser `45,45,32,68,...` 
   (`-- DropFor`). Si empiezan con `239,187,191` (BOM UTF-8) o `0,x,0` 
   (UTF-16) → el archivo está roto.
5. `npx prisma migrate deploy`
6. `npx prisma migrate status` (debe decir "up to date")
7. `npx prisma generate`
   - ⚠️ Si falla con `EPERM: rename query_engine-windows.dll.node` → 
     `npm run dev` tiene el DLL en uso. Matar procesos node primero 
     (`Stop-Process -Name node -Force`), luego generate, luego reiniciar dev.
8. `npx tsc --noEmit`

### 6.2. Flujo de migraciones — POST D-52 (Supabase/PostgreSQL)

Una vez migrado a Supabase:

1. `npx prisma migrate dev --name <nombre>` — **vuelve a funcionar** porque 
   PostgreSQL no tiene el problema de shadow DB de MariaDB
2. `npx prisma generate`
3. `npx tsc --noEmit`
4. Commit atómico

**Notas específicas de Supabase:**
- Usar `DIRECT_URL` (puerto 5432) para migraciones, no el pooled 
  (`DATABASE_URL`, puerto 6543)
- Aplicación en runtime usa el pooled para conexiones eficientes
- Prisma bypasea RLS (conecta como `postgres`): el aislamiento 
  multi-tenant sigue siendo responsabilidad de la app
- Supabase Studio permite ver tablas, ejecutar queries, gestionar usuarios

**Reglas verificadas el 2026-10-13 (Fase 7.0):**
- **Flujo probado:** `migrate diff --script --output <carpeta>/migration.sql` + 
  `migrate deploy`. `migrate dev` sobre Supabase **aún no se probó**; verificarlo 
  antes de adoptarlo como flujo.
- **RLS obligatorio:** toda tabla nueva lleva `ALTER TABLE "X" ENABLE ROW LEVEL 
  SECURITY;` en la misma migración. Sin eso queda expuesta por la API REST de 
  Supabase a quien tenga la anon key. No se crean policies: Prisma conecta como 
  `postgres` y no las necesita.
- **BOM:** VS Code en Windows puede guardar el `.sql` con BOM UTF-8. Verificar con 
  `ReadAllBytes` que los primeros bytes sean `45,45,32` (`-- `) antes de 
  `migrate deploy`.
- **`DATABASE_URL`** (pooler, 6543) debe llevar `?pgbouncer=true`.
- **Mayúsculas:** PostgreSQL compara texto distinguiendo mayúsculas. Las búsquedas 
  con `contains` necesitan `mode: "insensitive"`; el slug y el email se comparan 
  exactos (el login ya normaliza el email a minúsculas).

### 6.3. Otros aprendizajes

- **`npx prisma migrate dev` falla con P3006** en MariaDB (shadow DB). 
  Usar el flujo 6.1. **Deja de ser problema tras D-52.**
- **PowerShell 5.1** redirige `>` con BOM UTF-8 → Prisma falla con P3015. 
  Usar siempre el flag `--output` de Prisma.
- **PowerShell 5.1 y `curl`:** el JSON inline pierde las comillas y produce 
  500 falsos; usar `--data-binary @archivo`.
- **Baseline y DB fresca:** error P3005 ("schema not empty") se resuelve con 
  `migrate diff --from-empty …` → `migrate resolve --applied "0_init"` → 
  `migrate deploy` (lección de la Fase 2).
- **Git commits duplicados:** si un agente commitea 2 veces con el mismo 
  mensaje, consolidar con `git reset --soft HEAD~2` + commit único. 
  `--soft` no pierde trabajo (lección de Fase 7.1).

### 6.4. Nota — CHANGELOG.md:350 desactualizado

Afirma que solo quedan 3 apariciones de `barberflow`, "las 3 intencionales 
y protegidas", pero hoy son 12+ (7 en `app/login/page.tsx`, 2 en 
`README.md`, 2 en `prisma/seed.ts`, 1 en `CHANGELOG.md`). Da falsa 
sensación de cobertura. Revisar y actualizar en la limpieza del CHANGELOG 
(ver `docs/CHANGELOG-PLAN.md`).

### 6.5. Autofill del navegador al rotar passwords

Al rotar passwords en la DB (D-41), el navegador puede autocompletar el formulario 
con la password VIEJA en lugar de la nueva. **Síntoma:** en los logs de `authorize` 
llega una longitud de password que **no coincide** con la real (ej. 8 chars cuando 
la nueva tiene 16) y `bcrypt.compare: false` sin causa aparente.

**Diagnóstico:**
- DevTools → Network → `callback/credentials` → Payload → campo `password`
- El navegador envió la vieja aunque hayas tipeado la nueva

**Fix:**
1. Chrome/Edge: `chrome://settings/passwords` → buscar `localhost` → eliminar entradas
2. Borrar historial de navegación para `localhost:3000`
3. Reabrir en incógnito, tipear la password a mano (sin autocompletar)

**Alternativa temporal (workaround):** `autoComplete="new-password"` en el form 
evita el autofill, pero **rompe la UX** para usuarios reales (pierden el guardado). 
**NO aplicar permanente.** Para dev alcanza con usar incógnito.

### 6.6. Passwords de desarrollo

En desarrollo local se permite usar passwords memorables (ej. `citas2026`) 
para facilitar validaciones visuales rápidas. Se setean con `set-dev-password.mjs` 
(script parametrizado, sin hardcodear valores).

**NO aplica en producción.** Antes del deploy (Fase 8) rotar a passwords 
aleatorias de 16+ caracteres.

---

### 6.7. Next.js dev en Windows — procesos Node huérfanos

Tras varios reinicios de `npm run dev` pueden quedar procesos Node viejos que 
siguen sirviendo **código anterior**. Síntoma: un cambio "no se aplica" o un 
test falla aunque el código esté bien (pasó en D-44: el login de una cuenta 
desactivada parecía funcionar).

- **Diagnóstico:** `Get-Process node | Select-Object Id, ProcessName, StartTime` 
  (procesos con `StartTime` de horas atrás).
- **Fix:** `Get-Process node -ErrorAction SilentlyContinue | Stop-Process -Force` 
  y arrancar `npm run dev` limpio. Mata **todos** los Node de la máquina.

### 6.8. Prisma + pooler de Supabase — error 10054

El log `prisma:error ... code: 10054, kind: ConnectionReset` aparece cuando el 
pooler cierra conexiones inactivas y Prisma lo descubre. Observado el 2026-10-13 
con todos los requests en 200: se trata como ruido de log (causa inferida, no 
confirmada). **Si aparece junto a un 500, investigar.** `connection_limit=1` se 
configura en el deploy serverless (Fase 8).

**Observaciones acumuladas (actualizado 2026-10-14):**
- 2026-10-13: `code: 10054, kind: ConnectionReset` en el log, con todos los requests en 200 (ruido).
- 2026-10-14: "Can't reach database server at …pooler.supabase.com:6543" (P1001) dos veces: una
  durante una corrida de pruebas y otra durante la Fase 16, que hizo fallar requests del dev
  (500 en `/` y `/c/[slug]`) y el `npm run build` (prerender de la landing, que lee la base al
  compilar: D-115). Se recuperó solo en pocos minutos; después, puertos 6543 y 5432 abiertos y
  `SELECT 1` correcto. **No se verificó** el estado de los puertos durante el corte.
- Total reportado por el usuario: 3 episodios en 2 días.

**Son dos síntomas distintos:** 10054 (conexión cerrada por inactividad, ruido) y P1001 (no se
puede abrir conexión, rompe requests). El segundo es el que importa.

**Protocolo recomendado:**
1. Durante `npm run build` o una prueba: verificar con un `SELECT 1` (MCP de Supabase o
   `npx prisma db execute`) y reintentar **una** vez.
2. Si el reintento también falla → PARAR e investigar (estado de Supabase, red, límite de conexiones).
3. Durante `npm run dev`: es ruido mientras se recupere solo; seguir trabajando.
4. En producción: investigar de inmediato (alertas, logs del hosting y de Supabase).

**Causa:** no confirmada (pooler que cierra conexiones, cortes de red o del servicio).
Mitigaciones para el deploy: `connection_limit=1` en serverless (Fase 8); evaluar que la landing
no dependa de la base al compilar (D-115) para que un corte no rompa el build.

### 6.9. `method="post"` en formularios con datos sensibles

Si un `<form>` sin `method` se envía antes de que React hidrate, el navegador 
hace GET nativo y pone los campos en la URL (queda en logs e historial). Pasó 
con el login; fix en `9abbadb`. **Regla:** todo form con credenciales o datos 
sensibles lleva `method="post"` explícito.

### 6.10. Passwords expuestas durante desarrollo

El 2026-10-13 la password de una cuenta super_admin quedó en el log de 
`npm run dev` y en el historial del navegador (ver 6.9). **Pendiente: rotarla 
antes del deploy (Fase 8)**, junto con las passwords memorables de dev (6.6). 
Al pegar logs en un chat o documento, enmascarar siempre las credenciales.

### 6.11. Operación del rate limit y del corte por suscripción

- **Destrabar el login** (por ejemplo tras pruebas; en local todos comparten IP): 
  `DELETE FROM "RateLimit" WHERE key LIKE 'login-%';`. Sin eso, la ventana vence 
  sola a los 15 min.
- **Claves:** `<scope>:<ip|email>` con scopes `login-ip`, `login-email`, `citas`, 
  `disponibilidad`, `holds`. Las filas vencidas se purgan en ~1 de cada 100 llamadas, así 
  que la tabla puede mostrar filas viejas o aparecer vacía: es normal.
- **Si el log muestra `[rate-limit] falló el contador`**, el límite está dejando 
  pasar por un fallo de DB: investigar.
- **Estados que cortan el acceso** (`ESTADOS_SUSCRIPCION_BLOQUEADOS` en 
  `lib/auth.ts`): `pausada`, `suspendida`, `cancelada`. El botón "Pausar/Activar" 
  del panel alterna `activa` ↔ `pausada`. `pendiente` y `vencida` **no** cortan: 
  el dueño debe poder entrar a pagar (Fase 7.3/7.4). La landing pública de un 
  negocio pausado sigue abierta hasta la Fase 7.4.

### 6.12. Saltos de línea en archivos de migración

Git en esta máquina convierte LF → CRLF al hacer checkout (`core.autocrlf`). 
Prisma guarda un checksum de cada migración aplicada: si un checkout reescribe 
el `.sql` con CRLF, puede reportar la migración como modificada. **No forzar LF 
a ciegas:** `1_enable_rls` se aplicó con CRLF. Registrado como **D-71**.

**Conclusión (2026-10-14, Fase 15 — D-71 resuelta por verificación):** Prisma 5.22 no exige
bytes idénticos: `script_matches_checksum` acepta la migración tal cual, con CRLF→LF o con LF→CRLF.
Un clon limpio en Linux (Vercel) o en Windows cambia los fines de línea de alguna migración, pero
Prisma las acepta igual (verificado sobre las 4 migraciones en ambos clones). Para el proyecto de
producción nuevo da igual: `migrate deploy` calcula los checksums de los archivos que despliega.
**No** agregar `.gitattributes` ni tocar `_prisma_migrations`: no hace falta y `-text` dejaría
archivos con CRLF mezclado. **No editar** migraciones aplicadas. Al subir Prisma de versión mayor,
repetir la comprobación (clon limpio + `migrate status` + comparar checksums).

### 6.13. Días de gracia: cómo se cuentan (decidido, no reabrir)

`DIAS_DE_GRACIA = 5` en `lib/suscripciones.ts`. La comparación es `diasVencido < DIAS_DE_GRACIA`
y **es correcta; no es un off-by-one**. `diasVencido` cuenta días completos desde el
vencimiento, empezando en 0: el valor 0 es el "día 1" para el dueño. Así, los valores 0 a 4
son los días 1 a 5 (gracia, con banner) y el valor 5 es el día 6 (solo la pantalla de pago).
Cambiar a `<=` daría 6 días de gracia y un banner con "quedan 0 días". Lo cubre
`scripts/test-acceso-suscripcion.mts`.

---

### 6.14. Incidente 2026-10-15: el seed borró datos de desarrollo

**Qué pasó:** al agregar los frenos de D-120, el agente mandó en el mismo lote la edición de
`prisma/seed.ts` y el comando para verificarla. El hook de seguridad bloqueó la edición, pero el
comando corrió con el seed **original**: borró **todos** los usuarios (3), citas (3), clientes,
servicios y profesionales de la base de desarrollo. Frenó al borrar negocios (clave foránea desde
`Pago`), así que no llegó a crear las cuentas con contraseña fija. Quedaron intactos: 2 negocios,
14 horarios, 5 pagos, 9 suscripciones y 1 solicitud de contacto.

**Recuperación:** el proyecto está en el plan Free de Supabase, **sin backups restaurables**. El
usuario indicó que los datos eran de prueba y pidió solo sus 2 cuentas: se recrearon
`owner@barberflow.com` (super_admin) y `admin@zebulum.com` (admin de Zebulum) con contraseñas
nuevas al azar, guardadas en `.claude/credenciales-dev.json` (ignorado por git); login verificado.
**Zebulum quedó sin servicios ni profesionales:** su página de reservas no ofrece nada hasta
volver a cargarlos desde el panel.

**Lecciones (obligatorias):**
1. Un comando que puede escribir en la base **nunca** va en el mismo lote que la edición que lo hace
   seguro: primero la edición, leer el archivo para confirmarla, después el comando.
2. Los frenos de un script destructivo se verifican **solo con URLs de base falsas**.
3. En el plan Free no hay backups: antes de cualquier operación riesgosa, `pg_dump` manual.

### 6.15. Cambio de sesión en el navegador del preview

El usuario tiene varias cuentas (super_admin, admin_negocio). Antes de cada verificación o captura,
confirmar la sesión activa:

- `/super-admin` → sesión de super_admin (`owner@barberflow.com`).
- `/dashboard` → sesión de admin_negocio (`admin@zebulum.com` o la del negocio demo).
- `/login` → sin sesión.

Ojo: `getDashboardContext()` manda al super_admin a `/super-admin`, así que una ruta del panel que
"redirige sola" a `/super-admin` es señal de sesión equivocada, no de error. El navegador del preview
no comparte cookies con el Chrome del usuario: una sesión abierta allá no sirve acá.

Si la sesión no es la esperada, PARAR y pedir al usuario que cierre y entre con la cuenta correcta
antes de verificar visualmente. El agente nunca lee los archivos de credenciales ni escribe
contraseñas reales (el usuario entra por su cuenta).

## 7. Historial de este documento

- **2026-12-09** — Añadidas **D-135** (PWA completa Android/iPhone), **D-136** (modo sin conexión con cola de sincronización; las citas siempre con internet), **D-137** (APK con TWA), **D-138** (escritorio Windows) y **D-139** (acuerdo de licencia al instalar). Total: 139 registros · 63 abiertas.
- **2026-10-15** — **D-57 actualizada** (decisión pendiente: panel oscuro o claro; sección WhatsApp en el panel) y añadida **D-128** (WhatsApp Business API automatizado; propuesta como D-129, renumerada para no dejar huecos). Total: 128 registros · 58 abiertas · 60 resueltas.
- **2026-10-15** — Añadidas **D-123** (evaluar registro del cliente final; decisión: alternativas primero), **D-124** (una reserva activa por teléfono), **D-125** (texto de confirmación del wizard), **D-126** (cancelación en 1 clic, espera Fase 9) y **D-127** (lista de espera, espera datos). Las dos primeras llegaron como D-125/D-126 y se renumeraron para no dejar huecos. Total: 127 registros · 57 abiertas · 60 resueltas.
- **2026-10-15** — **D-56 y D-122 resueltas** (landing rediseñada en el mundo Dock, fondo y maqueta por nicho). Total: 122 registros · 52 abiertas · 60 resueltas.
- **2026-10-15** — **D-47 resuelta en código** (casilla de autorización, constancia en la base, `/privacidad` y `/terminos`; falta revisión legal y completar identificación y dirección). Total: 121 registros · 53 abiertas · 58 resueltas.
- **2026-10-15** — **D-121 verificada en producción** (la clave del límite por IP es la IP real; los headers falsos se ignoran).
- **2026-10-15** — Añadida y resuelta en código **D-121** (en Railway el límite por IP usaba un salto interno; ahora `x-real-ip`). Deploy verificado: tablas creadas por el pre-deploy, datos iniciales cargados. Total: 121 registros · 54 abiertas · 57 resueltas.
- **2026-10-15** — **D-15 resuelta en código** (Supabase Storage; falta crear el bucket y cargar las variables). Total: 120 registros · 54 abiertas · 56 resueltas.
- **2026-10-15** — Añadida y resuelta **D-120** (seed destructivo sin frenos); nueva §6.14 con el incidente del seed en desarrollo. Total: 120 registros · 55 abiertas · 55 resueltas.
- **2026-10-15** — **D-100 resuelta** (`NEXTAUTH_URL` local en `http://localhost:3000`; producción con el dominio real). Total: 119 registros · 55 abiertas · 54 resueltas.
- **2026-10-15** — **D-92 resuelta** (cabeceras de seguridad HTTP). Total: 119 registros · 56 abiertas · 53 resueltas.
- **2026-10-15** — **D-91 resuelta** (IP del cliente desde la derecha de `x-forwarded-for`, para Railway). Total: 119 registros · 57 abiertas · 52 resueltas.
- **2026-10-14** — **D-118 resuelta**: guardia contra producción en los scripts con base de datos. Total: 119 registros · 58 abiertas · 51 resueltas.
- **2026-10-14** — **D-119 resuelta**: timeout de 15 s en la transacción del pago de Wompi, con prueba que reproduce la espera. Total: 119 registros · 59 abiertas · 50 resueltas.
- **2026-10-14** — **D-117 resuelta** (manifest y pie de la página de negocio sin jerga técnica). Total: 119 registros · 60 abiertas · 49 resueltas.
- **2026-10-14** — Añadida **D-119** (timeout por defecto de 5 s en la transacción del pago de Wompi), vista en la corrida completa de pruebas. Total: 119 registros · 61 abiertas · 48 resueltas.
- **2026-10-14** — Añadida **D-118** (pruebas con base de datos sin guardia contra producción), de la auditoría de `scripts/` (`docs/SCRIPTS-AUDIT.md`). Total: 118 registros · 60 abiertas · 48 resueltas.
- **2026-10-14** — Añadida **D-117** ("SaaS multi-tenant" en el manifest y en el pie de las páginas de negocio), con diffs propuestos sin aplicar. Total: 117 registros · 59 abiertas · 48 resueltas.
- **2026-10-14** — Añadida **D-116** (imagen para compartir propia de cada negocio, bloqueada por `next/og` en Windows), vista en la Fase 16. Total: 116 registros · 58 abiertas · 48 resueltas.
- **2026-10-14** — **D-71 resuelta por verificación** (Fase 15): Prisma 5.22 tolera las diferencias de fin de línea; sin fix. Total: 115 registros · 57 abiertas · 48 resueltas.
- **2026-10-14** — **D-88** precisada: el riesgo es solo con la misma `reference`; dos checkouts distintos suman bien (D-77). Totales sin cambios.
- **2026-10-14** — **D-88** enlazada a `docs/TEST-WOMPI-REFERENCE.md` (plan de prueba, Fase 14). Totales sin cambios.
- **2026-10-14** — **D-115** con fix sugerido (revalidate de la landing), sin aplicar. Totales sin cambios.
- **2026-10-14** — **D-101 resuelta**: dominios del optimizador acotados (mitigación de D-114). Total: 115 registros · 58 abiertas · 47 resueltas.
- **2026-10-14** — **D-114** con decisión de mitigación (no migrar ahora; migración a Next 15 en sesión dedicada antes del deploy). Totales sin cambios.
- **2026-10-14** — Añadidas **D-113** (vulnerabilidades npm de build, Baja), **D-114** (Crítica: Next.js 14 sin parches de seguridad) y **D-115** (landing estática: precio fijo hasta el deploy). Total: 115 registros · 59 abiertas · 46 resueltas.
- **2026-10-14** — **D-110** con fix propuesto (opción A: aclarar el color solo para texto), sin implementar. Total sin cambios: 112 registros · 56 abiertas · 46 resueltas.
- **2026-10-14** — Añadida **D-112** (WhatsApp de la plataforma reutilizable en el Centro de Ayuda, D-59). Total: 112 registros · 56 abiertas · 46 resueltas.
- **2026-10-14** — Añadida **D-111** (evaluar Turnstile si aparece spam; hoy señuelo + tiempo mínimo + límite por IP). Total: 111 registros · 55 abiertas · 46 resueltas.
- **2026-10-14** — Añadida **D-110** (contraste del color de cada negocio en su página pública), vista en la Fase 13. Total: 110 registros · 54 abiertas · 46 resueltas.
- **2026-10-14** — Añadida y resuelta **D-109** (la 404 mandaba a un negocio cualquiera), vista en la Fase 13. Total: 109 registros · 53 abiertas · 46 resueltas.
- **2026-10-14** — **D-106 resuelta**: fechas de citas en hora de Bogotá en agenda, dashboard y clientes. Total: 108 registros · 53 abiertas · 45 resueltas.
- **2026-10-14** — **D-78 resuelta**; D-79 con fix propuesto (rechazado por ahora); añadidas **D-105** (pago con referencia desconocida sin rastro) y **D-106** (Alta: la agenda muestra las citas en el día o la hora equivocados por zona horaria). Total: 106 registros · 52 abiertas · 44 resueltas.
- **2026-10-14** — **D-70 resuelta** (Fase 11). Añadida **D-104** (el panel no puede guardar la configuración con un campo vacío: el esquema rechaza `null`). Total: 104 registros · 53 abiertas · 41 resueltas.
- **2026-10-14** — **D-80 resuelta** (Fase 10): todo negocio nuevo nace con fecha de vencimiento. Total: 103 registros · 53 abiertas · 40 resueltas.
- **2026-10-14** — Añadida **D-103** (avatares de respaldo vía `ui-avatars.com`, que recibe el nombre del profesional), vista en la Fase 9. Total: 103 registros · 54 abiertas · 39 resueltas.
- **2026-10-14** — Añadida **D-102** (salto inicial de `TurnoReverso` en pantallas altas, aceptado como trade-off). Total: 102 registros · 53 abiertas · 39 resueltas.
- **2026-10-14** — Añadida **D-101** (optimizador de imágenes abierto a cualquier dominio), vista al preparar el plan de deploy. Total: 101 registros · 52 abiertas · 39 resueltas.
- **2026-10-14** — **Fase 6:** añadida **D-88** (reusar una referencia de Wompi: documentación no concluyente, plan de verificación en sandbox). **D-75** actualizada: cerrar las pendientes por antigüedad en lugar de reusarlas. Total: 100 registros · 51 abiertas · 39 resueltas.
- **2026-10-14** — Añadida **D-100** (Alta: `NEXTAUTH_URL` apunta al túnel de ngrok). D-99 sigue siendo la de los afinamientos de accesibilidad de la landing (sin duplicado). Total: 99 registros · 50 abiertas · 39 resueltas.
- **2026-10-14** — **D-86 resuelta** (puntos 1–4 de la landing). Añadidas **D-87** (capturas reales del panel, Media) y **D-99** (foco de 1 px en los campos y puntos de referencia anidados, Baja). Total: 98 registros · 49 abiertas · 39 resueltas.
- **2026-10-14** — Añadidas **D-97** (menú lateral completo sin acceso) y **D-98** (aviso de gracia repetido en la pantalla de suscripción), vistas en las capturas de D-85. Total: 96 registros · 48 abiertas · 38 resueltas.
- **2026-10-14** — **D-85 resuelta** (pantallas de suscripción). Añadida **D-96** (columna de método de pago, opcional). Total: 94 registros · 46 abiertas · 38 resueltas.
- **2026-10-14** — **D-90 resuelta** (decisión del usuario: la reserva pública no modifica clientes existentes). Añadida **D-95** (exención huérfana de `/api/negocios` en `middleware.ts`). Total: 93 registros · 46 abiertas · 37 resueltas.
- **2026-10-14** — **Fase 2 de la auditoría:** resueltas **D-89**, **D-65** y **D-69**. Total: 92 registros · 48 abiertas · 34 resueltas.
- **2026-10-14** — Añadidas **D-89** (Alta: `POST /api/citas` devuelve datos de más), **D-90**, **D-91**, **D-92** (Medias) y **D-93**, **D-94** (Bajas), de la auditoría de seguridad de la Fase 4 (`docs/AUDITORIA-FASE4.md`). D-87 y D-88 quedan reservadas para las Fases 5 y 6. Total: 92 registros · 51 abiertas · 31 resueltas.
- **2026-10-14** — Añadidas **D-82** (`.env.example`, sub-tarea de D-46), **D-83** (`db:push`), **D-84** (Instagram con `\r\n`), **D-85** (rediseño de las pantallas de suscripción) y **D-86** (pendientes de la landing), de los análisis hechos con las skills de diseño. Total: 86 registros · 45 abiertas · 31 resueltas.
- **2026-10-14** — **Quick wins resueltos:** D-31 (`a27a03d`), D-02 (`28e5486`), D-21 (`93155d4`), D-38 (`3de5165`) y D-55 (`51f71cd`). **D-76** actualizada: origen confirmado en MariaDB. Total: 81 registros · 40 abiertas · 31 resueltas.
- **2026-10-14** — Añadidas **D-80** (negocios sin `fechaVencimiento` con acceso indefinido; fix decidido por el usuario) y **D-81** (pagos del webhook sin `origen`). **D-75** sube a Media. Total: 81 registros · 45 abiertas · 26 resueltas.
- **2026-10-14** — **D-77 resuelta:** candado por negocio en `aplicarTransaccionWompi()`. Total: 79 registros · 43 abiertas · 26 resueltas.
- **2026-10-14** — Añadidas **D-77** (dos pagos simultáneos pierden un periodo), **D-78** (pago con monto o referencia inválidos sin rastro) y **D-79** (anulación no quita los días), de la revisión de código de las Fases 7.2–7.4. Total: 79 registros · 44 abiertas · 25 resueltas.
- **2026-10-14** — Añadidas **D-74** (suscripciones anteriores siguen `activa` al renovar), **D-75** (suscripciones `pendiente` huérfanas) y **D-76** (fechas de Zebulum incoherentes), detectadas en la prueba de Wompi en sandbox. Total: 76 registros · 41 abiertas · 25 resueltas.
- **2026-10-14** — Añadida **D-73** (borde de inputs a 1,4 : 1; WCAG 1.4.11 pide 3 : 1). Total: 73 registros · 38 abiertas · 25 resueltas.
- **2026-10-13** — **D-56 en curso (`df89b9c`), D-26 resuelta.** Hechos: landing "El turno" (`app/page.tsx`), directorio `/negocios` y formulario de contacto con tabla `SolicitudContacto` (migración `3_solicitud_contacto`, RLS). Proceso de la skill `impeccable`: `PRODUCT.md` y brief en `.impeccable/surfaces/`. **D-56 sigue abierta:** faltan la pantalla de super-admin para ver las solicitudes, la captura real del panel en lugar de la agenda de ejemplo, los temas del navegador (selección, foco, scroll), Lighthouse y la revisión final de la skill. La tabla guarda nombre y teléfono: suma a D-47. Total: 72 registros · 37 abiertas · 25 resueltas.
- **2026-10-13** — **Fase 7.2 (Wompi backend) escrita; D-46 sigue abierta.** Cubierto del checklist de D-46: firma de integridad en el servidor, monto y referencia desde el servidor, checksum del webhook, idempotencia, re-consulta de la transacción, manejo de APPROVED/DECLINED/VOIDED/ERROR/PENDING, cobro manual, 5 días de gracia (decidido; lógica en 7.4). Falta: probar en sandbox (bloqueado: `.env` tiene llaves de producción), eliminar `NEXT_PUBLIC_WOMPI_CHECKOUT_URL` de `.env.example` y el código muerto del wizard, y agregar las variables de Wompi a `.env.example`.
- **2026-10-13** — **D-72 resuelta:** quitadas la calificación "4.9 · 128 reseñas" y la etiqueta "más popular" de la landing del negocio. La duda del caché estático pasa a D-11. Total: 72 registros · 38 abiertas · 24 resueltas.
- **2026-10-13** — **D-12 resuelta:** la landing del negocio muestra el horario real. Añadida **D-72** (calificación y "más popular" inventados en esa misma landing). `docs/HANDOFF.md` reescrito. Total: 72 registros · 39 abiertas · 23 resueltas.
- **2026-10-13** — **D-01 resuelta (Fase 4.7):** candado por profesional y día en `POST /api/citas`; prueba `scripts/test-booking-race.mts`. Con esto la Fase 4 queda completa. Total: 71 registros · 39 abiertas · 22 resueltas.
- **2026-10-13** — **D-42 resuelta (Fase 4.6):** batería `scripts/test-tenant-isolation.mts`, 30/30 casos. Total: 71 registros · 40 abiertas · 21 resueltas.
- **2026-10-13** — **D-68 resuelta (Fase 4.5, `74ea908`):** `/api/disponibilidad` valida el profesional contra el negocio, toma la duración del hold de la DB y limita holds por IP. Resto aceptado: hold por GET y tope solo por IP. Total: 71 registros · 41 abiertas · 20 resueltas.
- **2026-10-13** — **D-49 resuelta (Fase 4.4, `e6eb729`):** cerrada una escritura entre negocios en `PATCH /api/profesionales` + `negocioId` en todos los `update`/`delete`. Añadidas **D-68** (holds sobre cualquier negocio), **D-69** (`PATCH` super-admin sin Zod) y **D-70** (doble incremento de visitas). D-42 sigue abierta: hubo una prueba cruzada manual, falta la batería formal. Añadida también **D-71** (saltos de línea de migraciones vs. checksum de Prisma). Total: 71 registros · 42 abiertas · 19 resueltas.
- **2026-10-13** — **D-66 resuelta (Fase 4.3, `b6abda4`):** la reserva pública ya no acepta `abonoPagado` del cliente; botón de Wompi oculto hasta la Fase 7.2. Total: 67 registros · 39 abiertas · 18 resueltas.
- **2026-10-13** — **D-45 resuelta (Fase 4.2, `4ea0797`)** + corte de acceso a negocios pausados/suspendidos/cancelados (`a858bda`). Añadidas **D-65** (`/api/negocios/[slug]` expone campos internos), **D-66** (`abonoPagado` desde el cliente) y **D-67** (latencia del rate limit). Nuevas notas §6.11 y §6.12. Total: 67 registros · 40 abiertas · 17 resueltas.
- **2026-10-13** — **D-44 resuelta (Fase 4.1, `1e471a1`).** Nuevas notas operativas §6.7 (procesos Node huérfanos), §6.8 (Prisma 10054), §6.9 (`method="post"`) y §6.10 (passwords expuestas en dev). Total: 64 registros · 38 abiertas · 16 resueltas.

- **2026-10-13** — **D-52 resuelta (Fase 7.0, migración a Supabase/PostgreSQL).** Absorbidas D-23, D-24, D-25, D-34, D-35, D-48 y D-51; **D-62 resuelta** (ids regenerados como uuid). Añadida **D-64** (actualización de Prisma pendiente). §6.1 pasa a histórico; §6.2 suma reglas de RLS, BOM, pooler y mayúsculas. Total: 64 registros · 39 abiertas · 15 resueltas.
- **2026-10-08** — **D-40 y D-41 cerradas.** Rotadas passwords de las 2 cuentas reales. Añadidas **D-62** (drift `Usuario.id`) y **D-63** (recuperación de contraseña). Nuevas notas operativas §6.5 (autofill) y §6.6 (passwords dev). Total: 63 registros · 0 críticas.
- **2026-10-08** — Añadidas **D-58** (theming por negocio + branding obligatorio), **D-59** (Centro de Ayuda: FAQ + Guías + Soporte), **D-60** (vista previa dashboard), **D-61** (redes sociales + videos). Total: 61 registros.
- **2026-10-08** — Añadidas **D-56** (landing rediseñada + CTA directorio de negocios) y **D-57** (mejoras visuales integrales con Claude Pro + ECC). D-56 cierra D-26 cuando se implemente. Total: 57 registros.
- **2026-10-08** — **D-53 resuelta** (Opción C-2): eliminada la sección 
  "Cuentas demo (seed)" del `README.md` y reemplazada por un hint de 2 líneas 
  sin credenciales. Añadida **D-55** (README desactualizado: marca, `MySQL 8`, 
  `db push`). Críticas abiertas: 3 → 2. Total: 55 registros · 41 abiertas · 
  11 resueltas.
- **2026-10-08** — Añadida **D-54** y **sanitizada en el mismo paso** 
  (auto-exposición del registro: la password por defecto del panel y los 
  correos admin/super quedaron en `[REDACTED]`, conservando `archivo:línea` 
  + tipo de credencial). Total: 54 registros · 41 abiertas · 10 resueltas.
- **2026-10-08** — **D-39 resuelta** en la UI: eliminado el bloque 
  `app/login/page.tsx:105-110` + limpiados los `useState` prellenados 
  (líneas 13-14, hallazgo no documentado en la deuda original). Añadida 
  **D-53** (mismas credenciales en `README.md:26-30`). Nueva nota 6.4 sobre 
  `CHANGELOG.md:350` desactualizado. Total: 53 registros (ahora 54 con D-54).
- **2026-10-08** — Añadida **D-52** (Migración a Supabase/PostgreSQL). 
  D-52 absorbe D-23, D-24, D-25, D-34, D-35, D-48 y D-51. Total: 52 
  registros.
- **2026-10-07** — Creación del registro: 51 IDs (`D-01`–`D-51`). 
  D-39, D-40 y D-41 confirmadas contra el código real.
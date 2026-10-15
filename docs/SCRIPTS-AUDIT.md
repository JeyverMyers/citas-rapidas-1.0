# Auditoría de `scripts/` — 2026-10-14

> Revisión de solo lectura de los 15 archivos de `scripts/` (todos versionados). No se modificó ni
> se ejecutó ningún script para este informe. Las pruebas se corren con el comando que figura en el
> encabezado de cada archivo y en `docs/HANDOFF.md` §2.

## Inventario

"Toca DB" = abre conexión con Prisma usando el `DATABASE_URL` del `.env`. "HTTP" = hace pedidos a la
app en `http://localhost:3000` (requiere `npm run dev` o `npm run start`).

| Script | Propósito | Toca DB | Escribe / borra | HTTP | Seguro de correr | Notas |
|---|---|---|---|---|---|---|
| `migrate-mariadb-to-supabase.mjs` | Migración única de MariaDB a Supabase (D-52) | Sí (MariaDB + Supabase) | Crea negocios, usuarios, profesionales, servicios y horarios | No | ⚠️ Solo con OK | Ya se usó. Aborta si Supabase tiene negocios o usuarios. **Imprime en la terminal las contraseñas que genera.** Necesita `npm i --no-save mysql2` |
| `seed-demo.mts` | Negocio demo "Estudio Bella" para capturas (D-87) | Sí | Crea y borra **solo** el negocio con slug `demo-citas-rapidas` | No | ⚠️ Con cuidado | Mientras existe, aparece en `/negocios`. Escribe la contraseña en la ruta de `--cred` (fuera del repo) |
| `test-tenant-isolation.mts` | 51 casos de aislamiento multi-tenant (D-42) | Sí | Crea y borra negocios `test-iso-*` | Sí | ✅ (dev) | Cambia el vencimiento de su propio negocio de prueba. Usa 1 login (límite 10 / 15 min) |
| `test-booking-race.mts` | 11 casos: reservas simultáneas y anti-spam (D-01, D-89, D-90, D-111) | Sí | Crea y borra negocios `test-race-*` | Sí | ✅ (dev) | Hace ~13 reservas por corrida: el límite es 30 por hora por IP (§6.11) |
| `test-wompi-suscripcion.mts` | 27 casos de activación de suscripciones (Fase 7.2, D-119) | Sí | Crea y borra negocios y planes `test-wompi-*` | No | ✅ (dev) | No llama a Wompi ni usa llaves |
| `test-wompi-signature.mts` | Firmas de Wompi contra los ejemplos de su documentación | No | No | No | ✅ | Contiene los secretos **de ejemplo publicados** por Wompi (no reales): un escáner de secretos podría marcarlos |
| `test-acceso-suscripcion.mts` | 16 casos de acceso por vencimiento y gracia | No | No | No | ✅ | Pura |
| `test-fechas.mts` | 8 casos de fechas en hora de Bogotá (D-106) | No | No | No | ✅ | Correr también con `TZ=UTC` |
| `test-antispam.mts` | 9 casos de señuelo y tiempo mínimo (D-111) | No | No | No | ✅ | Pura |
| `test-whatsapp-plataforma.mts` | 7 casos del enlace de WhatsApp | No | No | No | ✅ | Pura |
| `test-seo.mts` | 15 casos de JSON-LD, sitemap y robots | No | No | No | ✅ | Pura |
| `guardia-db.ts` | Guardia compartida de los scripts con base (D-118) | Lee `DATABASE_URL` | No | No | ✅ | No imprime la URL |
| `test-guardia-db.mts` | 9 casos de la guardia | No | No | No | ✅ | Pura, con URLs inventadas |
| `test-404.mts` | 10 casos de la página 404 (D-109) | No | No | Sí | ✅ | Solo GET |
| `test-metadatos.mts` | 15 casos de títulos, descripciones y canonical | No | No | Sí | ✅ | Solo GET; toma un negocio del sitemap |
| `test-optimizador.mts` | 8 casos del optimizador de imágenes (D-101) | No | No | Sí | ✅ | Solo GET; necesita internet |
| `test-assets.mts` | 12 casos de íconos e imágenes para compartir | No | No | Sí | ✅ | Solo GET |

> **Actualización 2026-10-15:** `prisma/seed.ts` (fuera de `scripts/`) borraba todo y creaba
> cuentas con contraseña fija; se corrió por error contra desarrollo (DEUDAS §6.14). Ahora exige la
> guardia y `CONFIRMAR_SEED=borrar-todo` (D-120). La guardia se renombró a `scripts/guardia-db.ts`.

## Operaciones destructivas encontradas

Todas acotadas a datos que el propio script creó:

- **Pruebas con base de datos** (`test-tenant-isolation`, `test-booking-race`, `test-wompi-suscripcion`):
  `deleteMany` sobre citas, clientes, profesionales, servicios, usuarios, pagos, suscripciones y
  negocios **filtrados por los ids de los negocios cuyo slug empieza con su prefijo** (`test-iso-`,
  `test-race-`, `test-wompi-`); los planes de prueba se borran por nombre con prefijo. La limpieza
  corre al empezar y en `finally`; si falla, el script lo avisa con el prefijo a revisar.
- **`seed-demo.mts borrar`:** borra citas y usuarios del negocio con slug `demo-citas-rapidas` y
  después el negocio (el resto cae en cascada). No toca otros negocios.
- **`update` sobre datos propios:** el vencimiento y el estado de los negocios de prueba, y
  `totalVisitas`/`ultimaVisita` de los clientes del demo.
- No hay `DROP`, `TRUNCATE`, `UPDATE`/`DELETE` en SQL crudo ni `$executeRaw` en `scripts/`.

## Riesgos

1. ~~**Ninguna prueba se protege contra producción (D-118).**~~ **Resuelto el 2026-10-14:** las 3
   pruebas con base y `seed-demo.mts` llaman a `exigirBaseDeDesarrollo()` (`scripts/guardia-db.ts`)
   antes de cualquier consulta; abortan si `DATABASE_URL` no es del proyecto de desarrollo o local,
   salvo `PERMITIR_PRUEBAS_DB=1`. Prueba: `test-guardia-db.mts`.
2. **`migrate-mariadb-to-supabase.mjs` imprime contraseñas en la terminal** (`console.table` de las
   credenciales nuevas). Es seguro de re-ejecutar contra la base actual (aborta porque ya hay datos),
   pero contra un proyecto **vacío** (por ejemplo, el de producción recién creado) migraría la base
   local de MariaDB y dejaría contraseñas en el log de la terminal (ver §6.10 de DEUDAS).
3. **`seed-demo.mts crear`** deja un negocio visible en `/negocios` hasta que se borre.
4. **`test-booking-race`** agota el límite de reservas si se corre más de 2 veces por hora.

## Scripts que requieren OK explícito antes de correr

- `migrate-mariadb-to-supabase.mjs` — siempre. Ya cumplió su función (D-52).
- `seed-demo.mts` — `crear` y `borrar`: crear, capturar y borrar en la misma sesión.
- Cualquier prueba con base de datos **si el `.env` no apunta al proyecto de desarrollo**.

Las pruebas con base de datos contra desarrollo se corren sin pedir OK (decidido el 2026-10-14):
solo crean y borran sus propios datos con prefijo.

## Recomendaciones

1. ~~**D-118:** guardia contra producción.~~ Aplicada (`scripts/guardia-db.ts`). Al crear el
   proyecto de producción, **no** agregarlo a `PROYECTOS_DE_DESARROLLO`.
2. **`migrate-mariadb-to-supabase.mjs`:** decidir si se archiva o se borra (ya no hay MariaDB en el
   flujo). Si se conserva, escribir las contraseñas en un archivo fuera del repo (como hace
   `seed-demo.mts --cred`) en lugar de imprimirlas.
3. **Encabezados:** las 4 pruebas que no dicen si tocan la base (`test-acceso-suscripcion`,
   `test-fechas`, `test-tenant-isolation`, `test-booking-race`) podrían declararlo en la primera
   línea, como ya hacen las demás.
4. Mantener la tabla de `docs/HANDOFF.md` §2 como índice de comandos.

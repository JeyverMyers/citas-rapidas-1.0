# Deploy a Railway — checklist (Fase 8)

> Preparado el 2026-10-15. **Las credenciales las carga el usuario**: el agente no crea cuentas ni
> escribe llaves en ningún lado. Complementa `docs/DEPLOY-PLAN.md` (plan general) con los pasos
> concretos de Railway + Supabase de producción.

## 0. Estado del código (listo para Railway)

| Ítem | Estado |
|---|---|
| D-91 IP real en el límite por IP (`x-forwarded-for` desde la derecha) | ✅ |
| D-92 Cabeceras de seguridad (HSTS, `X-Frame-Options`, CSP mínima…) | ✅ |
| D-100 `NEXTAUTH_URL` local en localhost; producción con el dominio | ✅ (falta cargarla en Railway) |
| D-101 Optimizador de imágenes acotado | ✅ |
| D-15 Imágenes a Supabase Storage (`lib/storage.ts`) | ✅ (falta el bucket y las variables) |
| `package.json`: `build` con `prisma generate`, `postinstall`, `db:deploy`, Node 22.x, `sharp` | ✅ |
| D-118/D-120 Scripts y seed con guardia contra producción | ✅ |

**Decisiones abiertas antes de abrir al público** (no impiden un primer deploy de prueba):
- **D-114:** Next 14.2.35 sin parches (mitigación activa; migrar a Next 15 recomendado).
- **D-47:** consentimiento de datos (Ley 1581) en el formulario de contacto y el wizard.

---

## 1. Supabase de producción (proyecto NUEVO, no el de desarrollo)

1. Crear el proyecto en Supabase (región `us-east-1`, igual que desarrollo). **No** agregar su
   project-ref a `PROYECTOS_DE_DESARROLLO` (`scripts/guardia-db.ts`).
2. *Project Settings → Database → Connection string*:
   - `DATABASE_URL`: el **pooler** (puerto **6543**) con `?pgbouncer=true` al final.
   - `DIRECT_URL`: la conexión de **sesión** (puerto **5432**); la usan solo las migraciones.
3. *Project Settings → API*: copiar la **Project URL** (`SUPABASE_URL`) y la llave **service_role**
   (`SUPABASE_SERVICE_ROLE_KEY`). La service_role salta el RLS: solo va en Railway, nunca en el front.
4. Crear el bucket de imágenes (SQL Editor del proyecto de producción):
   ```sql
   insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
   values ('media', 'media', true, 2097152, array['image/jpeg', 'image/png', 'image/webp']);
   ```
5. Las tablas se crean con las migraciones (paso 3.3), no a mano.

## 2. Código en Railway

El repo no tiene remoto. Dos caminos (los dos los hace el usuario):
- **A (recomendado): GitHub.** Crear un repo **privado** en GitHub, `git remote add origin …` y
  `git push -u origin master`. En Railway: *New Project → Deploy from GitHub repo*. Cada push a
  `master` deploya solo.
- **B: CLI.** `npm i -g @railway/cli`, `railway login`, `railway init` y `railway up` desde la raíz
  del proyecto (sube la carpeta local; respeta `.gitignore`).

## 3. Configurar el servicio en Railway (antes del primer build)

1. **Dominio primero:** *Settings → Networking → Generate Domain* (`<algo>.up.railway.app`) o un
   dominio propio. Hace falta antes de cargar las variables, porque dos de ellas lo llevan y las
   `NEXT_PUBLIC_*` quedan fijas al compilar.
2. **Variables** (*Variables → Raw Editor*). Las 13:

   | Variable | Valor | Notas |
   |---|---|---|
   | `DATABASE_URL` | pooler 6543 de **producción** + `?pgbouncer=true` | Paso 1.2 |
   | `DIRECT_URL` | sesión 5432 de **producción** | Paso 1.2 |
   | `NEXTAUTH_SECRET` | 32+ caracteres al azar, **distinto** del de desarrollo | `openssl rand -base64 32` |
   | `NEXTAUTH_URL` | `https://<dominio>` | Sin `/` final |
   | `NEXT_PUBLIC_APP_URL` | `https://<dominio>` | Se fija al compilar |
   | `NEXT_PUBLIC_WHATSAPP_PLATFORM` | `+573015649474` | Se fija al compilar |
   | `WOMPI_ENV` | `sandbox` en el primer deploy; `production` al abrir | Ver paso 5 |
   | `WOMPI_PUBLIC_KEY` | `pub_test_…` / `pub_prod_…` | Mismo ambiente que `WOMPI_ENV` |
   | `WOMPI_PRIVATE_KEY` | `prv_test_…` / `prv_prod_…` | |
   | `WOMPI_INTEGRITY_SECRET` | `test_integrity_…` / `prod_integrity_…` | |
   | `WOMPI_EVENTS_SECRET` | `test_events_…` / `prod_events_…` | |
   | `SUPABASE_URL` | Project URL de producción | También se usa al compilar (`next.config`) |
   | `SUPABASE_SERVICE_ROLE_KEY` | service_role de producción | Solo servidor |

   Opcional: `PROXY_SALTOS=2` solo si se pone un CDN propio delante (Cloudflare). No cargar
   `PERMITIR_PRUEBAS_DB` ni `CONFIRMAR_SEED` en producción.
3. **Pre-deploy command** (*Settings → Deploy → Pre-deploy Command*): `npm run db:deploy`.
   Corre `prisma migrate deploy` una vez antes de levantar cada versión nueva; la primera vez crea
   las tablas con RLS. (No va dentro del build: así un `npm run build` local no migra desarrollo.)
4. **Build y start:** automáticos (Railpack): `npm run build` y `npm start` (`next start` toma el
   `PORT` de Railway). Node 22 por `engines`.
5. **Healthcheck** (opcional): *Settings → Deploy → Healthcheck Path* = `/robots.txt` (no toca la base).

## 4. Datos iniciales de producción (una vez, después del primer deploy)

En el SQL Editor de **producción**:

```sql
-- Plan (mismo que desarrollo)
insert into "PlanSuscripcion" (id, nombre, precio, "duracionDias", activo)
values (gen_random_uuid()::text, 'Plan Básico', 34900, 30, true);
```

Cuenta super_admin con una contraseña **nueva** (no reutilizar la de desarrollo). Generar el hash
en la máquina local, sin que la contraseña quede en el historial de la terminal:

```bash
node -e "process.stdout.write('Contraseña: ');process.stdin.once('data',d=>console.log(require('bcryptjs').hashSync(d.toString().trim(),10)))"
```

```sql
insert into "Usuario" (id, email, password, rol, nombre, activo)
values (gen_random_uuid()::text, 'owner@barberflow.com', '<hash bcrypt>', 'super_admin', 'Owner', true);
```

Los negocios se crean desde `/super-admin` (cada uno con su admin y su contraseña generada).

## 5. Wompi

1. **Primer deploy en sandbox** (`WOMPI_ENV=sandbox` + llaves `test_`): en el panel de Wompi
   (modo pruebas) → URL de eventos = `https://<dominio>/api/wompi/webhook`. Probar un pago con
   Nequi `3991111111` y ver que la suscripción se activa.
2. **Al abrir:** llaves `prod_` + `WOMPI_ENV=production` en Railway, y en el panel de Wompi
   (modo producción) la misma URL de eventos. Redeploy.

## 6. Verificación después del deploy (Fase 8.5)

Pruebas HTTP contra el dominio (no tocan la base; las que usan la base se niegan a correr contra
producción por la guardia de D-118):

```bash
TEST_BASE_URL=https://<dominio> npx tsx scripts/test-headers.mts
```
```bash
TEST_BASE_URL=https://<dominio> npx tsx scripts/test-404.mts
```
```bash
TEST_BASE_URL=https://<dominio> npx tsx scripts/test-assets.mts
```
```bash
TEST_BASE_URL=https://<dominio> npx tsx scripts/test-optimizador.mts
```

(`test-metadatos` y `test-assets` necesitan al menos un negocio activo en el sitemap.)

Checklist manual:
- [ ] Landing carga; Lighthouse 100/100/100 (`og:image`, `sitemap.xml` y canonical con el dominio).
- [ ] `/negocios` carga.
- [ ] Login del super_admin y creación de un negocio de prueba desde `/super-admin`.
- [ ] Login del admin del negocio; el dashboard carga sin errores.
- [ ] Subir un logo: la URL guardada empieza con `https://<project-ref>.supabase.co/storage/v1/object/public/media/` y la imagen se ve.
- [ ] Reserva de prueba en `/c/<slug>` (y borrarla después).
- [ ] Wompi: el checkout genera la URL firmada y el webhook activa la suscripción (paso 5).
- [ ] **D-91:** pedir `/api/disponibilidad?...` con `X-Forwarded-For: 8.8.8.8` y en Supabase revisar
      `select key from "RateLimit" where key like 'disponibilidad:%'`: la clave debe tener **tu** IP,
      no `8.8.8.8`. Si aparece una IP de Railway/Fastly para todos, subir `PROXY_SALTOS`.
- [ ] RLS activa en todas las tablas: `select relname from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relkind='r' and not c.relrowsecurity;` → 0 filas.
- [ ] Variables no filtradas al cliente: en el navegador, buscar en el código fuente de la página
      `service_role`, `prv_`, `prod_integrity`, `prod_events`, `DATABASE_URL` → 0 resultados.
- [ ] Logs de Railway sin errores de Prisma ni de storage.

## 7. Si algo falla

- **Build falla:** pegar el log de Railway; no reintentar a ciegas.
- **Pre-deploy (`migrate deploy`) falla:** el proyecto de producción es nuevo y vacío; revisar
  `DIRECT_URL`. Si quedó a medias, borrar y recrear el proyecto de Supabase.
- **La app no arranca o el login no vuelve:** revisar `NEXTAUTH_URL` (dominio exacto, https, sin `/`).
  Railway permite volver al deploy anterior desde *Deployments → Redeploy*.
- **Las imágenes no se ven:** `SUPABASE_URL` tiene que estar cargada **antes** del build (la lee
  `next.config`); redeployar después de cargarla.

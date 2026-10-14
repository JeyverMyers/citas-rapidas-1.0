# Citas Rápidas

SaaS multi-nicho de reservas para negocios de Colombia: barberías, uñas, spa, tatuajes y
similares. Cada negocio tiene su página pública de reservas y un panel para su agenda,
profesionales, servicios, clientes y suscripción.

**Stack:** Next.js 14 (App Router) · TypeScript · Prisma 5.22 · PostgreSQL (Supabase) ·
NextAuth (credenciales + JWT) · Tailwind + shadcn/ui · Wompi (pagos de la suscripción).

Multi-tenant: todas las tablas llevan `negocioId` y toda consulta filtra por él. Las reglas de
trabajo están en `CONSTITUTION.md`; el punto de entrada para agentes es `CLAUDE.md`.

## Requisitos

- Node.js 18.17 o superior.
- Un proyecto de Supabase (PostgreSQL). No hace falta una base local.

## Arranque

```bash
cp .env.example .env
# Completa las variables (ver abajo)

npm install
npx prisma migrate deploy   # aplica prisma/migrations a la base
npx prisma generate
npm run dev                 # http://localhost:3000
```

Si `prisma generate` falla con `EPERM` en Windows, detén `npm run dev` y vuelve a intentarlo.

## Variables de entorno

| Variable | Uso |
|---|---|
| `DATABASE_URL` | Conexión de la app: pooler de Supabase (puerto 6543, `?pgbouncer=true`) |
| `DIRECT_URL` | Conexión directa (puerto 5432), solo para migraciones |
| `NEXTAUTH_SECRET`, `NEXTAUTH_URL` | NextAuth |
| `NEXT_PUBLIC_APP_URL` | URL pública https de la app; Wompi vuelve a ella después del pago (no acepta `localhost`: en desarrollo, un túnel como ngrok) |
| `WOMPI_ENV` | `sandbox` o `production` |
| `WOMPI_PUBLIC_KEY`, `WOMPI_PRIVATE_KEY`, `WOMPI_INTEGRITY_SECRET`, `WOMPI_EVENTS_SECRET` | Llaves de Wompi; deben corresponder a `WOMPI_ENV` o la app se niega a cobrar |

`.env.example` todavía no lista todas estas variables (pendiente en D-46, `docs/DEUDAS.md`).
Nunca subas `.env` al repositorio.

## Migraciones

El esquema vive en `prisma/schema.prisma`. No se usa `prisma db push`. Para un cambio de esquema:

1. Generar el SQL contra la base actual:
   `npx prisma migrate diff --from-schema-datasource prisma/schema.prisma --to-schema-datamodel prisma/schema.prisma --script --output <carpeta>/migration.sql`
2. Si crea una tabla, agregar al final `ALTER TABLE "<Tabla>" ENABLE ROW LEVEL SECURITY;`.
3. Aplicar con `npx prisma migrate deploy` y verificar con `npx prisma migrate status`.

Detalle y precauciones en `docs/DEUDAS.md` §6.2.

## Pruebas

Scripts en `scripts/`, sin framework de pruebas. Se corren con `tsx`, por ejemplo:

```bash
npx tsx --tsconfig tsconfig.json scripts/test-wompi-suscripcion.mts
```

Crean datos temporales con prefijo propio en la base configurada y los borran al terminar.

## Estructura

| Ruta | Qué hay |
|---|---|
| `app/page.tsx`, `app/negocios/` | Landing de la plataforma y directorio de negocios |
| `app/(public)/c/[slug]/` | Página pública y reserva de cada negocio |
| `app/(dashboard)/` | Panel del negocio |
| `app/(superadmin)/super-admin/` | Panel del super-admin |
| `app/api/` | Endpoints (citas, disponibilidad, Wompi, contacto…) |
| `lib/` | Autenticación, guardas multi-tenant, disponibilidad, suscripciones, Wompi |
| `prisma/` | Esquema y migraciones |
| `docs/` | Deudas técnicas, diseño y traspaso entre sesiones |

## Cuentas de desarrollo

No se documentan credenciales en el README. `prisma/seed.ts` no se ha verificado contra
PostgreSQL desde la migración a Supabase.

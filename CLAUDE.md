# CLAUDE.md — Resumen operativo para agentes

> Este archivo es el punto de entrada. **NO reemplaza a `CONSTITUTION.md`.**
> Antes de escribir código, leer los archivos indicados abajo.

---

## Qué es este proyecto

**Citas Rápidas** — SaaS multi-nicho de gestión de citas para barberías, uñas, 
spa, tatuajes y similares. Next.js 14 (App Router) fullstack + Prisma + PostgreSQL (Supabase). 
Multi-tenant con `negocioId` en todas las tablas. Suscripciones vía Wompi (Colombia).

- **Usuario:** Jeyver Ballesteros Aguas
- **Ubicación:** Colombia (America/Bogota)
- **Idioma de trabajo:** Español
- **Repo local:** `C:\xampp\htdocs\Barberia\barberflow`

---

## Orden de lectura al iniciar sesión

1. **Este archivo** (`CLAUDE.md`) — 3 min
2. **`CONSTITUTION.md`** secciones §7 (estado), §12 (seguridad), §13 (reglas), §19 (prioridades)
3. **`CHANGELOG.md`** — últimas 2 entradas
4. **`docs/DEUDAS.md`** — solo las deudas 🔴 Críticas y 🟠 Altas abiertas
5. **`docs/HANDOFF.md`** — si existe, contexto de la última sesión

Después: NO leas más. Esperá la tarea concreta. Cada tarea carga solo 
los archivos que necesita.

---

## Top 5 reglas críticas

1. **Multi-tenant:** TODO query filtra por `negocioId`. Excepción solo 
   para `super_admin`. NUNCA usar spread condicional 
   `...(session.negocioId && { negocioId })` → es fail-open. Usar 
   guard explícito con `TenantError`.
2. **Webhooks:** verificar HMAC con `crypto.timingSafeEqual` **ANTES** 
   de leer o escribir en DB. Idempotencia por ID de evento único.
3. **Estado desde DB, no JWT:** `requireSession()` no basta. Releer 
   `usuario.activo`, `negocio.activo` y suscripción en operaciones 
   sensibles.
4. **Cambios < 30 líneas** por edición. `tsc --noEmit` entre cambios. 
   Si falla, PARAR.
5. **Un fix por commit.** No commitear sin OK explícito del usuario. 
   Actualizar `CHANGELOG.md` + `docs/DEUDAS.md` en cada cierre.

---

## Mapa rápido — dónde vive cada cosa

| Quiero... | Voy a... |
|---|---|
| Reglas de trabajo y arquitectura | `CONSTITUTION.md` |
| Historial de cambios por fase | `CHANGELOG.md` |
| Deudas técnicas y su estado | `docs/DEUDAS.md` |
| Contexto de la última sesión | `docs/HANDOFF.md` |
| Config NextAuth | `lib/auth.ts` |
| Guards multi-tenant | `lib/tenant.ts` |
| Disponibilidad y slots | `lib/availability.ts` |
| Holds temporales | `lib/holds.ts` |
| Validaciones Zod | `lib/validations.ts` |
| Schema Prisma | `prisma/schema.prisma` |
| API endpoints | `app/api/*/route.ts` |
| Panel admin | `app/(dashboard)/*` |
| Panel super-admin | `app/(superadmin)/super-admin/*` |
| Reserva pública | `app/(public)/c/[slug]/*` |

---

## Comandos frecuentes

```powershell
cd C:\xampp\htdocs\Barberia\barberflow

npm run dev                    # Levantar servidor (puerto 3000)
npx tsc --noEmit              # Verificar tipos
git status --short            # Ver cambios
npx prisma migrate status     # Estado de migraciones
npx prisma generate           # Regenerar cliente (matar node antes si EPERM)
```

**Backup DB:**
```powershell
# Supabase Dashboard → Database → Backups (o pg_dump con DIRECT_URL)
```

**Túnel HTTPS para Wompi/Meta:**
```powershell
ngrok http 3000
```

**Prisma en este proyecto (PostgreSQL/Supabase):** las migraciones van por `DIRECT_URL` y cada tabla nueva lleva `ENABLE ROW LEVEL SECURITY`. Flujo: 
`migrate diff --script --output <archivo>` + `migrate deploy`. Ver §6 de 
`docs/DEUDAS.md`.

---

## Reglas de trabajo con el agente

- El agente **propone diffs**, el usuario **aplica** en VS Code
- Agente **NO ejecuta** comandos en la terminal del usuario (solo propone)
- Agente **NO commitea** sin OK explícito
- Si algo no está claro → **PARAR** y preguntar (§13.17)
- Un fix a la vez, un commit por fix
- Si detectás deuda fuera de alcance → registrar en `DEUDAS.md`, no 
  arreglar en el mismo commit

---

## Referencias detalladas

- Arquitectura completa: `CONSTITUTION.md` §4
- Multi-tenant: `CONSTITUTION.md` §5
- Seguridad: `CONSTITUTION.md` §12
- Reglas de trabajo: `CONSTITUTION.md` §13
- Orden de prioridades: `CONSTITUTION.md` §19
- Deudas técnicas: `docs/DEUDAS.md`
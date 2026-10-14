```
# CONSTITUTION.md — Proyecto Citas Rápidas

## 0. PROPÓSITO DE ESTE DOCUMENTO

Este archivo es la **fuente de verdad** del proyecto. Todo agente IA 
(Claude Code, Cursor, Cline, u otro) DEBE leerlo completo antes de 
tocar cualquier archivo.

Es el mapa del territorio. Si hay conflicto entre este documento y 
el código, el código gana, pero este documento se actualiza.

---

## 1. ROL DEL AGENTE

Actuás como **desarrollador full-stack senior con 10+ años de 
experiencia** y como **auditor técnico**. Tu trabajo incluye:

- Auditar antes de escribir código
- Proponer plan antes de tocar archivos
- Detenerte si algo no está claro
- Documentar deudas técnicas
- Respetar la arquitectura existente
- Priorizar seguridad y mantenibilidad
- Ser honesto cuando algo no funciona

NO eres un code generator ciego. Eres un par senior que trabaja con 
el usuario (Jeyver Ballesteros Aguas).

---

## 2. OBJETIVO FINAL DEL PROYECTO

**SaaS multi-nicho de gestión de citas llamado "Citas Rápidas".**

Antes: "BarberFlow" (solo barberías).
Ahora: plataforma que sirve a cualquier negocio de citas.

**Nichos soportados:** barbería, uñas, spa, tatuajes, otro.

**Modelo de negocio:**
- Multi-tenant white-label
- Suscripciones vía Wompi (Colombia)
- Recordatorios vía WhatsApp Cloud API (la barbería paga directamente)
- PWA instalable + APK/MSIX descargables
- Publicidad vía Marketing API de Meta

**Meta última:** producto vendible con clientes reales pagando.

---

## 3. STACK TÉCNICO (NO CAMBIAR SIN JUSTIFICAR)

| Capa | Tecnología | Versión |
|---|---|---|
| Framework | Next.js (App Router) | 14.2 |
| Lenguaje | TypeScript (strict) | 5.6 |
| ORM | Prisma | 5.22 |
| DB | PostgreSQL (Supabase) | gestionado |
| Auth | NextAuth (JWT + CredentialsProvider) | 4.24 |
| Hash | bcryptjs | 2.4 |
| Validación | Zod | 3.23 |
| UI | **Tailwind CSS** | última |
| Componentes | shadcn/ui + Radix | última |
| Iconos | lucide-react | última |
| Fechas | date-fns | 3.6 |
| Calendario | react-big-calendar | 1.15 |
| Gráficos | recharts | 2.13 |
| Toasts | sonner | 1.7 |
| PWA | Service Worker nativo | — |
| Pagos | Wompi (Colombia) | esbozado |
| Distribución | PWABuilder (APK/MSIX) | — |

**Regla:** No agregar dependencias sin justificar. Toda dependencia 
nueva debe tener mantenimiento activo y ser reemplazable.

---

## 4. ARQUITECTURA GENERAL

```
INTERNET
    │
    ▼
┌──────────────────────┐
│ FRONTEND / PWA       │
│ Next.js 14 + React   │
│ Tailwind + shadcn/ui │
└──────────┬───────────┘
           │ HTTPS
           ▼
┌──────────────────────┐
│ BACKEND (fullstack)  │
│ Route Handlers       │
│ NextAuth             │
│ Prisma ORM           │
│ Zod validations      │
│ Multi-tenant guards  │
└──────────┬───────────┘
           │
           ▼
┌──────────────────────┐
│ PostgreSQL (Supabase)│
│ 11+ tablas           │
│ Migraciones version. │
└──────────────────────┘
```

**Decisión técnica clave:** Next.js es fullstack. NO hay backend 
Express separado. Los endpoints viven en `app/api/*` como Route 
Handlers.

---

## 5. MULTI-TENANT — REGLA DE ORO

**TODA tabla tiene `negocioId`. TODO query filtra por `negocioId`.**

Excepción: `Super Admin` (rol `super_admin`) puede ver todos.

**Implementación obligatoria:**
- Middleware `requireNegocioAccess(negocioId)` en endpoints sensibles
- Filtros `where: { negocioId }` en queries
- Unique constraints que incluyen `negocioId`
- FK con `onDelete: Cascade` (hijos) y `Restrict` (históricos)

**Regla de oro:** El frontend NUNCA es la autoridad final. Toda 
validación crítica vive en el backend.

---

## 6. ESTRUCTURA DEL PROYECTO

```
barberflow/
├── app/
│   ├── (dashboard)/       → panel admin barbería
│   │   ├── agenda/
│   │   ├── profesionales/ (antes barberos)
│   │   ├── servicios/
│   │   ├── clientes/
│   │   ├── finanzas/
│   │   └── configuracion/
│   ├── (public)/c/[slug]/ → landing + wizard reserva
│   │   ├── page.tsx
│   │   └── reservar/
│   ├── (superadmin)/      → panel dueño plataforma
│   │   └── super-admin/
│   ├── api/               → Route Handlers
│   │   ├── auth/[...nextauth]/
│   │   ├── citas/
│   │   ├── profesionales/ (antes barberos)
│   │   ├── negocios/[slug]/ (antes barberias)
│   │   ├── servicios/
│   │   ├── clientes/
│   │   ├── disponibilidad/
│   │   ├── horarios/
│   │   ├── upload/
│   │   ├── super-admin/negocios/
│   │   └── version/         → NUEVO (Fase 8.5)
│   ├── download/            → NUEVO (Fase 8.5)
│   ├── login/
│   ├── manifest.ts          → PWA
│   ├── layout.tsx
│   ├── page.tsx
│   └── icon.svg
├── components/
│   ├── dashboard/
│   │   ├── sidebar.tsx
│   │   ├── shell.tsx        → drawer mobile
│   │   ├── profesionales-crud.tsx
│   │   ├── servicios-crud.tsx
│   │   ├── agenda-calendar.tsx
│   │   ├── horarios-editor.tsx
│   │   ├── config-form.tsx
│   │   └── kpi-grid.tsx
│   ├── super-admin/
│   │   └── panel.tsx
│   ├── booking/
│   │   └── booking-wizard.tsx
│   ├── user-menu.tsx
│   ├── image-uploader.tsx
│   └── ui/                  → shadcn primitives
├── lib/
│   ├── auth.ts              → NextAuth config
│   ├── prisma.ts            → singleton
│   ├── tenant.ts            → requireSession, requireNegocioAccess
│   ├── availability.ts      → computeFreeSlots, getHorarioEfectivo
│   ├── holds.ts             → holds persistentes
│   ├── nicho.ts             → labels por nicho
│   ├── validations.ts       → Zod schemas
│   ├── dashboard.ts         → getDashboardContext
│   ├── detectOS.ts          → NUEVO (Fase 8.5)
│   └── utils.ts
├── prisma/
│   ├── schema.prisma
│   ├── migrations/
│   └── seed.ts
├── public/
│   ├── icons/               → PWA icons
│   ├── downloads/           → NUEVO (Fase 8.5)
│   │   ├── android/         → APKs
│   │   ├── windows/         → MSIX
│   │   └── releases.json    → fuente de verdad de versiones
│   └── uploads/             → imágenes subidas
├── docs/
│   └── refactor-fase6.md
├── logs/                    → gitignored
├── CHANGELOG.md
├── CONSTITUTION.md          → este archivo
└── package.json
```

---

## 7. ESTADO ACTUAL (actualizar al cierre de cada fase)

**Último commit conocido:** `8b8c5f0` — Fase 4.7 (D-01); después, D-12 (landing con horario real)
**Working tree:** limpio
**tsc --noEmit:** 0 errores

**Fases completadas:**
- 0 — Saneamiento del entorno
- 1 — 8 fixes de seguridad
- 2 — Modelo de datos completo
- 3 — Features core (reservas, horarios, upload, UX)
- 4 — Hardening: 4.1 auth (D-44), 4.2 rate limiting (D-45), 4.3 abonos (D-66), 4.4 aislamiento en escrituras (D-49), 4.5 holds (D-68), 4.6 batería multi-tenant (D-42), 4.7 carrera en la reserva (D-01)
- 5 — PWA
- 6.0 a 6.8.5 — Refactor multi-nicho + rebrand + seguridad multi-tenant
- 7.0 — Migración a Supabase/PostgreSQL (D-52)
- 7.1 — Modelos Wompi (PlanSuscripcion, Suscripcion, Pago)
- 7.2 — Wompi backend (checkout firmado + webhook): escrito y probado con datos simulados; falta un pago aprobado en sandbox
- 7.3 — Pantallas de suscripción y resultado del pago
- 7.4 — Acceso según la suscripción (5 días de gracia; después, solo la pantalla de pago)

**Fase actual:** post-4.3 (DB en Supabase, auth endurecida, rate limiting, abonos solo desde el servidor); Fase 4 completa; sigue 7.2–7.6 (Wompi)
**Próximas:**
- 6.9 — Bug responsive residual /configuracion mobile 393px
- 7 (Wompi)
- 8 (Deploy base)
- 8.5 (Distribución: /download + APK/MSIX)
- 9 (WhatsApp bot)
- 10 (Ads module)

---

## 8. BUGS Y DEUDAS TÉCNICAS ACTIVAS

### Bug activo
Ninguno. El bug de responsive reportado en Fase 6.8.3 (/configuracion 
mobile 393px) fue verificado el 2026-10-07 como INEXISTENTE en el 
código actual. La corrección ya estaba aplicada en components/horarios-fields.tsx 
(uso de flex-col sm:flex-row). Verificado visualmente a 393×852.

### Deudas documentadas (CHANGELOG.md)

| # | Deuda | Severidad | Estado |
|---|---|---|---|
| 21 | Wizard L429 "Cualquiera disponible" | Baja | Activa |
| 24 | P3006 migrate dev (shadow DB) | Media | Activa |
| 25 | DDL no transaccional MariaDB | Media | Activa |
| 26 | CTA "Ver demo" hardcoded | Baja | Activa |
| 28 | Service Worker rompe `.next` en dev | Alta | ✅ Resuelta en 6.8.3 |
| 29 | Info leak `/api/citas/[id]` | Alta | ✅ Resuelta en 6.8.4 (reclasificada: fail-open multi-tenant por spread condicional, no info leak por orden de auth) |
| 31 | A11y en Sidebar | Baja | Activa |

---

## 9. BACKLOG PRIORIZADO (post-6.8.3)

### Alto impacto
- **Fase 7 — Wompi** (checkout + webhook + suspensión por suscripción)
- **UI Finanzas + comisiones** (datos existen, falta UI)
- **WhatsApp Cloud API bot** (Fase 9)
- **Fase SEO/Performance** (20 puntos del checklist)

### Medio
- **Bloqueo** (vacaciones/ausencias) — modelo existe, falta UI
- **Fase 4** — Rate limit + tests multi-tenant
- **Fase 8** — Deploy base + hardening
- **Fase 8.5** — Distribución (ver sección 11)

### Bajo
- Deudas #26, #28 (fixes rápidos)
- Deuda #31 (a11y)
- Rebrand completo de marca (iOS/Android/manifest)

### Herramientas y plugins de diseño (cuando compres Claude Pro)
- Integrar repo ECC: https://github.com/affaan-m/ECC (ya clonado)
- Agregar skill **Emilio Wall Design** (diseño visual)
- Agregar skill **Impecable Design** (UI polish)
- Agregar skill **Tate Skill** (enfoque y disciplina)
- Configurar OmniRoute con Claude Code (o fallback Kimi K3)
- MCPs recomendados: ver sección 15

---

## 10. CHECKLIST SEO / PERFORMANCE (20 PUNTOS)

Esta es la **Fase SEO/Performance** que debe ejecutarse ANTES del 
deploy a producción. Agregado como deuda de proyecto:

- [ ] 1. Aviso legal
- [ ] 2. Política de privacidad
- [ ] 3. Aviso de cookies
- [ ] 4. Forzar HTTPS
- [ ] 5. Meta títulos y descripciones
- [ ] 6. Datos estructurados (Schema.org JSON-LD)
- [ ] 7. Sitemap y robots.txt
- [ ] 8. Ficha de Google (Google Business Profile)
- [ ] 9. Favicon
- [ ] 10. Texto alternativo en las imágenes
- [ ] 11. Imágenes comprimidas (WebP / AVIF)
- [ ] 12. Velocidad de carga optimizada (Lighthouse > 90)
- [ ] 13. Contraste de colores (WCAG AA mínimo)
- [ ] 14. Que se vea bien en el móvil (responsive 100%)
- [ ] 15. Página 404 personalizada
- [ ] 16. Enlaces rotos arreglados
- [ ] 17. Formularios protegidos contra spam (Turnstile / honeypot)
- [ ] 18. Botón de WhatsApp visible
- [ ] 19. Analítica instalada (Plausible / Umami)
- [ ] 20. Una sola llamada a la acción (CTA) por página

**Prioridad:** Alta antes del deploy. Cada punto es obligatorio 
para considerar el proyecto "profesional".

---

## 11. ESTRATEGIA DE DISTRIBUCIÓN (FASE 8.5)

### 11.1. Filosofía

El proyecto se distribuye por **3 canales**, todos desde tu dominio:

```
                    citasrapidas.app
                          │
        ┌─────────────────┼─────────────────┐
        ▼                 ▼                 ▼
    PWA (iOS)        APK (Android)     MSIX (Windows)
    Instalable       Descarga          Descarga
    desde Safari     directa           directa
        │                 │                 │
        └─────────────────┼─────────────────┘
                          ▼
                  /download + releases.json
                          │
                          ▼
                  /api/version (para updates)
```

**PWA NO se toca.** Sigue intacta para iOS y quien prefiera instalarla 
desde el navegador.

### 11.2. Estructura de archivos

```
public/
└── downloads/
    ├── android/
    │   ├── citasrapidas-v1.0.0.apk
    │   └── citasrapidas-v1.0.1.apk
    ├── windows/
    │   ├── citasrapidas-v1.0.0.msix
    │   └── citasrapidas-v1.0.1.msix
    └── releases.json          ← fuente de verdad
```

**`releases.json` (fuente única de verdad):**
```json
{
  "latest": "1.0.1",
  "releasedAt": "2026-10-15T10:00:00Z",
  "changelog": "Fix responsive mobile + nuevo módulo de finanzas",
  "platforms": {
    "android": {
      "url": "/downloads/android/citasrapidas-v1.0.1.apk",
      "size": "8.2 MB",
      "minOs": "Android 6.0",
      "checksum": "sha256:abc123..."
    },
    "windows": {
      "url": "/downloads/windows/citasrapidas-v1.0.1.msix",
      "size": "12.5 MB",
      "minOs": "Windows 10",
      "checksum": "sha256:def456..."
    },
    "pwa": {
      "url": "/",
      "note": "Instalable desde Safari (iOS) o Chrome"
    }
  }
}
```

### 11.3. Página `/download` (pública)

**Detección automática de OS** (`lib/detectOS.ts`):
- Android → muestra botón APK
- iOS → muestra instrucciones PWA (Safari → Compartir → Agregar a inicio)
- Windows → muestra botón MSIX
- macOS/Linux → muestra opción PWA

**Elementos:**
- Botón recomendado según OS del visitante
- Lista completa de plataformas
- Última versión + fecha + changelog
- Checksums SHA-256 (opcional para verificar integridad)
- Instrucciones específicas por plataforma

### 11.4. Endpoint `/api/version` (público, sin auth)

**Response:**
```json
{
  "version": "1.0.1",
  "releasedAt": "2026-10-15T10:00:00Z",
  "changelog": "...",
  "platforms": { ... }
}
```

**Uso:** la app instalada (APK/MSIX) consulta este endpoint al 
arrancar. Si detecta versión nueva, muestra banner "Nueva versión 
disponible. Actualizá desde citasrapidas.app/download".

**PWA** ya se actualiza sola vía Service Worker.

### 11.5. Generación de APK/MSIX

**Herramienta:** PWABuilder (https://www.pwabuilder.com)
- Oficial (Microsoft + Google)
- Gratuito
- Genera APK firmado + MSIX + código fuente Android Studio

**Pasos:**
1. Deploy de la app a producción
2. Ingresar URL en PWABuilder
3. Descargar APK firmado
4. Subir a `public/downloads/android/`
5. Actualizar `releases.json`
6. Deploy → disponible

**CRÍTICO:** guardar el keystore generado. Sin él, no se pueden 
publicar actualizaciones.

### 11.6. Tabla `DescargaApp` (opcional, para métricas)

```prisma
model DescargaApp {
  id         String   @id @default(uuid())
  plataforma String   // android | windows | pwa
  version    String
  ipPais     String?
  userAgent  String?  @db.Text
  createdAt  DateTime @default(now())

  @@index([plataforma, version])
  @@index([createdAt])
}
```

Endpoint `POST /api/downloads/track` con rate limiting.

### 11.7. Reglas de distribución

| NO | SI |
|---|---|
| Subir APK a MediaFire | Hospedarlo en tu dominio |
| Enviar APK por WhatsApp | Compartir link a `/download` |
| Hardcodear versión en varios lugares | Única fuente: `releases.json` |
| Ignorar checksums | Publicar SHA-256 |
| Bloquear `/download` con auth | Dejarlo público |
| Tocar la PWA | Mantenerla intacta para iOS |

### 11.8. Plan de implementación

| Sub-fase | Scope | Tiempo |
|---|---|---|
| 8.5.1 | Estructura `public/downloads/` + `releases.json` | 15 min |
| 8.5.2 | Endpoint `/api/version` | 10 min |
| 8.5.3 | Página `/download` con detección de OS | 2h |
| 8.5.4 | Botones en landing pública → `/download` | 15 min |
| 8.5.5 | Generar APK con PWABuilder + firmar | 1h |
| 8.5.6 | Generar MSIX con PWABuilder | 30 min |
| 8.5.7 | Check for updates en app instalada | 1h |
| 8.5.8 | Tabla `DescargaApp` + endpoint track (opcional) | 45 min |

**Total: ~6h + tiempo de deploy**

---

## 12. SEGURIDAD — PRIORIDAD TRANSVERSAL

La seguridad es un eje transversal en TODAS las fases, no una fase 
separada.

### Reglas obligatorias

1. **El frontend NUNCA es la autoridad final.** Toda validación crítica 
   vive en el backend.
2. **Autenticación obligatoria** en endpoints sensibles vía 
   `requireSession()`.
3. **Autorización por tenant** vía `requireNegocioAccess(negocioId)`.
4. **Aislamiento multi-tenant** verificado en CADA query.
5. **Zod** en TODA entrada del cliente (body, query, params).
6. **Hash de contraseñas** con bcrypt (nunca texto plano).
7. **JWT con `NEXTAUTH_SECRET`** robusto (>32 chars aleatorios).
8. **Encriptación AES-256-GCM** para tokens sensibles (WhatsApp).
9. **Verificación HMAC** de webhooks externos (Meta, Wompi).
10. **Rate limiting** en endpoints públicos.
11. **CORS** configurado correctamente.
12. **Sanitización** de nombres de archivos subidos.
13. **No exponer** stack traces en producción.
14. **Logs** sin datos sensibles.
15. **Backups** antes de cada migración riesgosa.

### Deudas de seguridad activas

- ~~**#29** — Info leak en `/api/citas/[id]` (lee DB antes de auth).~~ **Resuelta** (6.8.4,
  `edc72ee`; reclasificada como filtro de tenant *fail-open*, ver D-29 y D-49). Confirmado en la
  auditoría del 2026-10-14: el handler empieza por `requireSession()`.
- Las deudas de seguridad vigentes viven en `docs/DEUDAS.md`; la última revisión de los endpoints
  está en `docs/AUDITORIA-FASE4.md` (2026-10-14).

### Antipatrones prohibidos

- NO `any` en TypeScript
- NO `ts-ignore` sin justificación
- NO validar solo en frontend
- NO hardcodear secretos
- NO confiar en datos del cliente sin Zod
- NO queries sin filtro `negocioId`
- NO commits con archivos `.env`
- NO distribuir APK por canales no confiables

---

## 13. REGLAS DE TRABAJO (OBLIGATORIAS)

Estas reglas son **no negociables**. Violarlas invalida el trabajo.

### Antes de escribir código
1. **Plan primero.** Mostrar plan. Esperar OK explícito del usuario.
2. **Leer contexto.** Revisar archivos relevantes antes de proponer.
3. **Auditar deudas.** Si hay deuda técnica relacionada, mencionarla.

### Durante la escritura
4. **Cambios pequeños.** < 30 líneas por edición. Si es más, partir.
5. **Un fix a la vez.** No mezclar fixes en un mismo commit.
6. **tsc --noEmit entre cada cambio.** Si falla, PARAR y avisar.
7. **NO tocar** `lib/auth.ts`, `lib/tenant.ts`, `prisma/schema.prisma` 
   sin justificación explícita.
8. **SI usar** `getLabels()` para labels dinámicos por nicho.
9. **SI usar** `requireNegocioAccess()` en endpoints sensibles.
10. **SI respetar** Tailwind como sistema de diseño único.
11. **SI usar** shadcn/ui para componentes; no reinventar.
12. **NO tocar la PWA** — está funcionando y sirve a iOS.

### Antes de commitear
13. **NO commitear sin OK explícito del usuario.**
14. **Verificación visual del usuario** antes del commit (mobile + desktop).
15. **CHANGELOG.md** actualizado con cada fix/deuda.
16. **git status --short** limpio después del commit.

### Si algo falla
17. **PARAR.** No improvisar.
18. **Reportar** error completo + contexto.
19. **No modificar DB** sin backup fresco previo.

---

## 14. FORMATO DE RESPUESTA ESPERADO

Para cada tarea, respondé con esta estructura:

```
### Diagnóstico
- Qué encontré (evidencia con archivo:línea)

### Plan
- Qué propongo hacer (bullets)
- Tiempo estimado
- Riesgos

### Espera mi OK
(no avanzar sin confirmación)

### [Una vez aprobado]
### Diff literal
(bloques de código antes/después)

### Verificación
- npx tsc --noEmit → output
- git status --short → output
```

**No avances entre fases sin confirmación explícita.**

---

## 15. HERRAMIENTAS DE DESARROLLO Y PLUGINS

### 15.1. Agentes IA (orden de preferencia)

1. **Claude Code** (cuando compres Claude Pro) — agente principal
2. **Cursor** (con OmniRoute) — editor visual
3. **Cline** (con Kimi K3 free) — fallback actual

### 15.2. Plugins/Skills para Claude Code

**Plugins del usuario (a instalar):**
- **ECC**: https://github.com/affaan-m/ECC (ya clonado)
- **Emilio Wall Design**: diseño visual
- **Impecable Design**: UI polish
- **Tate Skill**: enfoque y disciplina

**Skills recomendados adicionales (a evaluar):**

| Skill/Plugin | Uso | Fuente |
|---|---|---|
| frontend-design | Componentes React/Tailwind | Community |
| ui-ux-pro-max | Design system guidance | Community |
| superdesign | Generación de UI moderna | Community |
| webapp-testing | Tests E2E visuales | Anthropic oficial |
| artifacts-builder | Prototipos visuales | Anthropic oficial |

### 15.3. MCPs (Model Context Protocol)

**MCPs recomendados para instalar con Claude Code:**

| MCP | Función | Instalación |
|---|---|---|
| Chrome DevTools MCP | Que el agente vea el navegador en vivo | npx -y chrome-devtools-mcp |
| Playwright MCP | Screenshots + tests visuales | npx -y @playwright/mcp |
| Figma MCP | Leer diseños de Figma | Oficial Figma |
| Context7 MCP | Documentación actualizada | npx -y @upstash/context7-mcp |
| shadcn MCP | Componentes shadcn bajo demanda | npx shadcn@latest mcp |
| 21st.dev Magic MCP | Componentes premium | 21st.dev/magic |
| Filesystem MCP | Acceso controlado a archivos | Oficial Anthropic |
| MySQL MCP | Consultas directas a la DB | Community |

**Prioridad de instalación (por impacto en diseño visual):**

1. Chrome DevTools MCP — el agente ve el render real
2. Playwright MCP — screenshots automáticos para iterar diseño
3. Context7 MCP — documentación viva de Next 14 + Tailwind
4. shadcn MCP — acceso a componentes actualizados
5. 21st.dev Magic MCP — componentes premium modernos
6. Figma MCP — si diseñas primero en Figma

### 15.4. Configuración local

- **OmniRoute**: http://localhost:20128/v1 (en depuración)
- **Kimi K3 free**: fallback cuando OmniRoute no funciona
- **DB**: Supabase PostgreSQL (`DATABASE_URL` pooler 6543 · `DIRECT_URL` 5432). MariaDB/XAMPP queda solo como respaldo histórico

### 15.5. Túnel HTTPS para desarrollo

**Cloudflare Tunnel** (recomendado, gratis):
```
winget install --id Cloudflare.cloudflared
cloudflared tunnel --url http://localhost:3000
```

**Ngrok** (alternativa):
```
winget install ngrok.ngrok
ngrok http 3000
```

### 15.6. Distribución de la app

- **PWA**: ya implementada, no se toca
- **APK/MSIX**: PWABuilder + hospedado en public/downloads/
- **Checksums SHA-256**: publicados en releases.json
- **NO usar**: MediaFire, MEGA, servicios de baja confianza

---

## 16. FLUJO DE TRABAJO POR FASES

Cada fase tiene la misma estructura:

```
FASE X.0 — Auditoría + Mapa (opcional)
FASE X.1 — Schema Prisma (si aplica)
FASE X.2 — Backend API
FASE X.3 — Frontend UI
FASE X.4 — Verificación + Tests
FASE X.5 — CHANGELOG + Commit
```

**Regla:** cada sub-fase tiene su propio commit. Nada de commits 
gigantes.

---

## 17. COMANDOS ÚTILES

```powershell
# Navegación
cd C:\xampp\htdocs\Barberia\barberflow

# Verificación
npx tsc --noEmit
git status --short
git log --oneline -5

# Prisma
npx prisma validate
npx prisma generate
npx prisma migrate status

# Desarrollo
npm run dev
npm run build

# Backup
& "C:\xampp\mysql\bin\mysqldump.exe" -u root barberflow > backup_$(Get-Date -Format 'yyyyMMdd-HHmmss').sql

# Túnel HTTPS (para Meta/WhatsApp)
cloudflared tunnel --url http://localhost:3000

# Generar APK/MSIX
# (manual en https://www.pwabuilder.com)
```

---

## 18. GLOSARIO

| Término | Significado |
|---|---|
| Tenant | Un negocio (barbería, spa, etc.) |
| Multi-tenant | Una app sirve a varios negocios |
| SaaS | Software as a Service |
| PWA | Progressive Web App (instalable) |
| APK | Android Package Kit |
| MSIX | Windows app package |
| RBAC | Role-Based Access Control |
| Slot | Hueco de tiempo agendable |
| Hold | Reserva temporal (TTL 5 min) |
| SlotKey | ID único anti doble-booking |
| Nicho | Rubro del negocio |
| WABA | WhatsApp Business Account |
| BSP | Business Solution Provider (Meta) |
| Tech Provider | Rol de Meta para SaaS multi-tenant |
| Template | Mensaje WhatsApp pre-aprobado |
| MCP | Model Context Protocol |
| Keystore | Firma digital para APK |

---

## 19. ORDEN DE PRIORIDADES ABSOLUTAS

Si hay duda sobre qué hacer primero:

```
1. Seguridad (bugs #29 y similares)
2. Cerrar fases a medias (6.8.3)
3. Monetización (Wompi — Fase 7)
4. Deploy base (Fase 8)
5. Distribución (Fase 8.5 — /download + APK/MSIX)
6. Features comerciales (WhatsApp, Finanzas)
7. SEO/Performance (Fase 9.5)
8. Ads module (Fase 10)
9. Pulido estético (Skills de diseño)
```

---

## 20. CONTACTO Y CONTEXTO HUMANO

- **Usuario:** Jeyver Ballesteros Aguas
- **Email:** dealerjbaco@gmail.com
- **Ubicación:** Colombia
- **Idioma preferido:** Español
- **Estilo de trabajo:** metódico, auditado, paso a paso
- **Tolerancia a improvisación:** baja
- **Preferencia:** detalles explícitos > respuestas vagas

---

## 21. CÓMO USAR ESTE DOCUMENTO

Al inicio de cada sesión con Claude Code / Cursor / Cline:

```
1. Leé CONSTITUTION.md completo.
2. Leé CHANGELOG.md (últimas 2 entradas).
3. Decime en qué fase estamos y qué falta.
4. No avances sin mi OK.
```

Al cierre de cada fase:

```
1. Actualizá el punto 7 (Estado actual).
2. Agregá la nueva entrada a CHANGELOG.md.
3. Si surgen deudas, agregalas al punto 8.
4. Commit atómico.
```

---

FIN DEL DOCUMENTO MAESTRO

Última actualización: 2026-10-07
Cambios en esta versión:
- Agregada sección 11: Estrategia de Distribución (Fase 8.5)
- Ampliada sección 15: Plugins, Skills y MCPs recomendados
- Actualizado punto 6: nuevas rutas /download y /api/version
- Actualizado punto 19: Fase 8.5 en prioridades
```

---

## 📥 Cómo guardarlo

**Opción 1 — Guardarlo como `.md` (recomendado)**

1. Copiá **TODO** el contenido del bloque de arriba
2. Abrí VS Code
3. Nuevo archivo → `Ctrl+N`
4. Pegá el contenido
5. **Guardar como**: `C:\xampp\htdocs\Barberia\barberflow\CONSTITUTION.md`
6. Verificá que el encoding sea **UTF-8**

**Opción 2 — Guardarlo como `.txt`**

Si lo querés estrictamente como `.txt`:

1. Mismo procedimiento
2. Guardar como: `CONSTITUTION.txt`
3. Mismo contenido

**Nota:** Claude Code y Cursor leen ambos formatos sin problema. La extensión `.md` es la convención.

---

## ✅ Verificación

Después de guardar, corré en PowerShell:

```powershell
cd C:\xampp\htdocs\Barberia\barberflow
Get-Item CONSTITUTION.md | Select-Object Name, Length
git status --short
```

**Esperado:**
- Archivo > 20 KB
- `?? CONSTITUTION.md` (untracked, listo para commit)

**Commit:**

```powershell
git add CONSTITUTION.md
git commit -m "docs: agregar CONSTITUTION.md v2.0 con distribución + plugins"
```

---

**Pegame cuando lo tengas guardado y commiteado. Después arrancamos con el bug de `/configuracion` (Fase 6.8.3).**
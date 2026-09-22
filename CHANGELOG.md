# CHANGELOG

Todos los cambios relevantes de este proyecto se documentan aquí.
Formato: una entrada por fase, más reciente primero.

## [Fase 1] — 2026-09-22 — Fixes de seguridad de bajo riesgo

### Fix 4.1 — Panel super-admin: toasts con mensaje específico del backend
- **Archivo:** `components/super-admin/panel.tsx` (+20/-5). Commit `b23017d`.
- **Cambios:** password por defecto del form "123456" → "barberflow2026"; `createShop` y `toggleEstado` leen `data.error` del JSON y lo muestran en el toast; el form se limpia tras crear con éxito; el input slug normaliza en vivo (`toLowerCase().replace(/[^a-z0-9-]/g, "")`, coherente con el regex `^[a-z0-9-]+$` del schema).
- **Verificación manual (usuario):** los 3 casos del Fix 4 muestran el toast específico ✅; normalización en vivo "Test Slug!!" → "testslug" ✅.
- **Nota:** el archivo quedó sin newline final (cosmético).

### Fix 4 — P2002 email/slug → 409 en POST /api/super-admin/barberias
- **Archivo:** `app/api/super-admin/barberias/route.ts` (+32/-16). Commit `ea7b98f`.
- **Cambio:** `try/catch` alrededor de `prisma.barberia.create`; P2002 → 409 con mensaje según `error.meta.target` ("Email ya registrado" / "Slug ya en uso" / "Registro duplicado"); errores no-P2002 se relanzan (500, como antes). Nuevo import `Prisma` de `@prisma/client`.
- **Verificación manual (usuario, panel /super-admin):** email duplicado → 409 "Email ya registrado" ✅; slug duplicado → 409 "Slug ya en uso" ✅; alta válida → 200, tenant creado ✅. Build OK (`logs/fix4-build.log`).
- **Deuda técnica (documentada, NO arreglado en Fase 1):** cuando falla la validación Zod, el POST devuelve `parsed.error.flatten()` — un objeto, no un string — y sonner lo renderiza mal en el toast. Raro en la práctica (campos `required` en el form + normalización de slug del Fix 4.1). El pre-check explícito de slug se añade en Fix 5 (commit separado); el catch P2002 permanece como red de seguridad anti-carrera.

### Fix 2 — Guard contra `duracion: undefined` en GET /api/disponibilidad
- **Archivo:** `app/api/disponibilidad/route.ts` (+13/-10). Commit `07349dd`. `.gitignore`: añadido `logs/`.
- **Cambio:** `duracion` es `number | undefined` (query param opcional); si no viene, se obtiene de `Servicio.duracion` cuando hay `servicioId`, y si sigue indefinida → 400 ("duracion o servicioId requerido"). **Era bloqueante:** el proyecto NO compilaba antes de este fix (`Type 'number | undefined' is not assignable to type 'number'` en la llamada a `computeFreeSlots`). Evidencia: `logs/baseline-build.log` (fallo) y `logs/fix2-build.log` (BUILD_OK).
- **Verificación:** `npm run build` pasa 20/20 ✅. El wizard de reservas siempre envía `duracion`, así que el guard no afecta al frontend.


## [Fase 0] — 2026-09-22 — Saneamiento del entorno

### Movido a `../_legacy/` (mover, no borrar)
- `my-app/` (proyecto Next.js abandonado, incluye su `.git`)
- `node_modules/` (dependencias de Vite en la raíz)
- `package.json` y `package-lock.json` (wrapper de Vite en la raíz)
- `style.css` (vacío)
- `vite.config.ts`
- `index.html` (artefacto React/Vite suelto)
- `.venv/` → renombrado a `_legacy/python-env/` (entorno virtual Python)
- `barberflow/app/manifest.webmanifest/` (carpeta vacía) → `_legacy/app-manifest-empty/`

### Modificado
- `barberflow/.env.example`
  - `WOMPI_CHECKOUT_URL` → `NEXT_PUBLIC_WOMPI_CHECKOUT_URL` (es la variable que realmente lee `components/booking/booking-wizard.tsx`)
  - Añadida `WOMPI_EVENTS_SECRET=""` (reservada para el webhook de Wompi, Fase 6)
  - `WOMPI_PUBLIC_KEY=""` se mantiene
  - NO se creó `.env` (no había ninguno que alinear)

### Verificado sin cambios
- `barberflow/middleware.ts` ya existía con nombre correcto (no había `middleware.ts.ts`). No se tocó.
- No existen archivos con doble extensión (`.ts.ts`, `.tsx.tsx`, `.js.js`) fuera de `node_modules`/`.next`.
- `public/sw.js` y `public/manifest.webmanifest` ya existían y responden 200.

### Verificación post-cambio
- `npm run dev` arranca limpio (Next.js 14.2.35, Ready en 9.6s, middleware compila OK).
- `curl -sI http://localhost:3000/dashboard` → `307 Temporary Redirect` → `/login?callbackUrl=%2Fdashboard` ✅
- `curl -sI http://localhost:3000/sw.js` → `200 OK` ✅
- `curl -sI http://localhost:3000/manifest.webmanifest` → `200 OK` ✅
- `curl -sI http://localhost:3000/login` → `200 OK` (primer request lento por compilación en frío, normal en dev) ✅

### Notas
- El log de dev muestra `prisma:error Environment variable not found: DATABASE_URL` al compilar `/login`. Es esperado: no existe `.env` en barberflow. No es un fallo del middleware. Bloqueo de entorno pendiente: el usuario debe crear `barberflow/.env` con sus valores reales para que las páginas que consultan MySQL funcionen.

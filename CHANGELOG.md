# CHANGELOG

Todos los cambios relevantes de este proyecto se documentan aquí.
Formato: una entrada por fase, más reciente primero.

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

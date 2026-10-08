# Plan de limpieza del CHANGELOG.md

> Este documento describe cómo reorganizar `CHANGELOG.md` sin 
> reescribir historia. Ejecutar en la sesión post Claude Pro, con 
> acceso al archivo real.

---

## Problemas detectados (auditoría 2026-10-07)

1. **Fase 6 al final** — debería estar antes de Fase 7
2. **Texto de introducción en medio del archivo** — mover al inicio
3. **`#31` duplicado** — consolidar
4. **Faltan entradas:**
   - Fase 5 (PWA)
   - Fase 6.8.1 (sidebar full-width)
   - Fase 6.8.2 (drawer mobile)
   - Fase 7.1 (modelos Wompi — commit `c9def31`)
5. **Numeración de deudas pisada** — normalizar a `D-nn` (ver `docs/DEUDAS.md`)
6. **Referencias a credenciales** (`admin@zebulum.com / 123456789`) — eliminar (D-41)

---

## Estructura propuesta

```
# CHANGELOG.md

## Introducción (qué es, cómo leerlo)

## [Fase 7.2] — pendiente
## [Fase 7.1] — 2026-10-07 — Modelos Prisma Wompi (c9def31)
## [Fase 6.8.4] — 2026-10-07 — Fail-open multi-tenant (edc72ee)
## [Fase 6.8.3] — 2026-10-07 — SW solo en producción (a1eb2be)
## [Fase 6.8.2] — Drawer mobile
## [Fase 6.8.1] — Sidebar full-width en mobile
## [Fase 6.8] — Responsive en paneles admin
## [Fase 6.7] — Auditoría de marca
## [Fase 6.6] — tipoNegocio + labels dinámicos
## [Fase 6.5] — Enum Rol
## [Fase 6.4] — Copy visible
## [Fase 6.1] — Rename Negocio/Profesional
## [Fase 6.0] — Refactor multi-nicho
## [Fase 5] — PWA
## [Fase 3.x] — Features core
## [Fase 2] — Modelo de datos
## [Fase 1] — Fixes de seguridad
## [Fase 0] — Saneamiento
```

**Orden:** más reciente arriba.

---

## Plantilla de entrada

```markdown
## [Fase X.Y] — YYYY-MM-DD — Título corto (commit `hash`)

### Cambios
- `archivo/afectado.ts` — qué cambió
- Otro archivo si aplica

### Deudas
- Cerradas: D-nn, D-nn
- Abiertas: D-nn (si surgió nueva)

### Verificación
- `npx tsc --noEmit` → 0 errores
- `git status --short` → limpio
```

---

## Entradas faltantes a reconstruir

### Fase 5 — PWA

**Commits:** buscar con `git log --all --grep="fase 5"` o `git log --all --grep="PWA"`

**Contenido:** manifest, service worker, iconos, instalación.

### Fase 6.8.1 — Sidebar full-width en mobile

**Commit:** `240cd33` (confirmar)

**Contenido:** fix sidebar w-64 que causaba overflow horizontal (D-28).

### Fase 6.8.2 — Drawer mobile

**Commit:** `20e698e`

**Contenido:** nav mobile apilado → drawer con overlay (D-30).

### Fase 7.1 — Modelos Prisma Wompi

**Commit:** `c9def31`

**Contenido:**
- Nuevo modelo `PlanSuscripcion`
- `Suscripcion` reestructurado (`planId`, `wompiReference`, `fechaFin`, estado enum extendido)
- `Pago` enriquecido (`estado`, `payload`, `wompiEventId`)
- `Negocio.suscripcionActivaId`
- Migración `20261007111127_fase7_1_wompi_suscripciones`

**Deudas cerradas:** ninguna
**Deudas abiertas:** D-46 (checklist Wompi)

---

## Pasos de ejecución

1. Hacer backup: `Copy-Item CHANGELOG.md CHANGELOG.md.bak-YYYYMMDD`
2. Leer CHANGELOG actual completo
3. Identificar entradas existentes
4. Reordenar por fecha descendente
5. Insertar entradas faltantes (5, 6.8.1, 6.8.2, 7.1)
6. Normalizar IDs a `D-nn`
7. Eliminar credenciales reales (D-41)
8. Verificar: todas las fases 0–7.1 presentes, sin duplicados
9. Commit: `docs: reorganizar CHANGELOG + agregar entradas faltantes`

---

## Notas

- **NO borrar contenido histórico.** Solo reordenar y normalizar.
- **Preservar git history.** Editar el archivo, no hacer `git rebase`.
- **Los IDs `D-nn`** deben coincidir con `docs/DEUDAS.md`.
- Si un commit no está en `git log`, no inventar entrada.
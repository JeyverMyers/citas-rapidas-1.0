# HANDOFF — Retomar Citas Rápidas

> **Sesión resumida:** 2026-10-07 y 2026-10-08 (auditoría y limpieza documental)
> **Para quién:** el agente que retome el proyecto (Cowork / Claude Code con ECC)
> **Mantenimiento:** reemplazar este archivo al cierre de cada sesión; no acumular historial aquí (eso es del `CHANGELOG.md`).

---

## 0. Cómo arrancar sin releer toda la carpeta

Leer, en este orden y nada más al inicio:

1. `CLAUDE.md` (resumen operativo; si aún no existe, es el Entregable 2).
2. Este archivo.
3. `docs/DEUDAS.md`: solo las deudas 🔴 Críticas y 🟠 Altas abiertas (sección 2 y 4).
4. Las últimas 2 entradas de `CHANGELOG.md`.

Después, abrir **solo los archivos de la tarea en curso** (búsqueda dirigida,
no volcado de carpetas). `CONSTITUTION.md` se consulta por secciones: §7
(estado), §12 (seguridad), §13 (reglas de trabajo), §19 (prioridades).

---

## 1. Estado del proyecto

- **Avance:** 70 %. **HEAD:** `c9def31` (Fase 7.1 cerrada).
- **Stack:** Next.js 14, Prisma, MariaDB 10.4 (XAMPP, solo desarrollo),
  Wompi (sandbox), Windows + PowerShell 5.1, túnel ngrok para el webhook.
- **Completadas:** 0 Saneamiento · 1 Seguridad inicial · 2 Modelo de datos ·
  3 Features core · 5 PWA · 6.0–6.8.4 Multi-nicho + seguridad · 7.1 Modelos Wompi.
- **Próximo (75 %):** 7.2–7.6 Wompi completo.
- **Después:** 8 Deploy base · 8.5 APK/MSIX (movida después de la Fase 9) ·
  9 + 9.5 WhatsApp (click-to-chat como MVP) + SEO · 10 Ads + pulido.
- **Fase 4 saltada** (rate limit, tests multi-tenant, locks): sigue pendiente.
- **Fase 6.9 descartada:** el bug responsive de `/configuracion` no existe.

### Hechos verificados por el usuario en su repo

- Deuda #29 (fail-open multi-tenant) resuelta en `edc72ee`; barrido con 4
  greps sobre `app/api` + `lib`: 0 casos adicionales (D-43 resuelta).
- Fase 7.1: modelos `PlanSuscripcion`, `Suscripcion` y `Pago` ampliados;
  migración `20261007111127_fase7_1_wompi_suscripciones` aplicada; `tsc` = 0.
- **La Fase 7.1 NO está documentada en `CHANGELOG.md`** (pendiente, Entregable 4).
- Llaves Wompi sandbox en el `.env` local; webhook apuntando al túnel ngrok.
- `.env.example` existe en el repo (falta reflejar ahí el secreto de integridad).
- D-39, D-40 y D-41 confirmadas con evidencia real (valores enmascarados).

### Flujo de Prisma en este proyecto

- `npx prisma migrate dev` **falla** (P3006, shadow DB).
- Usar `migrate diff --from-schema-datasource --to-schema-datamodel --script --output <archivo>` y luego `migrate deploy`.
- En PowerShell 5.1, **nunca** redirigir con `>` (BOM → P3015); usar siempre `--output`.

---

## 2. Reglas de trabajo vigentes (decididas por el usuario)

- **Un fix a la vez**; cambios de **menos de 30 líneas** por edición.
- **No commitear sin OK** explícito; no tocar otros archivos fuera del fix.
- **Plan primero:** diagnóstico (archivo:línea) → diff propuesto → verificación
  esperada → esperar el OK antes de aplicar.
- **Enmascarar credenciales** en cualquier texto (formato `[PASS_6chars]`),
  aunque ya estén expuestas en el código.
- En tareas de **documentación**: no escribir código.
- Entregables de documentación **de a uno**, esperando OK entre cada uno.

---

## 3. Cola de trabajo (en este orden)

| # | Tarea | Estado |
|---|---|---|
| 1 | **D-39:** borrar el bloque de credenciales demo de `app/login/page.tsx` (líneas 105–110) | Plan listo; pendiente de aplicar con OK |
| 2 | **D-40:** contraseña aleatoria por negocio, mostrada una vez, con cambio obligatorio | Pendiente |
| 3 | **D-41:** rotar o eliminar cuentas con credenciales conocidas; limpiar el CHANGELOG; revisar `prisma/seed.ts` | Pendiente |
| 4 | Actualizar `docs/DEUDAS.md` con la evidencia verificada | Pendiente |
| 5 | **Entregable 2:** `CLAUDE.md` (resumen operativo corto) | Pendiente |
| 6 | **Entregable 3:** `CONSTITUTION.md` v2.1 ajustada **sobre la versión del repo** | Pendiente |
| 7 | **Entregable 4:** limpieza de `CHANGELOG.md` + entrada de la Fase 7.1 | Pendiente |
| 8 | Fases 7.2–7.6 Wompi con el checklist de D-46; Fase 4 mínima; baseline D-48; deploy | Pendiente |

---

## 4. Pendientes de confirmación del usuario

- **D-28 vs D-19:** el CHANGELOG 6.8.3 cita el fix del Service Worker como
  "#28"; el Sidebar `w-64` (D-28) se cerró en 6.8.1 y el SW es D-19. En
  `DEUDAS.md` se registró así; confirmar.
- **Deudas cerradas según el CHANGELOG** que no se marcaron "Abiertas":
  D-20, D-22, D-30, D-36 (resueltas) y D-04 (obsoleta).
- **D-34 vs D-48:** D-34 es el problema de mayúsculas en nombres de tabla;
  D-48 es el baseline nuevo de migraciones.
- **IDs agregados por el auditor:** D-37 (absorbida por D-42), D-49, D-50
  (zona horaria) y D-51 (MariaDB 10.4 sin soporte); el usuario decide si se quedan.
- **Reparto de la evidencia de D-39/D-40/D-41:** propuesta del auditor:
  la cuenta demo de otro negocio va en D-41 y D-08, no en D-40.
- **D-44:** verificar en el código si `requireSession()` relee el estado desde la DB.

---

## 5. Advertencias

- La `CONSTITUTION.md` "v2.1" que generó Claude el 2026-10-07 está **descartada**:
  se hizo sobre una copia vieja y pisaría los §7/§8 actualizados en los commits
  `d01028b` y `cf2f7eb`. No usarla; rehacer el ajuste sobre la versión del repo.
- Quitar credenciales del código **no las borra del historial de git**: el
  remedio real es rotar las contraseñas (D-41).
- No se escriben contraseñas ni secretos en documentos del repositorio.

---

## 6. Uso con ECC (Cowork / Claude Code)

- ECC trae cientos de skills de lenguajes que el proyecto no usa; recortarlo
  con `ecc:agent-sort` o `ecc:configure-ecc` a lo que se usa (Next.js,
  Prisma, TypeScript, seguridad, tests).
- Según sus descripciones, `ecc:save-session`, `ecc:resume-session` y
  `ecc:ck` sirven para guardar y retomar el estado entre sesiones; verificar
  que estén disponibles en el entorno de Cowork antes de depender de ellos.
- Antes de cualquier cambio de código, una pasada de **solo lectura** con una
  skill de auditoría de producción o de revisión de seguridad.

### Prompt de arranque sugerido

```
Retomamos Citas Rápidas. Lee CLAUDE.md, docs/HANDOFF.md y las deudas
Críticas/Altas abiertas de docs/DEUDAS.md; no leas el resto de la carpeta.
Dime en qué punto estamos y propón el plan de la siguiente tarea de la cola
(sección 3). Formato: diagnóstico, diff propuesto, verificación esperada.
No apliques nada ni commitees sin mi OK.
```

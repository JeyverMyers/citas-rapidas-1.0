# Auditoría de seguridad — endpoints (Fase 4)

> **Fecha:** 2026-10-14 · **Tipo:** revisión de código, solo lectura · **Autor:** agente (revisión propia, no independiente)
> **Alcance:** los 15 archivos `app/api/**/route.ts`, más lo que usan para autorizar y validar
> (`lib/tenant.ts`, `lib/validations.ts`, `lib/rate-limit.ts`, `middleware.ts`, `next.config.mjs`).
> **Fuera de alcance:** páginas del panel (sus lecturas pasan por `getDashboardContext()`), la PWA y
> la lógica de Wompi ya revisada el mismo día (D-77, D-78, D-79).
> **Verificación:** lectura de código y un `SELECT` de conteo de usuarios por rol. No se ejecutó
> ningún ataque ni se escribió en la DB.

---

## 1. Resumen

- **Sin hallazgos críticos.** Ninguno de los 7 patrones pedidos aparece en forma explotable entre
  negocios: no hay *spread* condicional del `negocioId`, todos los `update`/`delete` de datos de un
  negocio llevan el `negocioId` en el `where`, y toda lectura de sesión pasa por `requireSession()`.
- **1 hallazgo alto:** `POST /api/citas` (público, sin sesión) devuelve al navegador el cliente, el
  negocio y el profesional completos. Con un teléfono conocido se obtienen las notas internas y el
  historial de un cliente del negocio.
- **3 medios:** el nombre de un cliente existente se sobrescribe al reservar; el límite por IP
  confía en el primer valor de `x-forwarded-for`; no hay cabeceras de seguridad HTTP.
- **4 bajos** y 3 deudas ya registradas que siguen vigentes (D-65, D-69, D-70).

## 2. Tabla de hallazgos

| # | Endpoint | Problema | Severidad | Fix propuesto | Esfuerzo | Deuda |
|---|---|---|---|---|---|---|
| 1 | `POST /api/citas` | La respuesta incluye `cliente`, `negocio` y `profesional` completos (`include` en la creación, `app/api/citas/route.ts:165`). Es un endpoint público. Como el cliente se busca por teléfono (`upsert` por `negocioId_telefono`), quien conozca el teléfono de un cliente recibe su ficha: `notas` internas del negocio, `totalVisitas`, `ultimaVisita`, `id`. Del negocio sale la fila entera (`fechaVencimiento`, `estadoSuscripcion`, `plan`, `suscripcionActivaId`…) y del profesional, su `comision` y `usuarioId`. El wizard solo usa `cita.id` (`booking-wizard.tsx:99`) | 🟠 Alta | Devolver solo `{ id }` (o un `select` mínimo) | 15 min · ~5 líneas | D-89 |
| 2 | `POST /api/citas` | El `upsert` del cliente hace `update: { nombre: data.nombre }`: quien reserve con el teléfono de un cliente existente le cambia el nombre en la base del negocio | 🟡 Media | Decisión de producto: no sobrescribir el nombre (solo crear) o guardar el nuevo nombre aparte | 15 min + decisión | D-90 |
| 3 | `citas`, `disponibilidad`, `contacto`, login | `getClientIp()` toma el **primer** valor de `x-forwarded-for`. Si el hosting no sobrescribe ese header, cualquiera lo falsifica y esquiva todos los límites por IP | 🟡 Media | Confirmar el comportamiento del hosting elegido (plan de deploy); si no lo sobrescribe, usar el header propio de la plataforma o el último valor agregado por el proxy | 30 min | D-91 |
| 4 | Toda la app | `next.config.mjs` no define cabeceras de seguridad: sin `Content-Security-Policy`, `frame-ancestors`/`X-Frame-Options` (clickjacking del panel), `X-Content-Type-Options`, `Referrer-Policy`, `Strict-Transport-Security` | 🟡 Media | Bloque `headers()` en `next.config.mjs`, probado contra Wompi y `next/image` | 1–2 h | D-92 |
| 5 | Todos los endpoints del panel | `requireTenantAccess()` no mira el rol: un usuario `profesional` podría editar la configuración, los servicios, los horarios y ver todos los clientes. **Latente:** hoy hay 0 usuarios con ese rol (2 `admin_negocio`, 1 `super_admin`) y ninguna pantalla los crea | 🟢 Baja | Antes de crear usuarios `profesional`: `requireRol()` o un parámetro de rol en `requireTenantAccess()` (toca `lib/tenant.ts`, con OK) | 1 h | D-93 |
| 6 | `PATCH /api/negocios/config` | `configNegocioSchema` acepta textos sin largo máximo (`nombre`, `direccion`, `whatsapp`, `instagram`) y `logoUrl` libre (cualquier URL externa termina en el `<img>` de la página pública) | 🟢 Baja | `.max()` en cada campo; `logoUrl` restringido a `/uploads/…` o al storage de D-15 | 20 min | D-94 |
| 7 | `GET /api/citas` | `fecha` llega sin validar: un valor inválido produce `Invalid Date` y un 500 | 🟢 Baja | Validar con la misma regex `YYYY-MM-DD` | 10 min | D-94 |
| 8 | `POST /api/upload` | El tipo se decide por el `Content-Type` que declara el cliente (no se revisa el contenido) y el cuerpo se lee entero antes de comprobar el tamaño. El riesgo real es bajo (la extensión la fija el servidor y no se aceptan SVG) | 🟢 Baja | Comprobar la firma del archivo; se resuelve junto con D-15 (storage externo) | 30 min | D-94 |
| — | `GET /api/negocios/[slug]` | Público, sin uso en la app, sin límite por IP; devuelve la fila completa del negocio y de sus profesionales | 🟡 Media | Borrar el endpoint o acotarlo con `select` | 15 min | **D-65** (ya registrada) |
| — | `PATCH /api/super-admin/negocios` | Sin Zod; un `id` inexistente o un estado inválido terminan en 500 | 🟡 Media | `superAdminPatchSchema` + 404 | 20 min | **D-69** (ya registrada) |
| — | `PATCH /api/citas/[id]` | Marcar "completada" dos veces suma dos visitas | 🟢 Baja | Comparar con el estado anterior | 10 min | **D-70** (ya registrada) |

## 3. Revisión por patrón

| Patrón pedido | Resultado | Evidencia |
|---|---|---|
| 1. Fail-open multi-tenant (`...(session.negocioId && {...})`) | ✅ No aparece | El único *spread* condicional (`GET /api/citas`, `fecha` y `profesionalId`) va después de un `negocioId` obligatorio |
| 2. `update`/`delete` sin `negocioId` | ✅ Correcto | `profesionales`, `servicios`, `citas/[id]`, `negocios/config` y `horarios` filtran por negocio. Excepciones justificadas: `cliente.update` en `citas/[id]` usa el `clienteId` de una cita ya filtrada por negocio; el super-admin opera sobre todos a propósito |
| 3. Zod ausente en `req.json()` | ⚠️ 1 caso | Solo `PATCH /api/super-admin/negocios` (D-69). El resto valida con Zod antes de escribir |
| 4. Rate limit en endpoints públicos | ⚠️ 1 caso | Con límite: `POST /api/citas`, `GET /api/disponibilidad` (+ tope de holds), `POST /api/contacto`, login. Sin límite: `GET /api/negocios/[slug]` (D-65). El webhook de Wompi no lo necesita: rechaza sin firma válida antes de tocar la DB |
| 5. Sesión leída fuera de `requireSession()` | ✅ No aparece | El super-admin usa `getSessionOrNull()`, que llama a `requireSession()`. La deuda #29 de `CONSTITUTION.md` §12 (`/api/citas/[id]` leía la DB antes de autenticar) **ya está resuelta**: el handler empieza por `requireSession()`; falta actualizar §12 |
| 6. Errores con detalles internos | ✅ Correcto | `tenantErrorResponse()` responde "Error interno" y registra el detalle solo en el servidor. Los 400 devuelven los mensajes de Zod, que no exponen internos |
| 7. IDOR (acceso por `id` sin dueño) | ✅ No aparece | Todo acceso por `id` va con `negocioId` (o con el filtro de rol en `citas/[id]`). El hallazgo 1 no es IDOR por `id`, sino exceso de datos en la respuesta |

## 4. Otras comprobaciones

- **CSRF:** las cookies de NextAuth son `SameSite=Lax`, así que un formulario de otro sitio no las
  envía en un `POST`; los `PATCH`/`DELETE` con JSON requieren *preflight*. Sin hallazgo.
- **Webhook de Wompi:** checksum antes de tocar la DB, comparación en tiempo constante e
  idempotencia (revisado el mismo día; verificado con un evento real).
- **Login:** límite por IP y por email dentro de `authorize()`; rechaza usuarios y negocios inactivos.

## 5. Prioridad de aplicación propuesta

| Orden | Hallazgo | Prioridad | Toca archivos con límite duro |
|---|---|---|---|
| 1 | #1 — respuesta de `POST /api/citas` | 🟠 Alta | No |
| 2 | D-65 — borrar o acotar `GET /api/negocios/[slug]` | 🟡 Media | No |
| 3 | D-69 — Zod en el `PATCH` del super-admin | 🟡 Media | No |
| 4 | #2 — nombre del cliente sobrescrito | 🟡 Media | No, pero requiere decisión de producto |
| 5 | #4 — cabeceras de seguridad | 🟡 Media | No, pero conviene hacerlo con el hosting decidido |
| 6 | #3 — IP desde `x-forwarded-for` | 🟡 Media | No, pero depende del hosting |
| 7 | #6, #7, #8 y D-70 — endurecimientos menores | 🟢 Baja | No |
| 8 | #5 — permisos por rol | 🟢 Baja | **Sí** (`lib/tenant.ts`) |

**Estimación total:** unas 5–6 horas para todo; los tres primeros, menos de 1 hora.

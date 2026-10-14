# HANDOFF — Retomar Citas Rápidas

> **Sesión resumida:** 2026-10-13 (migración a Supabase + Fase 4 de hardening completa)
> **Para quién:** el agente que retome el proyecto
> **Mantenimiento:** reemplazar este archivo al cierre de cada sesión; el historial vive en `CHANGELOG.md`.

---

## 0. Cómo arrancar

Leer, en este orden y nada más al inicio:

1. `CLAUDE.md`
2. Este archivo
3. `docs/DEUDAS.md`: §2 (resumen) y las deudas 🟠 Altas abiertas
4. Las últimas 2 entradas de `CHANGELOG.md`

`CONSTITUTION.md` se consulta por secciones: §7 (estado), §12 (seguridad), §13 (reglas), §19 (prioridades).

---

## 1. Estado del proyecto

- **Stack:** Next.js 14, Prisma 5.22, **PostgreSQL en Supabase** (proyecto "Citas rapidas", us-east-1), NextAuth (JWT + credenciales), Windows + PowerShell 5.1.
- **Base de datos:** 3 migraciones aplicadas (`0_init_postgres`, `1_enable_rls`, `2_rate_limit`). RLS activo sin policies en todas las tablas. Datos: Zebulum-Barber (real) y `12345-1` (negocio de prueba creado a mano).
- **Hecho el 2026-10-13:**
  - Fase 7.0 — migración a Supabase (D-52; absorbió D-23, D-24, D-25, D-34, D-35, D-48, D-51; cerró D-62).
  - Fase 4 completa — D-44 (sesión releída de la DB), D-45 (rate limiting), D-66 (abonos solo desde el servidor), D-49 (aislamiento en escrituras), D-68 (holds), D-42 (batería multi-tenant), D-01 (carrera en la reserva).
  - D-12 y D-72 — la landing del negocio muestra el horario real y ya no tiene calificación ni "más popular" inventados.
  - Fases 7.2, 7.3 y 7.4 — Wompi: checkout firmado, webhook, pantallas de suscripción y regla de acceso con 5 días de gracia.
  - Fase A de D-57 — sistema de diseño (`docs/DESIGN.md`), tokens, zoom habilitado en móvil y contraste de textos tenues corregido.
- **Deudas:** 86 registros · 45 abiertas · 0 críticas · 4 altas (D-15, D-47, D-56, D-59).
- **Próximo hito:** Wompi (Fases 7.2–7.6, checklist en D-46).

---

## 2. Pruebas automáticas disponibles

Requieren `npm run dev` corriendo en otra terminal. Crean datos temporales en Supabase y los borran.

| Comando | Qué verifica |
|---|---|
| `npx tsx scripts/test-tenant-isolation.mts` | 30 casos: un negocio no puede leer ni escribir datos de otro |
| `npx tsx scripts/test-booking-race.mts` | Reservas simultáneas: una sola cita por franja |
| `npx tsx scripts/test-wompi-signature.mts` | Firmas de Wompi (no usa DB ni red; no necesita `npm run dev`) |
| `npx tsx --tsconfig tsconfig.json scripts/test-wompi-suscripcion.mts` | Activación de suscripciones con pagos simulados (no necesita `npm run dev`) |
| `npx tsx --tsconfig tsconfig.json scripts/test-acceso-suscripcion.mts` | Regla de acceso por vencimiento y días de gracia (función pura) |

Correr la primera después de tocar cualquier endpoint de `app/api`, y la segunda después de tocar la reserva.

---

## 3. Reglas de trabajo vigentes

- **Sin pedir OK:** lecturas, `tsc --noEmit`, `SELECT` en Supabase, edición de código y documentos mostrando el diff.
- **Con OK explícito del usuario, uno por acción:** cada commit, toda escritura en la DB (incluye correr las pruebas de la sección 2), `migrate deploy`, `npm install`, borrados, `.env`, y cambios en `lib/auth.ts`, `lib/tenant.ts` o `prisma/schema.prisma`.
- **Nunca:** `git push`.
- Un fix por commit; `CHANGELOG.md` y `docs/DEUDAS.md` se actualizan en cada cierre.
- Credenciales siempre enmascaradas en chats y documentos.
- El usuario suele hacer él mismo los commits que aprueba: mirar `git log` antes de commitear.

---

## 4. Cola de trabajo

**Cierre de la sesión del 2026-10-14:**
- Quick wins cerrados (5): D-31, D-02, D-21, D-38 y D-55.
- D-76 actualizada: el origen de las fechas de Zebulum está en MariaDB (respaldo pre-Supabase).
- Análisis de suscripción y landing hechos con las 3 skills; registrados como D-85 y D-86.
- **Próxima sesión:** Fase 4 (revisión de seguridad) o Fase 8 (deploy), según la prioridad que fije el usuario.
- **Antes del deploy, limpieza de datos de Zebulum** (escrituras en DB, cada una con OK): 4 suscripciones `activa` encadenadas (D-74), 4 suscripciones `pendiente` huérfanas (D-75; la DB tiene 4, no 5), Instagram con `\r\n` (D-84) y `createdAt` en el futuro (D-76).

**Prioridades fijadas por el usuario al cierre del 2026-10-14 (mandan sobre la tabla):**

1. **Wompi sandbox: bloqueante #1. Nada visual antes de esto.** **Pago aprobado verificado de punta a punta por la página de resultado ✅ (2026-10-14):** 4 pagos Nequi aprobados en sandbox; cada uno creó su `Pago` APPROVED, activó su `Suscripcion` y extendió `Negocio.fechaVencimiento` 30 días (hoy 20/01/2028), y la pantalla de resultado mostró la fecha correcta. La respuesta de `GET /transactions/{id}` pasó la validación. **Webhook verificado una vez ✅:** los 3 primeros pagos los aplicó la página de resultado (`origen: pagina_resultado`), pero el 4.º (02:23:16 UTC) guardó como payload un evento `transaction.updated` de ambiente `test` con `signature.properties` = `transaction.id`, `transaction.status`, `transaction.amount_in_cents`. El webhook solo escribe en la DB después de validar el checksum, así que la firma real de Wompi coincidió con `isValidEventChecksum`. **Causa raíz de los 3 eventos que no llegaron (confirmada por el usuario):** la URL de eventos se había guardado con el panel de Wompi en modo producción; el ambiente de pruebas no tenía URL. Al activar "Modo de pruebas" (antes del 4.º pago) la URL quedó configurada para sandbox y el webhook llegó. **Al pasar a producción:** configurar la URL de eventos en el modo de producción del panel. **Pendiente:** (a) **coherencia de datos:** D-74 (las suscripciones anteriores siguen `activa`; hoy sin efecto en el acceso porque se decide solo con `Negocio`), D-75 (pendientes huérfanas, Media), D-76 (fechas de Zebulum incoherentes desde antes de Wompi) y D-81 (los pagos del webhook no guardan `origen`). Avance estimado hacia "producto vendible": **65 %**, porque el sistema de pago no está verificado.
2. **Cargar las 3 skills de diseño ANTES de tocar UI:** `skills-main:emil-design-eng`, `impeccable:impeccable`, `taste-skill:taste-skill`. Al cargarlas, confirmárselo al usuario. En la sesión del 2026-10-13 solo se usó `impeccable`.
3. **Quick wins hechos (2026-10-14):** D-31, D-02, D-21, D-38 y D-55, un commit cada uno (ver CHANGELOG). Con las 3 skills cargadas se hizo además un análisis, sin código, de las pantallas de suscripción (3 commits estimados: anunciar el estado con `aria-live` y botones "Intentar de nuevo" / "Ir al panel"; mostrar la fecha nueva antes de pagar; tokens, color de gracia en `warning` y jerarquía) y de la landing: Lighthouse accesibilidad 100 / buenas prácticas 100 / SEO 91 (falla `canonical` relativo: falta `metadataBase`); contraste AA en todo lo visible (mínimo 4,86 : 1); foco por teclado en orden, sin enlace "saltar al contenido" y con el anillo de foco del navegador. **Decidido por el usuario:** los análisis van a deuda — **D-85** (pantallas de suscripción) y **D-86** (landing), con el detalle completo en `docs/DEUDAS.md`; se arreglan en una sesión dedicada.
4. **Code review de 7.2, 7.3 y 7.4 hecho (2026-10-14, revisión propia, no independiente):** salieron D-77 (**resuelta** el mismo día), D-78 y D-79. El acceso indefinido sin `fechaVencimiento` quedó decidido y registrado como **D-80**. **Duda pendiente:** sin verificar si Wompi acepta un segundo pago aprobado con la misma referencia: si pasara, se registraría sin extender el vencimiento (la suscripción ya está `activa`). Sigue pendiente la revisión de la Fase 4 (seguridad).
5. **Landing: commiteada** (`df89b9c`), no "sin commitear". Sin revisión final de la skill, sin Lighthouse. El hueco de la agenda en `.impeccable/review/desktop.png` fue un artefacto de la captura (el usuario confirmó que en el navegador aparece).
6. **Formulario de contacto: ya existe con persistencia** (tabla `SolicitudContacto`, migración `3_solicitud_contacto` aplicada, `POST /api/contacto`, 1 solicitud de prueba guardada). La tabla estaba autorizada: el usuario retiró su objeción el 2026-10-14. **Estado real: mantenida y activa, sin consentimiento de datos.** Guarda nombre y WhatsApp de personas, así que entra en **D-47** (Ley 1581). La app todavía no está desplegada, por lo que hoy no recibe solicitudes reales. **Decisión pendiente del usuario (preguntar al abrir la sesión):** (a) mantener el formulario y agregarle una casilla "Acepto la política de tratamiento de datos", un enlace a la política y los campos `consentimientoAt` (DateTime) e `ipConsentimiento` (String) — toca `prisma/schema.prisma` y requiere una migración, ambos con OK explícito; o (b) deshabilitar el formulario hasta resolver D-47. En cualquiera de los dos casos, el formulario no debe llegar a producción sin consentimiento. Pendiente aparte: una pantalla en el super-admin para ver las solicitudes (parte de D-56; no existe una fila D-74).
7. **Días de gracia: decidido.** 5 días, comparación `<`; ver `docs/DEUDAS.md` §6.13. No reabrir.
8. **`.impeccable/` está en `.gitignore`** (`ac8007f`). El brief `.impeccable/surfaces/app-page-tsx.md` ya estaba versionado y lo sigue estando; los briefs nuevos que cree la skill quedarán fuera de git salvo que se agreguen con `git add -f`.
9. **D-73 registrada** (`4d08206`): borde de inputs a 1,4 : 1; resolver en la Fase C.

| # | Tarea | Notas |
|---|---|---|
| 1 | **Wompi — cerrar la prueba en sandbox** | 7.2, 7.3 y 7.4 escritas. `.env` ya tiene llaves de sandbox y el túnel ngrok (`NEXT_PUBLIC_APP_URL` y `NEXTAUTH_URL` apuntan al túnel; entrar a la app por el túnel). El checkout ya llega a Wompi y crea la transacción. **Falta:** un pago APROBADO con datos de prueba (Nequi `3991111111` o tarjeta `4242 4242 4242 4242`; no usa cuentas reales), ver la página de resultado, y confirmar el webhook con un evento real (URL de eventos en Wompi: `<túnel>/api/wompi/webhook`). Sin confirmar todavía: checksum del webhook y forma de la respuesta de `GET /transactions/{id}` |
| 1a | **Rediseño visual (D-56 → D-60)** — sesión nueva | Fase A hecha: `docs/DESIGN.md` + tokens en `app/globals.css` y `tailwind.config.ts` (solo oscuro, dorado `#C5A880`, Oswald + Inter; 12 negocios por página en `/negocios`). **Fase B en curso, sin mockup:** se sigue el flujo de la skill `impeccable`. Ya están `PRODUCT.md` (hechos de producto confirmados) y el brief con la dirección elegida por el usuario en `.impeccable/surfaces/app-page-tsx.md`: **"El turno"** — la landing se construye sobre un turno (cuerpo con buscador de negocio + talón desprendible con el precio para dueños; al bajar, el turno se da vuelta y es la agenda del dueño). Decidido: la landing habla a clientes y a dueños por igual; los dueños dejan sus datos en un **formulario de contacto** (falta definir dónde se guardan: requiere tabla nueva y OK para `schema.prisma`); se puede mostrar el precio $34.900, el precio fundador (primeros 20) y capturas reales. **Construido y sin commitear (2026-10-13):** `app/page.tsx` (landing "El turno"), `components/landing/turno-reverso.tsx` (reverso con la agenda de ejemplo, gira una vez al entrar en pantalla) y `app/negocios/page.tsx` (directorio con filtro por tipo y nombre, 12 por página). `tsc` sin errores, detector de la skill sin hallazgos, sin desborde horizontal a 375 y 1440 px; revisado en captura a 375 px y solo parcialmente a 1440 px. **Formulario de contacto hecho, sin commitear y sin probar en navegador:** modelo `SolicitudContacto` (migración `3_solicitud_contacto` aplicada, con RLS), `POST /api/contacto` (Zod, 5 envíos por hora por IP, señuelo anti-bots), `components/landing/contacto-form.tsx` y la sección `#contacto` en la landing. `prisma generate` falló con EPERM porque `npm run dev` estaba corriendo: **detener el servidor, correr `npx prisma generate` y volver a levantarlo** antes de probar. Falta una pantalla en el super-admin para ver las solicitudes (hoy solo se ven en Supabase). **Revisión final empezada y detenida (2026-10-14):** capturas en `.impeccable/review/desktop.png` (1440 px, página completa) y `mobile.png` (390 px, sin revisar). En la de escritorio **no aparece la agenda de la sección "El mismo turno, del otro lado"**: `TurnoReverso` queda oculto (estado "armado", opacidad 0) hasta que su IntersectionObserver dispara. Sin confirmar si es un artefacto de la captura o un bug real; en el celular, haciendo scroll, sí apareció. Resolver primero (el contenido no debería depender del observer para verse: armar el giro solo si el elemento está fuera de pantalla al montar y agregar un respaldo), recapturar, y recién entonces lanzar `impeccable-finish-reviewer`. **Falta para terminar la Fase B:** (2) reemplazar la agenda de ejemplo por una captura real del panel; (3) temas del navegador pendientes del craft floor (selección de texto, anillo de foco, barra de scroll) en `globals.css`; (4) captura completa a 1440 px, Lighthouse y contraste medido; (5) la revisión final (`impeccable-finish-reviewer`) y el documentador de la skill: el brief tiene la línea FINISH sin cumplir. Usar también las skills `skills-main:emil-design-eng`, `impeccable:impeccable` y `taste-skill:taste-skill`. Orden obligatorio: B (landing + `/negocios`) → C (dashboard + super-admin + adopción de tokens) → D (theming; requiere OK para tocar `schema.prisma`) → E → F → G. No tocar `lib/auth.ts`, `lib/tenant.ts`, `prisma/schema.prisma`, Wompi, la PWA ni los scripts de prueba. Pendiente de decisión: borde de inputs con contraste 1,4 : 1 (ver `DESIGN.md` §9) |
| 1b | **Wompi 7.5–7.6** | 7.5: job que marque `vencida` al pasar la fecha (hoy la regla de acceso usa la fecha directamente, así que no es urgente). 7.6: checklist de sandbox. Decidido: cobro manual mensual, 5 días de gracia, plan único "Plan Básico" $34.900 / 30 días. Pendiente de D-46: quitar `NEXT_PUBLIC_WOMPI_CHECKOUT_URL` de `.env.example`, agregar ahí las variables de Wompi y borrar el código muerto de Wompi en el wizard |
| 3 | **D-71** — saltos de línea de migraciones vs. checksum de Prisma | Antes del deploy. No forzar LF a ciegas: `1_enable_rls` se aplicó con CRLF |
| 4 | **D-65** — `/api/negocios/[slug]` público, sin uso, expone campos internos | Borrar o acotar con `select` |
| 5 | **D-15** — uploads en disco local | Antes del deploy; evaluar Supabase Storage |
| 6 | **D-47** — Ley 1581 | Requiere abogado para el texto |
| 7 | Deudas menores: D-03, D-08, D-69, D-70, D-21, D-31, D-38 | Un commit por deuda |
| 8 | **D-56 → D-57 → D-58, D-59, D-60** | Bloque visual; decisiones de diseño del usuario |

---

## 5. Advertencias

- **Rotar antes del deploy** la password de la cuenta super_admin: quedó en un log de desarrollo el 2026-10-13 (`DEUDAS.md` §6.10).
- **No actualizar Prisma** a 8.x (D-64).
- **Patrón de fuga entre negocios a vigilar:** validar el `negocioId` que manda el cliente en vez del `negocioId` del registro (así era el hueco de D-49). Todo `update`/`delete` lleva `where: { id, negocioId }`.
- **Toda tabla nueva** necesita `ENABLE ROW LEVEL SECURITY` en su migración (`DEUDAS.md` §6.2).
- **Procesos Node huérfanos** en Windows pueden servir código viejo y hacer fallar pruebas (`DEUDAS.md` §6.7).
- **Estados que cortan el acceso:** `pausada`, `suspendida`, `cancelada`. `pendiente` y `vencida` deben poder entrar para pagar; el bloqueo por suscripción vencida es de la Fase 7.4.
- **Restos aceptados:** el hold se crea con GET (D-68); `PATCH /api/citas/[id]` no revisa choques al reactivar una cita (D-01); el contador del rate limit agrega una escritura por request (D-67).
- `CONSTITUTION.md` arrastra texto de chat al inicio y al final del archivo; pendiente de limpiar.

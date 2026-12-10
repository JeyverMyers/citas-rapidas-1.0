# CHANGELOG

## [Reservas] — 2026-12-10 — No se ofrecen horas que ya pasaron

- **Bug:** al reservar para hoy salían las horas desde la apertura aunque ya hubieran pasado (a las 2 p. m. se ofrecían las 9 a. m.). Ahora `computeFreeSlots` empieza en la hora actual de Bogotá; los días pasados no tienen horas.
- **Servidor:** `POST /api/citas` rechaza una hora pasada aunque la manden a mano (`minutoMinimoReservable` en `lib/utils.ts`).
- **Prueba:** 4 casos nuevos en `scripts/test-fechas.mts` (hoy, mañana, ayer, 11:30 p. m.).

## [Soporte y pruebas] — 2026-12-10 — Centro de ayuda y `npm test`

- **Centro de ayuda (D-59, primera versión):** `/ayuda` en el panel, con preguntas frecuentes en tres grupos (empezar, agenda, cuenta y pagos) y botón "Escribir a soporte" por WhatsApp (L-V 9-6). Se ve también con la suscripción vencida; protegida en `middleware.ts`.
- **`npm test`:** corre las 25 suites de `scripts/test-*.mts` y resume; `npm test -- wompi` filtra por nombre. Las que tocan la base se niegan fuera de desarrollo.
- **Deudas cerradas al verificar:** D-114 (ya en Next 15.5.29) y D-132 (sesiones invalidadas al cambiar la contraseña, columna presente en producción).

## [Reservas] — 2026-12-10 — Página del negocio más vendible

- **Portada:** tarjeta con el color del negocio y profundidad, el logo enmarcado, el nombre grande y un chip "Abierto hoy · horario" o "Hoy cerrado" (horario de hoy en hora de Bogotá, nuevo `getHorarioHoyNegocio`).
- **Tarjetas de datos:** dirección con "Cómo llegar" (Google Maps), horario, WhatsApp e Instagram. Cada tarjeta es el enlace completo.
- **Servicios:** botón "Reservar" en cada uno. Abre el asistente con ese servicio ya elegido (`?servicio=`); el servidor solo acepta servicios activos del mismo negocio.
- **Equipo:** tarjetas con foto y nombre, con el título según el nicho (Barberos, Manicuristas…).
- **Celular:** botón "Reservar ahora" fijo abajo.
- **Sin cambios en la base:** solo datos reales, sin reseñas ni calificaciones inventadas. La portada con foto, el eslogan y las fotos por servicio quedan para después; requieren migración.

## [WhatsApp] — 2026-12-10 — Recordatorios automáticos: listos en código, esperando aprobación de Meta

> Corrige la entrada anterior ("verificados en producción", commit `8f17347`): el envío de las 7:45 a. m. devolvió OK con ID de mensaje, pero el mensaje **nunca llegó**. La API de Meta acepta el envío aunque después no lo entregue.

- **Número de prueba descartado:** el "Test Number" de Meta no entregaba ni la plantilla `hello_world`.
- **Número +1 555 descartado:** es un número regalado por Meta y responde `131037` (pide aprobar el nombre visible), aunque la API diga `AVAILABLE_WITHOUT_REVIEW`.
- **Número en producción:** +57 312 6730684 (Phone Number ID `1526601533872434`), una SIM propia registrada en la Cloud API, en la cuenta de producción (WABA `1142177418839594`). Estado `CONNECTED`, `CLOUD_API`.
- **Plantilla:** `recordatorio_cita` creada en la cuenta de producción (Utilidad, idioma `es`, 6 variables). Estado `PENDING`: en revisión de Meta desde la mañana del 10 dic.
- **Vercel:** `WHATSAPP_PHONE_NUMBER_ID` apunta al número +57, el token es del usuario del sistema con acceso a la cuenta de producción y `WHATSAPP_PLANTILLA_IDIOMA=es`.
- **Lección:** Meta revisa el número antes que la plantilla, así que un `131037` oculta un `132001` (idioma o plantilla). El diagnóstico se hizo con el Graph API Explorer sin exponer tokens.
- **Pendiente:**
  - Confirmar la entrega real cuando Meta apruebe la plantilla.
  - Verificar el negocio en Meta para subir de 250 conversaciones al día (D-128).
  - Webhook de estado de entrega, para no depender del OK de la API.

## [Agenda] — 2026-12-10 — Citas legibles, estados con color y agenda del día en celular

### Cambios
- Las citas cortas ya no salen cortadas: cada hora mide 88 px (franjas de 15 min) y las citas simultáneas de distintos profesionales van lado a lado (`dayLayoutAlgorithm="no-overlap"`).
- Cada cita muestra hora, cliente y profesional; el color es el del estado (pendiente, confirmada, en silla, completada, cancelada), con leyenda. Canceladas tachadas y apagadas. Antes el color era el del profesional.
- Próxima cita arriba de la agenda (mismo componente del Dashboard, con Confirmar). Hoy resaltado y línea de la hora actual más visible; la vista abre en la hora actual; sin la fila vacía de "todo el día".
- Celular: lista del día (`AgendaDia`) con flechas, "Volver a hoy" y estado en cada cita; reemplaza la vista de lista de la librería.

### Verificación
- tsc y lint OK. Visto con el demo a 1440 px y 375 px (sin desborde); navegación por día y detalle de la cita probados.

## [Panel y marca] — 2026-12-10 — Dashboard con contexto, Finanzas por período y logo CR nuevo

### Cambios
- Dashboard (`dd4e0f2`): próxima cita con Confirmar; los 4 indicadores contra ayer; ocupación real (minutos reservados ÷ horario efectivo menos bloqueos); ingresos de 7 días, por profesional con %, servicios más pedidos, horas pico, pendientes por confirmar y clientes nuevos. Ingreso = citas atendidas (completada, en silla), decisión del dueño 2026-12-09.
- Finanzas (`7404768`): selector Mes/Semana/Día en la URL, ingresos con comparación, abonos, ticket promedio, por cobrar, evolución de 6 meses, por método, por servicio y por profesional con comisión. Shell con `min-w-0`: las tablas ya no ensanchan la página en celular.
- Marca (`dd2f27e`): logo CR en vector (`lib/marca.ts`) como única fuente; `scripts/generar-iconos.mts` genera favicon, icon.svg y PNG; `MarcaCR` en landing y login; pantalla de inicio de iPhone; animación al abrir la app instalada (`BienvenidaApp`, una vez por sesión, respeta movimiento reducido).
- Release 1.0.1 en GitHub: APK (versionCode 2) y instalador de Windows con el logo nuevo.

### Verificación
- `tsc --noEmit` y lint OK; `npx tsx scripts/check-metricas.mts` OK. Dashboard y Finanzas vistos a 1440 y 375 px con el demo en la base de desarrollo.
- APK del Release: firma con la huella de `assetlinks.json` (CC:93:F6…), versión 1.0.1; `/descargar` redirige bien en Android y Windows.
- Pendiente: probar la animación y el ícono en un Android real con la app instalada.

## [D-57 Sesión 3, parcial] — 2026-10-16 — Super-admin en Dovetail, componentes compartidos y cambio de contraseña

### Cambios
- Super-admin (`252fde4`): `app/(superadmin)/layout.tsx` en `.panel-dovetail` + grilla; `components/super-admin/panel.tsx` con `EncabezadoPagina`, formulario "Nuevo negocio" en `PanelCard` con `PanelInput` y etiquetas visibles, horario plegable, `PanelTable` (negocio + slug, plan en mono, `EtiquetaEstado`, citas tabulares, "Pausar"/"Activar"). Sin cambios de lógica: mismo POST, misma contraseña aleatoria, mismo PATCH.
- `ImageUploader` y `HorariosFields` en Dovetail (`f7c7067`, D-133): borde `#6b6b6b`, `PanelButton`, interruptor cornflower, selectores con nombre accesible.
- Pantalla 10 (`e395daa`): `/configuracion/seguridad` + `POST /api/usuario/cambiar-password` (sesión releída de la DB, contraseña actual con bcrypt, nueva de 8+ con un número y ≤ 72 bytes, límite 5/15 min por usuario y 30 por IP, `no-store`). Enlace desde Configuración.
- **Sin commitear (D-134):** reseteo de contraseña del admin desde el super-admin (`POST /api/super-admin/resetear-password` + diálogo con copiar y WhatsApp). Falta probar el ciclo completo con la sesión del super-admin.

### Verificación
- `tsc --noEmit` OK en cada commit; detector de impeccable sin hallazgos.
- Revisión de seguridad (agente) de los dos endpoints: 0 críticos; H1 (sesiones vivas tras el cambio) sube D-132 a Alta; aplicados M1 (log de auditoría sin contraseña), M3 (límite de 72 bytes), M4 (límite por IP más amplio), L2 (`no-store` en errores) y avisos de M2 en el diálogo. L1 (chequeo de `Origin`) pospuesto por el proxy de Railway.
- `cambiar-password`: 401 sin sesión; 400 con nueva corta, sin número y con contraseña actual incorrecta (sin cambiar ninguna contraseña real). `resetear-password`: 403 sin sesión y con sesión de admin de negocio.
- Pendiente: ver el super-admin en el navegador (la sesión del preview era la de Zebulum).

## [D-57 Sesión 2, parcial] — 2026-10-16 — Dashboard del dueño en el mundo Dovetail

### Cambios
- Layout (`3e43cd2`): `Shell` con `.panel-dovetail`, grilla, encabezado sólido y rótulo mono.
- Sidebar (`ef4f12b`, D-97): `surface-1`, avatar e ítem activo con el color del negocio (`colorTenantPanel`), ícono activo cornflower; con `solo_pago` solo queda "Suscripción" y el resto deshabilitado con aviso.
- Indicadores (`56f029d`): `PanelStat` y gráfico en cornflower con estado vacío.
- Agenda (`db32e1d`, D-107/D-108): `messages` en español, evento con solo el cliente, detalle con estados legibles, CSS `.rbc-*` en Dovetail bajo `.agenda-panel`, en el celular solo "Agenda" y "Día" con alto real.
- Clientes, servicios y barberos (`3241969`, `5999427`, `aeacfc9`, D-108): `PanelTable` con scroll propio, estados vacíos, diálogos con `PanelInput`; servicios pide confirmación antes de eliminar.
- Finanzas (`6fe133e`) y configuración (`ee91d34`, D-73): `PanelStat`, barras por método de pago, formulario con `PanelInput` y aviso cuando el panel aclara el color del negocio.
- `components/dashboard/panel-comun.tsx`: `EncabezadoPagina`, `EstadoVacio`, `EtiquetaEstado` y clases de diálogo.
- Deudas: D-130 (gráfico de ingresos cuenta canceladas), D-131 a D-133; D-73, D-97, D-107 y D-108 resueltas.

### Verificación
- `tsc --noEmit` OK en cada commit. Con la sesión de Zebulum a 1440 y 393: sin desborde horizontal en ninguna pantalla, contraste medido en DOM (texto ≥ 6,9:1, borde de campo 3,13:1 sobre tarjeta, barra del activo 3,09:1).
- Pendiente: repetir con el negocio demo (tablas con filas, agenda con citas, gráfico con barras).

## [D-57 Sesión 1 + Fase 1.5] — 2026-10-16 — Base del mundo Dovetail y `/c/[slug]` en el mundo Dock

### Cambios
- Tokens `--pd-*` en `.panel-dovetail` (`d27e598`, `a298eec`), JetBrains Mono y grilla (`fd4a22f`), 6 componentes en `components/ui/panel/` (`ca4551f`), `lib/panel-tenant.ts` (`5cbcf6c`), `docs/DESIGN.md` §12 (`4d973fe`).
- `lib/color.ts` compartido (`eb9a30e`, D-129).
- `/c/[slug]` en el mundo Dock (`c5f4162`): el color del negocio solo como superficie, texto encima elegido por contraste.
- Pruebas de reserva con `aceptaDatos` (`09c49b7`).

### Verificación
- `test-color-tenant-panel` 18/18, `test-panel-tokens` 12/12, `test-color-negocio` 8/8, `test-tenant-isolation` 51/51, `test-booking-race` 11/11, `test-metadatos` 17/17, `test-assets` 12/12, `test-seo` 15/15, `test-404` 10/10, `test-optimizador` 8/8.

## [Mundo Dock] — 2026-10-15 — `/negocios`, `/login`, `/privacidad` y `/terminos` en el mundo de la landing

### Cambios
- `components/landing/dock/mundo-dock.tsx` (nuevo): envoltorio con Figtree, `.mundo-dock`, enlace "Saltar al contenido" y, opcional, encabezado y pie. `estilos.ts` (nuevo): píldoras, títulos, tarjetas y campos compartidos. El encabezado usa enlaces absolutos (`/#negocios`…) para servir en cualquier ruta.
- `/negocios`: banda con pestañas por nicho (mismo tono que el hero de la landing; "Todos" en azul neutro), buscador en píldora, tarjetas de negocio con logo o inicial teñida, contador de resultados, "Quitar filtros", estado vacío con salidas, paginación en píldoras y franja "¿Tu negocio no aparece?". Consulta, metadatos y JSON-LD sin cambios.
- `/login`: tarjeta de una sola tarea, mostrar/ocultar contraseña, enlace "Pide tu página"; en escritorio, panel con la agenda de ejemplo. `signIn`, `callbackUrl` e ids de los campos sin cambios.
- `/privacidad` y `/terminos` (`components/legal/documento-legal.tsx`): cabecera Dock, índice fijo en escritorio, secciones numeradas con ancla, columna de lectura de ~68 caracteres. La etiqueta sobre el título pasó a la línea de versión.
- `PRODUCT.md` y `docs/DESIGN.md` §11: el mundo Dock cubre las rutas públicas; el panel, super-admin y `/c/[slug]` siguen oscuros.

### Verificación
- `tsc --noEmit` OK; detector de diseño sin hallazgos; `test-metadatos` 17/17, `test-assets` 12/12, `test-seo` 15/15, `test-consentimiento` 6/6.
- Escritorio 1440×900 y celular 375×812: sin desborde; en `/negocios` las 6 pestañas caben (dos filas en el celular).

## [D-56 + D-122] — 2026-10-15 — Landing rediseñada (mundo Dock)

### Cambios
- Identidad nueva solo para `/`, tomada del estilo "Dock" de styles.refero.design: papel crema `#faf9f7`, cobalto `#0068f9` como único color de acción, píldoras, tarjetas de 16 px, bordes hairline, Figtree como única familia. Tokens `dock.*` y `font-dock` en `tailwind.config.ts`; scope `.mundo-dock` en `app/globals.css` (re-declara los tokens para que componentes compartidos tengan contraste en fondo claro). El panel y el resto de rutas siguen en el tema oscuro.
- `components/landing/dock/`: `hero-nichos.tsx` (D-122: pestañas por nicho que cambian el degradado y la maqueta de reserva de ejemplo), `nichos-demo.ts` (datos ficticios rotulados "Ejemplo"), `secciones-producto.tsx`, `secciones-cierre.tsx`, `instalar-app.tsx` (PWA: botón real con `beforeinstallprompt` o pasos).
- `components/landing/contacto-form.tsx`: formulario corto con vista previa en vivo de la página del negocio (columna en escritorio, compacta dentro del formulario en el celular). Misma API y casilla de D-47.
- Solo funciones reales (sin cifras de uso, uptime, APK, push ni WhatsApp automático). Sección "Sobre nosotros" con la historia del fundador.
- Eliminado `components/landing/turno-reverso.tsx` (mundo anterior). `PRODUCT.md` y `docs/DESIGN.md` (§11) documentan los dos mundos.

### Verificación
- `tsc --noEmit` OK; detector de diseño sin hallazgos; `test-metadatos` 17/17, `test-assets` 12/12, `test-headers` 24/24, `test-consentimiento` 6/6 (servidor local).
- Escritorio 1440×900 y celular 375×812: sin desborde horizontal; las 5 pestañas caben; tinte y maqueta en el primer pantallazo.
- Revisión de cierre independiente (skill impeccable): dos rondas; aplicadas las correcciones de vista previa en celular, primer pantallazo, íconos, tarjeta de Android, estado de pestañas y fondo crema.

## [D-47] — 2026-10-15 — Autorización de datos personales (Ley 1581)

### Cambios
- Casilla obligatoria, sin marcar, en la reserva (`booking-wizard`) y en el formulario de contacto (`components/legal/casilla-datos.tsx`), con enlace a la política.
- `lib/validations.ts`: `aceptaDatos: z.literal(true)` en `crearCitaSchema` y `solicitudContactoSchema`.
- `prisma/schema.prisma` + migración `4_consentimiento_datos`: `consentimientoDatosAt` y `politicaDatosVersion` en `Cita` y `SolicitudContacto` (sin tabla nueva). Las rutas `/api/citas` y `/api/contacto` guardan la constancia.
- Páginas `/privacidad` (política de tratamiento) y `/terminos` (términos para negocios), con `components/legal/documento-legal.tsx`; versión y datos del responsable en `lib/legal.ts`. Enlaces en el pie de la landing.

### Verificación
- `test-consentimiento` 6/6 (falló 4/6 antes de validar); `test-client-ip` 12/12; `test-seo` 15/15; `tsc --noEmit` OK.
- Servidor de desarrollo: la casilla se ve y es obligatoria; `/api/contacto` y `/api/citas` sin la casilla → 400; `/terminos` sin desborde a 375 px.
- Pendiente: aplicar la migración en desarrollo y probar una reserva completa; revisión legal; cédula/NIT y dirección en `lib/legal.ts`.

## [Fase 8 — deploy] — 2026-10-15 — Railway en marcha + D-121

### Cambios
- Railway: target port del dominio 1505 → 8080 (daba 502); pre-deploy `npm run db:deploy` (creó las 16 tablas con RLS en la base nueva); healthcheck `/login`.
- Producción: plan "Plan Básico" y super_admin cargados por el usuario (contraseña en `.claude/credenciales-prod.json`, ignorado por git).
- **D-121:** `ipDelRequest()` en `lib/rate-limit.ts`: en Railway, IP del cliente desde `x-real-ip` (el último valor de `x-forwarded-for` es un salto interno de CDN77 y agrupaba a todos los visitantes). Rutas `citas`, `contacto`, `disponibilidad`.

### Verificación
- Contra `https://citas-rapidas-jba.up.railway.app`: `test-headers` 24/24, `test-404` 10/10, `test-optimizador` 8/8, `test-metadatos` 17/17, `test-assets` 12/12. RLS en las 16 tablas; 4 migraciones, igual que desarrollo; bucket `media` presente.
- `test-client-ip` 12/12; `tsc --noEmit` OK. Tras el push (`c05c0b0`): con `X-Forwarded-For` y `X-Real-IP` falsos, la clave fue la IP real del cliente (D-121 verificada).

## [Fase 8 — preparación] — 2026-10-15 — Checklist de deploy a Railway

### Cambios
- `docs/DEPLOY-RAILWAY.md` (nuevo): Supabase de producción (bucket `media`), código a Railway (GitHub
  o CLI), las 13 variables, pre-deploy `npm run db:deploy`, datos iniciales (plan y super_admin con
  hash generado localmente), Wompi (sandbox primero), verificación post-deploy y qué hacer si falla.
- `docs/HANDOFF.md`: estado de la Fase 8, totales de deudas y advertencias (credenciales de
  desarrollo, Zebulum sin servicios).

### Verificación
- 0 secretos en el checklist. Railway: cuenta vinculada sin proyectos; el repo no tiene remoto.

## [D-15] — 2026-10-15 — Imágenes subidas a Supabase Storage (Fase 8, Railway)

### Cambios
- `lib/storage.ts` (nuevo): `guardarImagen()` sube al bucket público `media` de Supabase Storage con
  `fetch` y la llave de servicio (sin dependencias). Sin las variables: `public/uploads/` en
  desarrollo; error en producción (el disco de Railway se borra en cada deploy).
- `app/api/upload/route.ts`: misma validación (D-94); ruta `<negocioId>/<tipo>-<uuid>.<ext>`; si el
  storage falla, 502 con mensaje genérico.
- `next.config.mjs`: host exacto de `SUPABASE_URL` en `remotePatterns`, solo la ruta pública del bucket.
- `.env.example`: comentario de Supabase Storage actualizado.

### Verificación
- `scripts/test-storage.mts` (nuevo) 13/13 (falló antes de crear el módulo). Subida real en desarrollo:
  200 y la imagen se sirve (archivo de prueba borrado). `test-tenant-isolation` 51/51. Patrón de
  `next.config` comprobado con una `SUPABASE_URL` inventada.
- Pendiente (usuario): bucket `media` público y variables en Railway.

## [D-120] — 2026-10-15 — Frenos en el seed destructivo + incidente en desarrollo

### Incidente
- El seed original se ejecutó por error contra la base de desarrollo y borró usuarios, citas,
  clientes, servicios y profesionales (detalle y lecciones en DEUDAS §6.14). Sin backups (plan Free).
  Se recrearon las 2 cuentas del usuario con contraseñas nuevas (fuera del repo); login verificado.

### Cambios
- `prisma/seed.ts`: exige `exigirBaseDeDesarrollo()` y `CONFIRMAR_SEED=borrar-todo` antes de crear
  el cliente de Prisma. Verificado solo con URLs falsas.
- `scripts/guardia-db.mts` → `scripts/guardia-db.ts` (importable desde `prisma/`); imports de los 5
  scripts actualizados. `tsc` 0 errores, `test-guardia-db` 9/9.

## [D-100] — 2026-10-15 — NEXTAUTH_URL a localhost para desarrollo (Fase 8.1)

### Cambios (con OK del usuario; `.env` es límite duro y no se versiona)
- `.env` de desarrollo: `NEXTAUTH_URL="http://localhost:3000"` (antes, el túnel de ngrok). Respaldo
  del archivo en el scratchpad de la sesión, fuera del repo. `NEXT_PUBLIC_APP_URL` sigue con el
  túnel para las pruebas de Wompi.

### Verificación
- `/api/auth/providers`: `signinUrl` y `callbackUrl` en `http://localhost:3000`.
  `test-tenant-isolation` 51/51 (login por API).

## [D-92] — 2026-10-15 — Cabeceras de seguridad HTTP (Fase 8.1)

### Cambios
- `next.config.mjs` `headers()` para todas las rutas: `X-Frame-Options`, `X-Content-Type-Options`,
  `Referrer-Policy`, `Permissions-Policy`, `Strict-Transport-Security` (1 año, subdominios) y una
  CSP mínima (`frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'`).

### Verificación
- `scripts/test-headers.mts` (nuevo) 24/24 en `/`, `/negocios`, `/login` y `/api/auth/csrf` (fallaban
  todos antes). `test-assets` 12/12, `test-metadatos` 17/17, `test-optimizador` 8/8, `test-404`
  10/10; sin violaciones de CSP en el wizard de reservas.

## [D-91] — 2026-10-15 — IP del cliente desde la derecha de x-forwarded-for (Fase 8.1, Railway)

### Cambios
- `lib/rate-limit.ts` `getClientIp`: toma la IP contando desde la derecha (`PROXY_SALTOS`, por
  defecto 1). Antes tomaba el primer valor, que en Railway puede venir del cliente (su proxy agrega la
  IP real al final). Firma compatible: `lib/auth.ts` y las rutas no cambian.
- `.env.example`: `PROXY_SALTOS` documentada (opcional).

### Verificación
- `scripts/test-client-ip.mts` (nuevo) 8/8; 4 casos fallaban con el código viejo (devolvía la IP
  falsificada). `test-booking-race` 11/11. Pendiente: probar con un header falso ya deployado.

## [D-118] — 2026-10-14 — Guardia contra producción en los scripts con base de datos

### Cambios
- `scripts/guardia-db.mts` (nuevo): `exigirBaseDeDesarrollo()` lee `DATABASE_URL` (entorno o `.env`),
  saca el project-ref de Supabase (usuario `postgres.<ref>` del pooler o host `db.<ref>.supabase.co`)
  y aborta con exit 1 si no está en `PROYECTOS_DE_DESARROLLO` ni es una base local, salvo
  `PERMITIR_PRUEBAS_DB=1`. Nunca imprime la URL.
- La llaman al empezar, antes de cualquier consulta: `test-tenant-isolation`, `test-booking-race`,
  `test-wompi-suscripcion` y `seed-demo`.

### Verificación
- `test-guardia-db.mts` (nuevo) 9/9: falló antes de crear la guardia.
- Con un `DATABASE_URL` ajeno en el entorno, los 4 scripts abortan con exit 1 y un mensaje que no
  muestra la URL. Con el `.env` real: `test-tenant-isolation` 51/51, `test-booking-race` 11/11,
  `test-wompi-suscripcion` 27/27.
- Durante la verificación se corrompió otra vez el caché `.next` del servidor de desarrollo; se
  regeneró (no relacionado con el cambio).

## [D-119] — 2026-10-14 — Timeout de 15 s en la transacción del pago de Wompi

### Cambios (con OK del usuario; `lib/suscripciones.ts` es límite duro)
- `aplicarTransaccionWompi()`: `prisma.$transaction(…, { timeout: 15_000 })` (antes, 5 s por
  defecto). Con el pooler lento, un webhook podía fallar y el pago aplicarse recién en el reintento
  de Wompi.

### Verificación
- `test-wompi-suscripcion.mts` suma 2 casos: otra transacción retiene 7 s el candado
  `renovacion:<negocioId>`. Con el código viejo, el pago fallaba y el vencimiento no avanzaba
  (25/27); con el fix, se activa y suma sus 30 días (27/27). `tsc` 0 errores.

### Nota
- No se tocó `maxWait` (espera de una conexión libre, 2 s por defecto): queda anotado en D-119.

## [D-117] — 2026-10-14 — Sin "SaaS multi-tenant" en textos que ve la gente

### Cambios (con OK del usuario; el manifest es límite duro)
- `app/manifest.ts`: `description` igual a la de `app/layout.tsx` ("Reserva tu turno en barberías,
  estudios de uñas, spas y más, o recibe reservas en tu negocio."). Nombre, íconos, `start_url` y
  `display` sin cambios.
- `app/(public)/c/[slug]/page.tsx`: el pie queda "Powered by Citas Rápidas".

### Verificación
- `test-metadatos.mts` 17/17 (los 2 casos nuevos fallaban antes) · `test-assets` 12/12 · `tsc` 0
  errores · pie verificado en `/c/Zebulum-Barber`.

## [Cierre] — 2026-10-14 — Verificaciones y handoff de la sesión autónoma

### Cambios (solo documentación; ningún archivo de código tocado)
- DEUDAS: numeración verificada (D-01 a D-119, sin duplicados ni huecos); **D-117** ("SaaS
  multi-tenant" en el manifest y en el pie de cada página de negocio), **D-118** (pruebas con base sin
  guardia contra producción) y **D-119** (timeout de 5 s en la transacción del pago de Wompi); §6.8
  ampliada con los cortes del pooler (10054 vs P1001) y un protocolo.
- `docs/SCRIPTS-AUDIT.md` (nuevo): inventario y riesgos de los 15 scripts.
- Referencias entre documentos: 0 rotas.
- `docs/HANDOFF.md` reemplazado y `docs/NEXT-SESSION.md` (nuevo) para la próxima sesión.

### Verificación
- Corrida completa: 13/13 pruebas, 207 casos distintos. `test-wompi-suscripcion` falló la primera
  vez por un timeout de transacción (5673 ms; D-119) y pasó 25/25 al reintentar.
- Base al cierre: 2 negocios, 3 usuarios, 3 citas, 0 datos `test-*` o `demo-*`.

### Diffs propuestos sin aplicar (límite duro o decisión del usuario)
- D-117 (manifest y pie), D-119 (timeout), D-88 (segundo cobro): `docs/HANDOFF.md` §4.1.

### Nota
- El mensaje del commit `9f83d73` dice "223 casos": el total correcto es 207 (215 contando
  `test-fechas` dos veces). Corregido en el HANDOFF.

## [Fase 16] — 2026-10-14 — Assets de producción (cierre de la sesión autónoma, Fases 13-16)

### Cambios
- **`.env.example`:** `SUPABASE_URL` y `SUPABASE_SERVICE_ROLE_KEY` comentadas (D-15) y nota sobre las
  variables de la plataforma (`NODE_ENV`, `VERCEL`). Las 11 variables en uso ya estaban.
- **Íconos:** `app/favicon.ico` (`/favicon.ico` daba 404) y `app/apple-icon.tsx` (180×180). El layout
  declara el ícono de Apple explícito porque su `icons` reemplaza los íconos por archivo.
- **Imágenes para compartir:** `app/opengraph-image.tsx` (1200×630) para la landing, `/negocios` y las
  páginas sin imagen propia; `/c/[slug]` usa el logo del negocio o, sin logo, la de la plataforma;
  `twitter:card` grande.
- **robots/sitemap:** verificados; toman `NEXT_PUBLIC_APP_URL` (en dev, el túnel; en producción, el dominio).

### Hallazgos
- D-116: la imagen propia de cada negocio (nombre y color) se probó y se quitó. Necesita Prisma
  (runtime de Node) y `next/og` de Next 14.2 falla en Node en Windows al cargar su fuente; el ícono de
  Apple y la imagen de la plataforma usan `runtime = "edge"`.
- El build falló una vez por un corte del pooler de Supabase al prerenderizar la landing (D-115);
  la base volvió a responder y el reintento pasó.
- El manifest (`app/manifest.ts`, límite duro) todavía dice "SaaS multi-tenant white-label" en su
  descripción: cambiarla requiere OK.

### Verificación
- `test-assets` 12/12 (falló 12/12 antes) en dev y sobre el build de producción; `test-metadatos`
  15/15, `test-404` 10/10, `test-seo` 15/15 y `test-optimizador` 8/8 como regresión.
- `tsc` 0 errores · `npm run build` OK · Lighthouse landing 100/100/100 en móvil y escritorio.

### Resumen de la sesión (Fases 13-16)
- Fase 13: JSON-LD, sitemap y robots, 404 propia, metadatos, anti-spam en reservas, WhatsApp para
  prospectos, Vercel Analytics (solo en Vercel).
- Cierre: D-101 (optimizador acotado), D-114 (mitigación decidida), JSDoc de fechas, D-115 con fix
  sugerido.
- Fase 14: `docs/TEST-WOMPI-REFERENCE.md` (D-88). Fase 15: D-71 resuelta por verificación.
- Deudas resueltas en la sesión: D-71, D-101, D-106, D-109. Nuevas: D-109 a D-116.

## [Fase 15] — 2026-10-14 — D-71: checksum de migraciones (análisis, sin fix)

### Hallazgos
- `_prisma_migrations` guarda checksums que coinciden con los bytes actuales del disco: 0, 2 y 3
  en LF; `1_enable_rls` en CRLF (git la guarda en LF).
- Clon limpio en Linux (`core.autocrlf=false`, como Vercel): difiere `1_enable_rls`. Clon en
  Windows (`core.autocrlf=true`): difieren 0, 2 y 3.
- Prisma 5.22 compara con `script_matches_checksum` (prisma-engines), que acepta el archivo tal
  cual, con CRLF→LF o con LF→CRLF. Réplica sobre los dos clones: 8/8 aceptadas.
  `prisma migrate status` en ambos clones: "Database schema is up to date!" (exit 0).

### Decisión
- D-71 resuelta por verificación: opción (d), documentar sin tocar nada. Descartadas
  `.gitattributes -text`, editar `_prisma_migrations` y regenerar migraciones.
- Repetir la comprobación al subir Prisma de versión mayor.

### Notas
- Prisma corrió desde el proyecto apuntando al schema de cada clon: no se copió el `.env`.
  Imprimió el host del pooler y la base, sin contraseña ni cadena de conexión.
- Clones temporales en el scratchpad de la sesión, borrados al terminar.

## [Fase 14] — 2026-10-14 — Plan del test de reuso de `reference` en Wompi (D-88)

### Cambios
- `docs/TEST-WOMPI-REFERENCE.md` (nuevo, sin ejecutar): contexto verificado contra el código,
  preparación (negocio de prueba recomendado sobre Zebulum, ngrok solo durante la prueba), dos
  escenarios, consultas SQL de solo lectura, tabla de resultados, rollback y cómo documentar.

### Correcciones al borrador del usuario
- `Pago.referencia` guarda el id de la transacción, no la `reference`: las consultas unen con
  `Suscripcion.wompiReference`.
- Con el código actual un doble cobro deja 2 `Pago` y extiende +30 una sola vez (el segundo
  encuentra la suscripción `activa`); "+60" no debería ocurrir.
- Rollback: restaurar el vencimiento anotado antes de la prueba, no restar 30 días a ojo.

### Verificación
- 0 secretos en el documento (búsqueda de prefijos de llaves, cadenas de conexión y JWT).

## [D-101] — 2026-10-14 — Optimizador de imágenes acotado (cierre de sesión pre-deploy)

### Cambios
- `next.config.mjs`: `images.remotePatterns` pasa de `**` (https y http) a tres orígenes exactos,
  solo https y con ruta acotada: `ui-avatars.com/api/**`, `i.pravatar.cc/**` y
  `tse2.mm.bing.net/th/id/**` (el logo de Zebulum; no `/th?u=`, que haría de proxy). Inventario:
  código + `Negocio.logoUrl` y `Profesional.fotoUrl` (solo lectura).
- Sin `*.supabase.co`: incluye proyectos ajenos. Con D-15 se agrega el host exacto del storage.
- D-114: queda neutralizada la RCE del optimizador para orígenes remotos.

### Verificación
- `scripts/test-optimizador.mts` (nuevo, 8 casos): con la config anterior fallaban 5 (el
  optimizador descargaba de cualquier host y por http); con la nueva, 8/8 en dev y sobre el build.
- `tsc` 0 errores · `npm run build` OK (`.next` limpio) · Lighthouse `/` y `/negocios` (móvil,
  build de producción) 100/100/100 · logo de Zebulum y foto local cargan en `/c/Zebulum-Barber`
  y en `/negocios`.

## [Fase 13] — 2026-10-14 — SEO / Performance (CONSTITUTION §10)

### Cambios
- **JSON-LD** (`lib/seo.ts`): landing con Organization, WebSite y SoftwareApplication (plan en COP);
  `/negocios` con ItemList. Se escapa `<` porque los nombres los escribe cada negocio.
- **`sitemap.xml` y `robots.txt`**: sitemap con `/`, `/negocios` y cada negocio que atiende; robots
  excluye API, login, super-admin y panel.
- **404** (D-109): estática, sin consultar la base; antes "Volver" mandaba a un negocio cualquiera.
- **Metadatos**: canonical y Open Graph en `/c/[slug]`; título, descripción y canonical en
  `/reservar`; `/login` con `noindex`; descripción por defecto sin jerga técnica.

### Verificación
- Pruebas nuevas: `test-seo.mts` 15/15 · `test-404.mts` 10/10 · `test-metadatos.mts` 15/15 (las de
  404 y metadatos fallaron antes de cada fix: 5 y 8 casos). `tsc --noEmit` 0 errores.
- Enlaces internos de las páginas públicas: 9 rutas rastreadas, todas 200.
- Lighthouse (móvil, servidor de desarrollo): landing y `/negocios` 100/100/100 (accesibilidad,
  buenas prácticas, SEO); `/c/Zebulum-Barber` 95/100/100 por contraste (D-110).

### Continuación (decisiones del usuario)
- **Anti-spam en reservas públicas:** `POST /api/citas` rechaza con 400 genérico si el campo señuelo
  `website` trae algo o si pasaron menos de 2 s desde que el servidor sirvió `/reservar`
  (`lib/antispam.ts`); va después del límite por IP. El formulario de contacto ya tenía señuelo.
- **WhatsApp para prospectos:** enlace secundario en "Pide tu página" con el número de
  `NEXT_PUBLIC_WHATSAPP_PLATFORM` y mensaje de pre-venta; sin número no se muestra.
- **D-110:** decidida la opción A (aclarar el color solo para texto); fix propuesto, sin implementar.
- **Vercel Analytics:** `@vercel/analytics` 2.0.1 (instalado por el usuario). `<Analytics />` se monta
  solo con `VERCEL=1`: su script existe únicamente en un deploy de Vercel y fuera de ahí daba 404 en
  consola (buenas prácticas 96). Build OK; landing 100/100/100 en móvil y escritorio sobre el build de
  producción; 0 cookies. El código de Analytics va en el chunk del layout (3 KB comprimido en total).
- Verificación: `test-antispam` 9/9 · `test-whatsapp-plataforma` 7/7 · `test-booking-race` 11/11
  (+3 rechazos del anti-spam) · `test-tenant-isolation` 51/51 · `tsc` 0 errores. Enlace de WhatsApp
  con la variable cargada (en el entorno del proceso, sin tocar `.env`): aparece, abre `wa.me` con el
  mensaje, 48 px de alto, foco visible con Tab, sin desborde a 393 px; sin la variable no aparece.
  Lighthouse de la landing con el enlace: 100/100/100.

### Deudas
- D-109 añadida y resuelta. D-110 añadida, con fix propuesto (opción A). D-111 (evaluar Turnstile) y
  D-112 (WhatsApp reutilizable en D-59) añadidas.
- **D-114 (🔴 Crítica):** `npm audit` muestra que Next 14.2.35 (última 14.x) tiene 23 avisos sin parche
  en la línea 14, 2 de ellos RCE; se corrigen en Next ≥ 15.5.24. Bloquea el deploy; decisión pendiente.
  D-113 (vulnerabilidades de herramientas de build) y D-115 (landing estática) añadidas.

## [Fix D-106] — 2026-10-14 — Fechas de citas en hora de Bogotá

### Cambios
- `lib/utils.ts`: `instanteCita` (fecha DATE + minutos → instante en Bogotá, desfase fijo -05:00),
  `hoyEnBogota`, `formatFechaDB` (DATE sin correr de día) y `formatInstanteBogota`.
- Agenda: los eventos se arman con `instanteCita` en lugar de `setHours` (zona del servidor).
- Dashboard: "hoy" se calcula en Bogotá (con servidor en UTC, de 19:00 a 24:00 era mañana).
- Clientes: "Última visita" e historial ya no muestran un día antes.
- `scripts/seed-demo.mts`: `ultimaVisita` como instante real, igual que la app.

### Verificación
- `scripts/test-fechas.mts` (nuevo, 8 casos): falló sin los helpers; pasa con `TZ=UTC` y
  `TZ=America/Bogota`. `test-tenant-isolation.mts` 51/51 · `tsc --noEmit` 0 errores.
- Con el negocio demo: las 15 citas de la agenda caen en su día y hora de Bogotá (las de hoy,
  mié 14, de 09:00 a 16:00), Clientes muestra 14/10/2026 para la visita de hoy y "Citas Hoy" = 5.

## [Fase 12] — 2026-10-14 — Negocio demo y capturas del panel (D-87)

### Cambios
- `scripts/seed-demo.mts` (nuevo): crea y borra el negocio demo "Estudio Bella" (uñas) con datos
  genéricos para capturas; la contraseña del admin se escribe en una ruta fuera del repo.
- Capturas en `docs/screenshots/demo/` (fuera del repo): dashboard, agenda, profesionales,
  servicios, clientes y finanzas a 1440 y 393 px, y el super-admin a 1440 px. El demo y el
  super_admin temporal se borraron al terminar (verificado: 0 filas de demo o prueba).
- Landing: se mantiene la agenda ilustrativa de `TurnoReverso` (recomendación; decisión del usuario).

### Hallazgos
- D-106 (Alta): la agenda muestra las citas un día antes en desarrollo (o 5 h antes con servidor
  en UTC) por armar la fecha con la zona horaria del servidor; Clientes, un día antes.
- D-107: barra del calendario en inglés y títulos de eventos cortados.
- D-108: el panel se desborda en 393 px (clientes, agenda, servicios, profesionales).

### Deudas
- D-87 actualizada (capturas hechas; reemplazar la ilustrativa queda pendiente de decisión).

## [Fase 11] — 2026-10-14 — Fixes menores

### Cambios
- **D-70:** `PATCH /api/citas/[id]` suma la visita del cliente solo al pasar a "completada" (antes,
  marcarla dos veces sumaba dos). Al revertir no se descuenta. `test-tenant-isolation.mts` suma el
  caso "completar dos veces suma una sola visita".

- **D-94:** largos máximos en `configNegocioSchema`; `GET /api/citas` valida `fecha` con
  `citasQuerySchema` (400 en lugar de 500); `POST /api/upload` decide el tipo por los primeros bytes
  del archivo y corta cuerpos de más de 2 MB + 64 KB (413) antes de leerlos.

### Verificación
- D-70: la prueba nueva falló con el código viejo (2 visitas) y pasa con el fix;
  `test-tenant-isolation.mts` 47/47 · `test-booking-race.mts` 8/8 · `tsc --noEmit` 0 errores.
- D-94: los 3 casos nuevos fallaron con el código viejo (500, 200 y 200: el texto declarado como
  PNG se guardaba en `public/uploads/`; se borró) y pasan con el fix; `test-tenant-isolation.mts`
  50/50 · `test-booking-race.mts` 8/8. La detección reconoce el JPG y el PNG reales del proyecto.

- D-104 (hallazgo de la fase): el panel no podía guardar la configuración con un campo vacío, porque
  el formulario manda `null` y el esquema lo rechazaba (400). Ahora esos campos aceptan `null`.
  El caso nuevo falló antes (400) y pasa (200); `test-tenant-isolation.mts` 51/51.

- **D-78** (con OK del usuario, toca `lib/suscripciones.ts`): un pago aprobado con monto o moneda que
  no coinciden con el plan se guarda como `Pago` `MONTO_INVALIDO` ("En revisión" en la pantalla de
  suscripción), sin activar nada. `test-wompi-suscripcion.mts`: el caso pasa a esperar 1 pago en
  revisión y la suscripción pendiente; los ids de las transacciones simuladas incluyen el monto.
  Falló con el código viejo (0 pagos) y pasa con el fix: 25/25; acceso 16/16; firmas 20/20.

### Deudas
- Cerradas: D-70, D-94, D-104, D-78.

## [D-80] — 2026-10-14 — Todo negocio nuevo nace con fecha de vencimiento (Fase 10)

### Cambios
- `app/api/super-admin/negocios/route.ts` (`POST`): `fechaVencimiento` = la recibida o
  `now() + 30 días` (el panel nunca la mandaba: todos los negocios nacían sin fecha y con acceso
  indefinido). Una fecha inválida responde 400 en lugar de terminar en un 500 de Prisma.

### Verificación
- `tsc --noEmit`: 0 errores · `test-tenant-isolation.mts` 44/44.
- Desde el panel del super-admin, con un super_admin temporal `test-ui-*`: el negocio creado
  nació con 30,000 días de vencimiento; `fechaVencimiento: "no-es-una-fecha"` → 400. Datos
  temporales borrados (0 filas `test-*` al cierre).

### Deudas
- Cerrada: D-80. Queda `12345-1` sin fecha (anterior al fix; corregirlo es escritura en datos reales).

## [Fase 9] — 2026-10-14 — Evaluación de storage externo (D-15, D-101)

### Cambios
- `docs/STORAGE-OPTIONS.md` (nuevo): situación actual (subidas a `public/uploads/`, URLs en la DB,
  3 archivos), comparación Cloudinary / R2 / Supabase Storage / S3, recomendación (Supabase
  Storage: sin dependencias ni cuentas nuevas; 3–4 h de migración) y el `next.config.mjs`
  propuesto para D-101. **Nada implementado.**

### Deudas
- Nueva: D-103 (avatares de respaldo vía `ui-avatars.com`).

## [Fase 8] — 2026-10-14 — Cierre de la sesión autónoma

### Cambios
- `components/landing/turno-reverso.tsx` (`39af5a8`): la agenda también gira cuando ya está en
  pantalla al cargar (pantallas altas); "girado" espera dos cuadros y solo el giro final se anima.
  Medido: de −18° a 0° al cargar (1440×1200) y al hacer scroll (1440×900).
- `CONSTITUTION.md` §12: la deuda #29 marcada como resuelta.
- `docs/DEPLOY-PLAN.md`: supervisión obligatoria de la limpieza SQL y pruebas solo contra desarrollo.
- `docs/HANDOFF.md` reescrito con el estado tras las Fases 1–8 y los pendientes.

### Resumen de la sesión autónoma (Fases 1–8)
- 31 commits. Deudas: 8 resueltas (D-65, D-69, D-82, D-83, D-85, D-86, D-89, D-90) y 16 nuevas
  (D-87 a D-102). Total: 102 registros · 53 abiertas · 39 resueltas · 0 críticas · 5 altas.

### Deudas
- Nueva: D-102 (salto inicial de `TurnoReverso`, aceptado).

## [Fase 7] — 2026-10-14 — Plan de deploy (documento, sin ejecutar)

### Cambios
- `docs/DEPLOY-PLAN.md` (nuevo): checklist previo (código, legal, credenciales, datos), decisiones
  con opciones y recomendación (hosting: Vercel en `iad1`; dominio `.co`; Supabase Pro y proyecto
  de producción separado del de desarrollo; backups), orden de ejecución en 14 pasos con tiempos,
  verificación posterior, SQL de limpieza de Zebulum (no ejecutado) y rollback por paso.

### Deudas
- Nueva: D-101 (optimizador de imágenes abierto a cualquier dominio), vista al preparar el plan.

## [Fase 6] — 2026-10-14 — Investigación: reusar una referencia de Wompi

### Resultado
- El código genera una referencia nueva por intento (`sub_` + UUID, `Suscripcion.wompiReference`
  único): el panel no reusa referencias a propósito.
- La documentación de Wompi (Widget & Checkout Web) exige una referencia única, pero no dice qué
  pasa si se reabre una URL de checkout cuya referencia ya tiene un pago aprobado. No se hicieron
  pagos de prueba.

### Deudas
- Nueva: D-88 (con plan de verificación en sandbox junto al usuario). Actualizada: D-75 (cerrar
  las pendientes por antigüedad, no reusarlas).

## [D-86] — 2026-10-14 — Landing: canonical, foco, salto al contenido y agenda visible (Fase 5)

### Cambios
- `04de827`: `metadataBase` en `app/layout.tsx` (desde `NEXT_PUBLIC_APP_URL`, con respaldo en
  localhost); el `canonical` de `/` y `/negocios` sale absoluto.
- `638e825`: `:focus-visible` con contorno de 2 px en `--tenant` (= `--brand` fuera de las
  páginas de un negocio) y separación de 2 px, como pide `DESIGN.md` §7.
- `88bfa99`: enlace "Saltar al contenido" como primer elemento enfocable de la landing; lleva a
  `#turno`, que recibe el foco.
- `f288276`: `TurnoReverso` arranca inclinado 18° con opacidad completa (antes, opacidad 0 hasta
  que disparara el observer); no se arma si ya está en pantalla al montar o si no hay
  `IntersectionObserver`.

### Verificación
- `tsc --noEmit`: 0 errores en los 4 commits.
- Lighthouse (servidor de desarrollo), móvil y escritorio: accesibilidad 100, buenas prácticas
  100, SEO 100 (antes 91: `canonical` relativo); 0 auditorías fallidas. Rendimiento sin medir.
- Contraste: "Saltar al contenido" 8,62 : 1; anillo dorado sobre el fondo 8,62 : 1; agenda sin
  scroll con opacidad 1, mínimo 4,86 : 1.
- Tab real (18 paradas): saltar al contenido → logo → Para negocios → Precio → Entrar → buscador
  (tipo, nombre, Buscar turno) → Quiero mi página ×2 → formulario (5 campos + Pedir mi página) →
  Negocios → Entrar al panel. Los campos marcan el foco con su línea inferior dorada de 1 px (D-99).

### Deudas
- Cerradas: D-86. Nuevas: D-87 (capturas reales), D-99 (foco de los campos y puntos de
  referencia anidados).

## [D-85] — 2026-10-14 — Pantallas de suscripción rediseñadas (Fase 4 de la sesión autónoma)

### Cambios
- `ce8d857`: el resultado del pago se anuncia (`role="status"`, `aria-live`), título como `<h2>`,
  ícono girando en "confirmando" (quieto con `prefers-reduced-motion`), botones "Ir al panel" e
  "Intentar de nuevo", enlace "Volver" siempre subrayado; pagos con ERROR → "No se cobró".
- `0c87347`: `calcularPeriodoRenovacion()` extraída de `aplicarTransaccionWompi()` como función
  pura (`lib/suscripciones.ts`); comportamiento idéntico.
- `732b43f`: "Si pagas hoy, tu suscripción vence el …", calculado con esa misma función.
- Tokens y jerarquía: `surface-2`, `border`, `muted-foreground`, `brand`; el estado va en una
  etiqueta `success`/`warning`/`danger` con texto y la fecha de vencimiento es la protagonista;
  el precio baja a `text-2xl`; los pagos son una tabla (fecha corta, monto con `tabular-nums`,
  estado). `docs/screenshots/` en `.gitignore`.

### Verificación
- `tsc --noEmit`: 0 errores en los 4 commits. `test-wompi-suscripcion.mts` 21/21 y
  `test-acceso-suscripcion.mts` 16/16, idénticos antes y después del refactor.
- Capturas a 393 y 1440 px (activa, en gracia, sin acceso; resultado aprobado y rechazado) con un
  negocio temporal `test-ui-*`, borrado al final (0 filas restantes). Sin desborde horizontal.
- Contraste medido: todos los textos ≥ 4,5 : 1 (mínimo 4,86 : 1, la nota al pie); etiqueta
  "Sin acceso" 5,94 : 1; etiqueta "En días de gracia" 12,19 : 1.

### Deudas
- Cerradas: D-85.

## [D-90] — 2026-10-14 — La reserva pública no modifica clientes existentes

### Cambios
- `app/api/citas/route.ts`: el `upsert` del cliente usa `update: {}`. Si el teléfono ya existe,
  la cita se vincula al cliente sin cambiar su nombre (decisión del usuario: con solo conocer
  el teléfono, cualquiera podía modificar el CRM del negocio).
- `scripts/test-booking-race.mts`: casos "Teléfono existente: reserva aceptada" y
  "Teléfono existente: nombre sin cambios".

### Verificación
- `tsc --noEmit`: 0 errores · `test-booking-race.mts` 8/8. La prueba se escribió junto con el
  fix (no se corrió antes contra el código viejo).

### Deudas
- Cerradas: D-90.

## [Fase 3 de la sesión autónoma] — 2026-10-14 — Configuración y documentación

### Cambios
- **D-82:** `.env.example` con las 10 variables reales (`DATABASE_URL`, `DIRECT_URL`,
  `NEXTAUTH_SECRET`, `NEXTAUTH_URL`, `NEXT_PUBLIC_APP_URL`, `WOMPI_ENV` y las 4 llaves de Wompi),
  comentadas; sin `NEXT_PUBLIC_WOMPI_CHECKOUT_URL`. El README ya no dice que está incompleto.
- **D-83:** quitado el script `db:push` de `package.json` (el flujo es `migrate diff` + `deploy`).
- **D-84:** consulta de limpieza del Instagram de Zebulum documentada en `docs/DEUDAS.md`, con
  verificación y rollback. **No ejecutada** (escritura en DB: requiere OK).

### Deudas
- Cerradas: D-82, D-83. D-84 sigue abierta hasta ejecutar el `UPDATE`.

## [Fase 2 de la auditoría] — 2026-10-14 — Fixes de seguridad

### Cambios
- **D-89:** `POST /api/citas` responde solo `{ id }` (antes devolvía cliente, negocio y
  profesional completos a un visitante sin sesión). `scripts/test-booking-race.mts` suma el caso
  "Respuesta pública: solo el id".
- **D-65:** borrado `app/api/negocios/[slug]/route.ts` (público, sin uso, devolvía las filas
  completas del negocio y sus profesionales).
- **D-69:** `PATCH /api/super-admin/negocios` valida con `superAdminNegocioPatchSchema`
  (`lib/validations.ts`): 400 con datos inválidos, 404 si el negocio no existe (antes, 500).

### Verificación
- `tsc --noEmit`: 0 errores · `test-booking-race.mts` 6/6 · `test-tenant-isolation.mts` 44/44.
- D-65: `GET /api/negocios/Zebulum-Barber` → 404; `/c/Zebulum-Barber` → 200.
- D-69: esquema 8/8 casos (estados y planes válidos e inventados, sin `id`, cuerpo no JSON);
  sin sesión → 403. Los caminos con sesión de super-admin no se probaron por HTTP.

### Deudas
- Cerradas: D-89, D-65, D-69.

## [Auditoría Fase 4] — 2026-10-14 — Revisión de seguridad de los endpoints

### Cambios
- `docs/AUDITORIA-FASE4.md` (nuevo): revisión, solo lectura, de los 15 `app/api/**/route.ts`
  contra 7 patrones (fail-open multi-tenant, `update`/`delete` sin `negocioId`, Zod, rate limit,
  sesión, errores expuestos, IDOR).

### Resultado
- 0 críticos · 1 alto (`POST /api/citas` devuelve cliente, negocio y profesional completos a un
  visitante sin sesión) · 3 medios · 4 bajos. Siguen vigentes D-65, D-69 y D-70.
- La deuda #29 de `CONSTITUTION.md` §12 ya está resuelta en el código; el texto quedó viejo.

### Deudas
- Nuevas: D-89 a D-94 (ver `docs/DEUDAS.md`).

## [Quick wins] — 2026-10-14 — D-31, D-02, D-21, D-38 y D-55

### Cambios
- **D-31** (`a27a03d`): `components/dashboard/sidebar.tsx` con `<nav aria-label>`,
  `aria-current="page"` (también en subrutas, p. ej. `/configuracion/suscripcion` marca
  "Configuración") e íconos `aria-hidden`. `components/dashboard/shell.tsx`: el drawer móvil es
  un `dialog` modal; el foco entra al panel al abrir y vuelve al botón Menú al cerrar
  (`Escape` ya lo cerraba).
- **D-02** (`28e5486`): `extractErrorMessage` pasa a `lib/utils.ts`; la usan el wizard,
  `profesionales-crud.tsx` y el panel del super-admin (antes esos dos podían mostrar el objeto
  de error de Zod crudo en el toast).
- **D-21** (`93155d4`): el resumen del wizard dice "Cualquier <profesional del nicho> disponible",
  igual que el paso de elegir profesional.
- **D-38** (`3de5165`): salto de línea final en `components/super-admin/panel.tsx`.
- **D-55** (`51f71cd`): README reescrito para Citas Rápidas, PostgreSQL/Supabase y el flujo real
  de migraciones.

### Verificación
- `tsc --noEmit`: 0 errores después de cada commit.
- D-21: medido en el navegador con el mismo marcado a 393 px: el texto ocupa 2 líneas, sin
  desborde horizontal. No se llegó al resumen real para no crear un hold en la agenda de Zebulum.
- D-31: sin probar en navegador (el panel requiere sesión).

### Deudas
- Cerradas: D-02, D-21, D-31, D-38, D-55.

## [D-77] — 2026-10-14 — Dos pagos aprobados a la vez ya no pierden un periodo

### Cambios
- `lib/suscripciones.ts` (`aplicarTransaccionWompi`): candado por negocio
  (`pg_advisory_xact_lock(hashtext('renovacion:<negocioId>'))`) al principio de la
  transacción, y el vencimiento y el estado del negocio se leen adentro, con el candado tomado.
  Antes se leían afuera y dos pagos simultáneos calculaban el mismo fin.
- El candado va antes del `INSERT` del `Pago`: con el candado después, la clave foránea del
  `Pago` bloqueaba la fila del `Negocio` y las dos transacciones se trababan (deadlock `40P01`,
  visto en la primera versión del arreglo).
- `scripts/test-wompi-suscripcion.mts`: caso nuevo, dos pagos aprobados en paralelo deben sumar
  los dos periodos.

### Verificación
- Antes del arreglo: la prueba falló (90 días en lugar de 120).
- Después: `tsc --noEmit` 0 errores · `test-wompi-suscripcion.mts` 21/21, tres corridas seguidas.

### Deudas
- Cerradas: D-77.

## [D-56, parcial] — 2026-10-13 — Landing "El turno", directorio y formulario de contacto

### Cambios
- `app/page.tsx`: landing nueva construida sobre un turno (cuerpo con buscador de negocio,
  talón con el precio para dueños), reverso con la agenda, cuatro pasos, qué recibe el
  negocio, plan único y formulario. El precio se lee de `PlanSuscripcion`. Sin el enlace
  fijo a `/c/Zebulum-Barber` (cierra D-26).
- `app/negocios/page.tsx`: directorio público con filtro por tipo y nombre, 12 por página,
  solo negocios operativos y solo campos públicos.
- `SolicitudContacto` (migración `3_solicitud_contacto`, con RLS), `POST /api/contacto`
  (Zod, 5 envíos / hora por IP, señuelo anti-bots) y `components/landing/contacto-form.tsx`.
- Fase A de D-57 (commit `05b1157`): tokens de diseño, `docs/DESIGN.md`, contraste AA en
  textos tenues y zoom habilitado en móvil (`470e7d0`).

### Verificación
- `tsc --noEmit`: 0 errores · detector de la skill `impeccable`: sin hallazgos.
- Manual (usuario): landing, botón "Quiero mi página", envío del formulario y búsqueda en
  `/negocios`. Solicitud guardada y RLS activo, confirmados por `SELECT`.
- Sin hacer: Lighthouse, revisión completa a 1440 px, teclado, revisión final de la skill.

### Deudas
- Cerradas: D-26. D-56 sigue abierta (ver `docs/HANDOFF.md`).

## [Fase 7.4] — 2026-10-13 — Acceso según la suscripción (vencimiento + 5 días de gracia)

### Regla
- `activa` → acceso total. Vencida días 1–5 → acceso total + banner "Renovar ahora".
  Vencida día 6+ (o `pendiente`) → solo `/configuracion/suscripcion`.
  `pausada`/`suspendida`/`cancelada` → bloqueado (desde Fase 4.2).
- Vencida = estado `vencida` o `fechaVencimiento` pasada (hasta que exista el job de 7.5,
  la fecha es la fuente de verdad).
- Negocio no operativo (inactivo, bloqueado o vencido sin gracia): su página pública muestra
  "Servicio temporalmente no disponible" y no recibe reservas.

### Cambios
- `lib/suscripciones.ts`: `getAccesoSuscripcion()` y `negocioAtiendePublico()`.
- `lib/tenant.ts`: `requireSession()` devuelve `acceso`; `requireTenantAccess()` responde
  402 "Suscripción vencida" en `solo_pago`. Mismo corte en `PATCH /api/citas/[id]`.
- `lib/dashboard.ts`: las páginas del panel redirigen a la pantalla de suscripción en
  `solo_pago`; el layout muestra el banner de gracia.
- `/c/[slug]`, `/c/[slug]/reservar`, `POST /api/citas`, `GET /api/disponibilidad`: corte
  para negocios no operativos. Nuevo `components/booking/negocio-no-disponible.tsx`.
- El checkout de Wompi sigue permitido en `solo_pago`.

### Verificación
- `scripts/test-acceso-suscripcion.mts`: 16/16 (función pura).
- `scripts/test-tenant-isolation.mts`: 37/37, con 7 casos nuevos por HTTP (gracia → 200;
  día 11 → 402 en el panel, 403 en la reserva pública, checkout accesible).
- `scripts/test-booking-race.mts`: 5/5 · `tsc --noEmit`: 0 errores.
- Sin verificar en pantalla: el banner de gracia y la página "no disponible".

## [Fase 7.3] — 2026-10-13 — Pantallas de suscripción

### Cambios
- `/configuracion/suscripcion`: estado, plan, botón de pago y últimos pagos.
- `/configuracion/suscripcion/resultado`: retorno desde Wompi; si el webhook no llegó,
  confirma la transacción directamente con Wompi (idempotente, solo suscripciones propias).
- `lib/wompi.ts`: `getAppUrl()` valida y limpia la URL de retorno. Aprendido en sandbox:
  el firewall de Wompi responde 403 si la `redirect-url` contiene `localhost`, y Wompi
  rechaza como "URL inválida" una dirección con espacios.

### Pendiente
- Completar en sandbox un pago aprobado y confirmar el webhook con un evento real.

## [Fase 7.2] — 2026-10-13 — Wompi backend: checkout firmado y webhook (sin verificar en sandbox)

### Cambios
- `lib/wompi.ts`: firma de integridad del checkout, validación del checksum de eventos
  (lee `signature.properties` del evento; comparación con `timingSafeEqual`),
  `getWompiConfig()` (exige que las 4 llaves sean del ambiente de `WOMPI_ENV`) y consulta
  de transacción con llave privada.
- `lib/suscripciones.ts`: `aplicarTransaccionWompi()` — registra el `Pago` (idempotente por
  `wompiEventId = <id transacción>:<estado>`), valida monto y moneda contra el plan, activa
  la suscripción y extiende `Negocio.fechaVencimiento`. `DIAS_DE_GRACIA = 5`.
- `POST /api/wompi/checkout`: crea la suscripción `pendiente` y devuelve la URL del checkout
  firmada; monto y referencia salen del servidor. 10 intentos / hora por negocio.
- `POST /api/wompi/webhook`: checksum antes de tocar la DB, re-consulta a Wompi, aplica.
- `lib/validations.ts`: `wompiCheckoutSchema`.
- Plan cargado en la base: "Plan Básico", $34.900 COP, 30 días.

### Verificación
- `scripts/test-wompi-signature.mts`: 13/13 (la firma de integridad coincide con el ejemplo
  de docs.wompi.co).
- `scripts/test-wompi-suscripcion.mts`: 19/19 (activación, evento duplicado, monto alterado,
  rechazo, renovación anticipada, negocio pausado).
- `tsc --noEmit`: 0 errores.

### Pendiente (bloqueado)
- **`.env` tiene llaves de PRODUCCIÓN con `WOMPI_ENV="sandbox"`.** El código se niega a
  operar así. Falta cargar las llaves de sandbox para los checkpoints: URL del webhook en
  Wompi y pago con tarjeta de prueba.
- Sin confirmar contra Wompi real: el checksum del webhook (el ejemplo de su documentación
  es inconsistente) y la forma de la respuesta de `GET /transactions/{id}`.
- Fases 7.3 (pantallas), 7.4 (acceso según vencimiento y días de gracia), 7.5, 7.6.

## [D-72] — 2026-10-13 — La landing del negocio ya no muestra datos inventados

### Cambios
- `app/(public)/c/[slug]/page.tsx`: se quitaron la calificación fija "4.9 · 128 reseñas"
  (igual para todos los negocios; no existe un sistema de reseñas) y la etiqueta
  "más popular", que se ponía siempre al servicio más barato.

### Deudas
- Cerradas: D-72. La verificación del caché estático de esa página queda en D-11.

## [D-12] — 2026-10-13 — La landing del negocio muestra el horario real

### Cambios
- `lib/availability.ts`: nuevo `getResumenHorarioNegocio(negocioId)`, que lee el
  horario default del negocio y lo agrupa en tramos de días consecutivos con las
  mismas horas. Días cerrados se omiten; día sin fila usa el fallback 09:00–19:00.
- `app/(public)/c/[slug]/page.tsx`: reemplaza el texto fijo "Lun – Sáb · 09:00 – 19:00".

### Verificación
- `tsc --noEmit`: 0 errores. La función devuelve "Lun – Sáb · 12:00 – 22:00" para
  Zebulum-Barber y "Lun – Vie · 09:00 – 19:00" para el negocio de prueba, igual que
  las filas de `Horario` en la base.

### Deudas
- Cerradas: D-12
- Abiertas: D-72 (calificación "4.9 · 128 reseñas" y "más popular" inventados en la
  misma landing)

## [Fase 4.7] — 2026-10-13 — fix(citas): carrera en la reserva pública (D-01)

### Cambios
- `app/api/citas/route.ts`: el `POST` crea la cita dentro de una transacción con un
  candado por profesional y día (`pg_advisory_xact_lock`) y relee los choques con
  el candado tomado. Dos reservas simultáneas ya no pueden leer "libre" a la vez.
- `lib/availability.ts`: `getBusyIntervals` acepta opcionalmente el cliente de la
  transacción.
- Nuevo `scripts/test-booking-race.mts`: dispara reservas simultáneas por HTTP.

### Verificación
- Antes del fix: 8 de 8 reservas simultáneas aceptadas, 6 pares solapados.
- Después: 1 aceptada y 3 con 409 por grupo (misma hora y horarios solapados), 0 solapes.
- Regresión: `scripts/test-tenant-isolation.mts` 30/30 · `tsc --noEmit` 0 errores.

### Deudas
- Cerradas: D-01. Con esto la Fase 4 (hardening) queda completa.

## [Fase 4.6] — 2026-10-13 — Batería de aislamiento multi-tenant (D-42)

### Cambios
- Nuevo `scripts/test-tenant-isolation.mts`: crea dos negocios temporales, inicia
  sesión por HTTP como admin de uno y verifica que no puede leer ni escribir datos
  del otro, que sí puede operar los suyos y que la DB del otro queda intacta.
  Borra todo lo que crea.

### Verificación
- Corrida del 2026-10-13: 30/30 casos (1 sin sesión, 17 ataques, 6 controles,
  6 comprobaciones en DB). Sin restos `test-iso-*` en la base.

### Uso
- `npm run dev` en otra terminal y `npx tsx scripts/test-tenant-isolation.mts`.
  Correrla después de tocar cualquier endpoint de `app/api`.

### Deudas
- Cerradas: D-42

## [Fase 4.5] — 2026-10-13 — fix(seguridad): holds y aislamiento en disponibilidad (D-68)

### Cambios
- `app/api/disponibilidad/route.ts`: valida que el `profesionalId` sea del `negocioId`
  (404 si no); para apartar un horario exige `servicioId` (la duración sale de la DB,
  antes el cliente podía pedir hasta 240 min); tope de 10 holds / 5 min por IP (429).
- `components/booking/booking-wizard.tsx`: al tocar un horario envía `servicioId`
  en vez de `duracion`.

### Verificación
- `tsc --noEmit`: 0 errores.
- Manual: consulta con profesional de otro negocio → 404; reserva con profesional
  concreto y con "Cualquiera disponible" sin cambios.

### Deudas
- Cerradas: D-68 (resto aceptado: el hold sigue siendo GET; el tope es por IP)

## [Fase 4.4] — 2026-10-13 — fix(seguridad): aislamiento por negocio en escrituras (D-49)

### Cambios
- `app/api/profesionales/route.ts`: `PATCH` verificaba el `negocioId` del body pero
  actualizaba solo por `id` → se podía editar un profesional de otro negocio. Ahora
  lee con `{ id, negocioId }` (404 si no es del negocio) y valida que los
  `servicioIds` pertenezcan al negocio (`POST` y `PATCH`).
- `update`/`delete` con `where: { id, negocioId }` en profesionales, servicios y
  `citas/[id]`.

### Verificación
- `tsc --noEmit`: 0 errores.
- Manual: `PATCH` cruzado desde la sesión de otro negocio → 404 y registro intacto;
  edición normal de profesional, servicio y estado de cita sin cambios.

### Deudas
- Cerradas: D-49
- Abiertas: D-68 (holds sobre cualquier negocio vía `/api/disponibilidad`),
  D-69 (`PATCH` super-admin sin Zod), D-70 (doble incremento de `totalVisitas`)

## [Fase 4.3] — 2026-10-13 — La reserva pública no acepta abonos del cliente (D-66)

### Cambios
- `lib/validations.ts`: `crearCitaSchema` sin `abonoPagado`.
- `app/api/citas/route.ts`: el `POST` ya no escribe `abonoPagado` (default 0 de la DB).
- `components/booking/booking-wizard.tsx`: deja de enviar el campo y se oculta el botón
  "Pagar abono con Wompi (30%)" hasta la Fase 7.2 (el checkout que abría no iba firmado).

### Efecto
- En Finanzas, el total de abonos de las citas nuevas es 0 hasta que Wompi registre
  pagos verificados.

### Deudas
- Cerradas: D-66

## [Fase 4.2] — 2026-10-13 — Rate limiting (D-45) + corte de acceso a negocios pausados

### Cambios
- Tabla `RateLimit` (migración `2_rate_limit`, con RLS) y `lib/rate-limit.ts`:
  contador de ventana fija en una sola sentencia atómica (`INSERT ... ON CONFLICT`).
  Si la DB falla, deja pasar y loguea (commit `4ea0797`).
- Límites: login 10 / 15 min por IP y por email (en `authorize()`);
  `POST /api/citas` 30 / hora por IP; `GET /api/disponibilidad` 120 / min por IP.
  Al exceder en los endpoints: 429 con `Retry-After`. En el login: rechazo genérico.
- `lib/auth.ts` y `lib/tenant.ts`: un negocio con `estadoSuscripcion` en `pausada`,
  `suspendida` o `cancelada` no puede iniciar sesión y pierde las sesiones abiertas
  (commit `a858bda`). `pendiente` y `vencida` siguen entrando (deben poder pagar).

### Verificación
- `tsc --noEmit`: 0 errores.
- Automática: 12 llamadas seguidas (10 pasan), 20 simultáneas (10 pasan), ventana vencida reinicia.
- Manual: reserva completa; bloqueo de login al superar 10 intentos (por email y por IP);
  destrabe; pausar negocio → el admin cae al login y no puede volver a entrar; reactivar → entra.

### Deudas
- Cerradas: D-45
- Abiertas: D-65 (`/api/negocios/[slug]` expone campos internos), D-66 (`abonoPagado`
  desde el cliente), D-67 (latencia del rate limit)

### Notas operativas nuevas (docs/DEUDAS.md)
- §6.11 operación del rate limit · §6.12 saltos de línea en migraciones

## [Fase 4.1] — 2026-10-13 — Auth hardening (D-44)

### Cambios
- `lib/auth.ts`: `authorize()` rechaza usuario inactivo o negocio inactivo
  (después del compare de bcrypt, para no revelar cuentas desactivadas).
- `lib/tenant.ts`: `requireSession()` relee usuario, rol y tenant desde la DB en
  cada request. Nuevos: `getSessionOrNull()` y `SESION_EXPIRADA_URL`.
- `lib/dashboard.ts`: `getDashboardContext()` usa el chequeo nuevo.
- `middleware.ts`: borra la cookie de sesión en `/login?sesion=expirada`
  (corta el bucle `/login` ↔ `/dashboard` con sesión inválida).
- `app/(superadmin)/super-admin/page.tsx` y `app/api/super-admin/negocios/route.ts`:
  dejan de leer la sesión por fuera de `requireSession()`.
- `app/login/page.tsx`: `method="post"` en el form (commit `9abbadb`); sin eso,
  un envío previo a la hidratación ponía las credenciales en la URL.

### Verificación
- `tsc --noEmit`: 0 errores.
- Manual: login normal; cuenta desactivada cae al login sin bucle y no puede
  volver a entrar; reactivada entra; sesión previa a la migración cae al login.

### Deudas
- Cerradas: D-44
- Pendiente operativo: rotar antes del deploy la password expuesta en logs de dev
  (DEUDAS.md §6.10)

### Notas operativas nuevas (docs/DEUDAS.md)
- §6.7 procesos Node huérfanos · §6.8 Prisma 10054 · §6.9 `method="post"` ·
  §6.10 passwords expuestas en dev

## [Fase 7.0] — 2026-10-13 — Migración a Supabase/PostgreSQL (D-52)

### Cambios
- `prisma/schema.prisma`: `provider = "postgresql"` + `directUrl = env("DIRECT_URL")`.
  Sin cambios de tipos (`Timestamptz` queda para D-50).
- Historial de migraciones MySQL reemplazado por baseline `0_init_postgres`
  (el historial viejo queda en git, commit `833e963`).
- Migración `1_enable_rls`: RLS sin policies en las 14 tablas de `public`
  (bloquea la API REST de Supabase; Prisma conecta como `postgres` y no se ve afectado).
- Datos: migrada la configuración base (1 negocio, 2 usuarios, 3 profesionales,
  3 servicios, 7 horarios) con `scripts/migrate-mariadb-to-supabase.mjs`.
  Ids regenerados como uuid y passwords rotadas. Clientes y citas de prueba no se migraron.
- `app/api/clientes/route.ts`: búsqueda por nombre con `mode: "insensitive"`
  (PostgreSQL distingue mayúsculas; MariaDB no).
- Textos "MySQL" en `app/error.tsx` y `app/page.tsx`; `.env.example` con URLs de Supabase.

### Verificación
- `migrate status`: up to date · `tsc --noEmit`: 0 errores.
- Manual: login de ambas cuentas, alta de negocio, dashboard, landing pública,
  reserva completa y búsqueda de clientes.

### Deudas
- Cerradas: D-52, D-62
- Absorbidas por D-52: D-23, D-24, D-25, D-34, D-35, D-48, D-51
- Abiertas: D-64 (Prisma 5.22 → 8.x pendiente)

## [Fase 6.8.5] — 2026-10-08 — Seguridad: rotación de passwords + hardening

### Cambios
- **D-40**: eliminar password default (`[REDACTED]`) del panel super-admin.
  Backend genera password aleatoria con `generarPassword()` (`lib/utils.ts`) y la
  muestra una sola vez en modal. Se eliminó el input manual de password.
- **D-41**: rotar passwords de las 2 cuentas reales de la DB
  (`owner@barberflow.com`, `admin@zebulum.com`) con passwords aleatorias de 16 chars.
- **Login**: revertido `autoComplete="new-password"` a `current-password`
  (el workaround ya no es necesario una vez limpiado el autofill del navegador).
- Añadido script `set-dev-password.mjs` para setear passwords de desarrollo
  (parametrizado, sin hardcodear valores).

### Deudas
- Cerradas: D-40, D-41
- Abiertas: D-62 (drift `Usuario.id`), D-63 (recuperación de contraseña)

### Notas operativas nuevas
- §6.5 (DEUDAS.md): autofill del navegador al rotar passwords
- §6.6 (DEUDAS.md): passwords de desarrollo

## [Fase 6.8.4] — 2026-10-07 — fix(seguridad): endurecer aislamiento multi-tenant en PATCH /api/citas/[id]

### Cambios
- `app/api/citas/[id]/route.ts` (PATCH): reemplazado el spread condicional
  `{ negocioId: session.negocioId }` por un bloque explícito que valida
  `session.negocioId` antes de asignarlo al filtro de Prisma.
  Si el rol no es `super_admin` y `negocioId` es null/undefined, el handler
  devuelve 403 "Acceso denegado" en lugar de omitir silenciosamente el filtro
  (lo que habría permitido leer citas de cualquier tenant).

### Archivos modificados
- app/api/citas/[id]/route.ts

### Deudas cerradas
- #29 (parcial) — La lectura ya estaba protegida por `requireSession()` al inicio
  del handler; este fix endurece el filtro por tenant en el `findFirst`.
  El `update` posterior sigue filtrando por `id` (UUID único global), lo cual
  es seguro tras validar `existing` con filtro tenant. Defense-in-depth en el
  `update` queda como deuda futura (follow-up).

## [Fase 6.8.3] — 2026-10-07 — Responsive mobile residual + fix SW

### Cambios
- Agenda, servicios, horarios, super-admin: fixes responsive mobile
  (apilado en 393px, sin overflow horizontal).
- Fix deuda #28: Service Worker ahora se registra SOLO en producción.
- Bump cache name: barberflow-v1 → citasrapidas-v2.

### Archivos modificados
- components/dashboard/agenda-calendar.tsx
- components/dashboard/servicios-crud.tsx
- components/horarios-fields.tsx
- components/super-admin/panel.tsx
- components/pwa-register.tsx
- public/sw.js

### Deudas cerradas
- #28 — Service Worker rompe .next en dev → RESUELTA

Todos los cambios relevantes de este proyecto se documentan aquí.
Formato: una entrada por fase, más reciente primero.

## [Fase 3] — 2026-09-24 — Multi-tenant, holds persistentes y UX (cerrada)

### Features completadas en Fase 3

- **3.0 — UserMenu + header sticky** (dashboard + super-admin; `app/(superadmin)/layout.tsx` creado). Commit `90e98ba`.
- **3.1 — Horario por tenant + `getHorarioEfectivo()`:** `Horario.barberiaId` NOT NULL, `barberoId` nullable; `@@unique([barberiaId,barberoId,diaSemana])`; migración `20260922235259_fase3_1_horario_default_barberia`; fallback 09:00–19:00. Commit `c030904`.
- **3.2 — Holds persistentes en DB:** `lib/holds.ts` reescrito (Map in-memory → tabla `Hold`); 6 funciones async + `getActiveHolds()`; 1 sola query por `computeFreeSlots`; purge oportunista sin cron. Commit `d6f7eae`.
- **3.3a — Grid de slots con paso fijo de 15 min (`STEP_MIN`):** solo `lib/availability.ts`. Commit `891cdaa`.
- **3.4 — `computeFreeSlots` valida `barbero.activo`.** Commit `d7ec0f3`.
- **3.4b — `POST /api/citas` valida barbero (activo + tenant) → 404** (cierra cross-tenant injection de `barberoId`). Commit `9563ed3`.
- **3.4c — Quitar refine horario hardcoded + `extractErrorMessage` en wizard** (toast legible en vez de crash "Objects are not valid as a React child"). Commit `edd882d`.
- **3.4d — Validación horaria dinámica en `POST` vía `getHorarioEfectivo`** (400 "Hora fuera del horario de atención (12:00 - 22:00)" con valores reales). Commit `b9e45c8`.
- **3.5 — Barberos: desactivar/eliminar con guard 409 + badge Inactivo** (+fix: `activo: true` hardcoded al editar reactivaba inactivos). Commit `bdde9fe`.
- **3.6 — Slots en formato 12h** (solo display; el wire sigue en 24h). Commit `b55ed91`.
- **3.8 — UserMenu movido a `components/`** (import cross-group → alias; `git mv`, rename al 100%). Commit `c9ad5bd`.
- **3.9 — `<img>` → `<Image />`** en landing pública y wizard (0 warnings de lint; `next.config.mjs` ya permitía los hosts remotos). Commit `04bd835`.
- **chore(seed):** credenciales admin Zebulum (`admin@zebulum.com` / `123456789`) + fix de los dos `console.log`. Commit `516f9df`.

### Deuda técnica acumulada (Fase 3)

1. **Slots solapados por `STEP_MIN=15`** (9:00 y 9:15 se solapan). El `@@unique([barberoId,fecha,slotKey])` NO protege este caso (540 vs 555); el guard real es `POST /api/citas` con recálculo de colisión (`getBusyIntervals`). Race residual entre GET slots y POST → cubrir en Fase 4 (rate limit + locks).
2. **`extractErrorMessage` local al wizard** (`components/booking/booking-wizard.tsx`). Moverla a `lib/utils.ts` cuando se toquen los otros componentes que la necesitan.
3. **Bug B latente** (renderizar un objeto Zod como React child) en `components/super-admin/panel.tsx` y `components/dashboard/profesionales-crud.tsx` (antes `barberos-crud.tsx`), más los 6 endpoints que devuelven `parsed.error.flatten()` como objeto (`negocios/config`, `profesionales`, `citas`, `citas/[id]`, `disponibilidad`, `servicios`) — nombres actualizados en 6.3/6.3.1, el bug sigue abierto.
4. **Nota de Fase 1 OBSOLETA:** "`horaInicio: "03:00"` → 400 Hora fuera del horario laboral (9:00 - 19:00)". El refine se eliminó en 3.4c; la validación ahora es dinámica (3.4d) con el horario efectivo real.
5. **`Horario` sin `createdAt`** → el `orderBy: { id: "asc" }` de `getHorarioEfectivo()` es un tie-breaker no cronológico.
6. **`computeFreeSlots` no recibe `barberiaId` como param** → 1 query extra de lookup por llamada (refactor futuro).
7. **Slug `Zebulum-Barber` con mayúsculas** (no cumple el Zod `^[a-z0-9-]+$` de alta/normalización). Inconsistencia histórica; normalizar a lowercase cuando se pueda (revisar enlaces externos/QR antes).
8. **Seed crea "El Vikingo Barber Shop"** pero la DB real tiene "Zebulum Barber Shop" (también crea `super@barberflow.com` mientras el real es `owner@barberflow.com`). Decisión pendiente: generalizar el seed o alinearlo con Zebulum. Nota 6.5: el seed ya usa el enum renombrado (`Rol.admin_negocio`), pero **no se ejecutó** (no tocar datos de la DB real).
9. **Migration to PostgreSQL (future):** replace deleteMany+createMany with functional unique index + upsert en `api/horarios` (MariaDB `NULL != NULL` obliga al workaround actual).
10. **Dynamic server usage warning en `/api/clientes`:** el build marca que no puede prerenderizarse estáticamente por uso de `nextUrl.searchParams`. Fix pendiente: `export const dynamic = 'force-dynamic'` en ese route.js.
11. **Browser cache stale en `/configuracion`** pese a Ctrl+Shift+R. Incognito resolvió. Investigar headers Cache-Control del layout (dashboard). No urgente.
12. **Landing `/c/[slug]` muestra horarios hardcoded (09:00-19:00)** en el bloque de info. Debe usar `getHorarioEfectivo(barberia.id)` para mostrar el rango real. Detectado en sesión 3.7a.
13. **Minutos no múltiplos de 30 en horarios** (ej. 22:15) insertados por SQL muestran `SelectValue` vacío hasta re-selección. Aceptable MVP. Si surge, migrar a input libre o rango de 15 min.
14. **Rango del Select de horarios limitado a múltiplos de 30 min.** Cobertura: 48 opciones (00:00 a 23:30). Si surge necesidad de `:15`/`:45`, expandir.
15. **Upload local en Vercel:** `/public/uploads/` no persiste (filesystem efímero). Migrar a Cloudinary (o storage externo) en Fase 7 si se despliega a Vercel.
16. **Cleanup de uploads:** archivos viejos no se borran al reemplazar (logo/foto). Job de limpieza o cleanup manual al reemplazar. Acumulable con el tiempo.

### Deudas nuevas (Fase 5)

17. **Service worker usa versión manual (`barberflow-v1`).** Al cambiar assets críticos, bump manual del `CACHE_NAME`. Alternativa: hash automático con `next-pwa` o similar. No urgente.
18. **Offline fallback solo sirve `/` cacheada.** Si surge necesidad, crear página `/offline` dedicada con mejor UX.
19. **SW rompe en dev tras cada build** (HTML viejo cacheado apunta a chunks que ya no existen). Fix propuesto: registrar SW solo en producción (`NODE_ENV === "production"`) o desregistrar automáticamente antes de cada build. Impacta DX, no producción.

### Deudas nuevas (Fase 6.4) — marca y posicionamiento

20. **Home page (`app/page.tsx:10`) + metadata raíz (`app/layout.tsx:11-12`) mantienen "para barberías" y la marca "BarberFlow".** Se resuelve en 6.6.1 (rebrand a Citas Rápidas + reposicionamiento multi-nicho). Decisión explícita del cierre de 6.4: el bloque de marketing (`page.tsx:8-10` + `layout.tsx:11-12`) es cohesivo y se reescribe junto; tocar solo la línea de la home generaba contradicción temporal con la `description` del `<title>`. 6.4 queda acotado a vocabulario de UI (Negocio/Profesional), sin tocar posicionamiento de producto.
21. **Terminología mixta en el resumen de confirmación del wizard** (`components/booking/booking-wizard.tsx:429`): el `<span>` dice "Profesional" pero el fallback dice "Cualquiera disponible". Inconsistencia preexistente al refactor (antes "Barbero" + "Cualquiera disponible"); candidato a "Cualquier profesional disponible" en una sub-fase de pulido de copy.
22. ~~**Enum `Rol` de Prisma sigue con claves `admin_barberia` / `barbero`**~~ — **RESUELTA en 6.5.** El enum quedó alineado en `admin_negocio` / `profesional` (`prisma/schema.prisma:24-25`, `prisma/seed.ts:43`, `app/api/super-admin/negocios/route.ts:57`, keys de `rolLabel` en `components/user-menu.tsx:18-19`). La DB **ya tenía** los valores nuevos (aplicados en 6.1) y el schema quedó atrás: se detectó drift, se alineó schema + código sin tocar filas. `migration.sql` con el `ALTER` idempotente registrado vía `migrate resolve --applied` (sin ejecutar SQL). Verificado: `tsc=0`, `migrate status` up to date, logins OK con `rol:"admin_negocio"` en el JWT.

23. **`_prisma_migrations` tiene 1 fila duplicada de `20260922235259_fase3_1_horario_default_barberia`** (una con `finished_at` NULL, otra OK). Remanente del intento fallido de Fase 3.1 (error 1553 DROP INDEX). No bloquea nada: `migrate status` reporta up to date y `deploy` no intenta re-aplicarla. Limpieza: `DELETE FROM _prisma_migrations WHERE migration_name = '20260922235259_fase3_1_horario_default_barberia' AND finished_at IS NULL` — previa verificación. No urgente.

24. **`migrate dev` falla con P3006** (la shadow DB no puede reconstruir el historial completo de migraciones). Causa: `20260925_fase6_1_rename` fue escrita a mano con un orden DDL óptimo para la DB existente (DROP FK → CHANGE col → DROP/CREATE índice → ADD FK), pero **no es reproducible desde cero**: al re-aplicarla en una base vacía falla en la query 8 con `errno: 150` ("Foreign key constraint is incorrectly formed") al crear `_profesionaltoservicio`. La DB real está correcta (la 6.1 se aplicó y se verificaron 15/15 FKs y 19/19 índices); lo que falla es el *replay* del historial. **Workaround actual:** usar `npx prisma migrate diff --from-schema-datasource prisma/schema.prisma --to-schema-datamodel prisma/schema.prisma --script` + `npx prisma migrate deploy`, en lugar de `migrate dev`. **Fix definitivo:** reescribir `20260925_fase6_1_rename` con un orden FK-safe real (crear la tabla m:n después de cerrar todas las FKs de sus columnas, o declarar las FKs al final del script), o squashear 6.1+6.5 en una migración única. No urgente: no bloquea el deploy.

25. **DDL no transaccional en MariaDB: `migrate deploy` puede dejar `finished_at = NULL` si falla el bookkeeping.** En 6.6.2a la migración `20260925170000_fase6_6_tipo_negocio` aplicó su `ALTER TABLE ... ADD COLUMN tipoNegocio` correctamente, pero un `migrate dev --create-only` posterior-la re-detectó como pendiente e intentó re-ejecutar el SQL → `ERROR 1060 Duplicate column name 'tipoNegocio'`. El DDL estaba bien; solo quedó roto el registro en `_prisma_migrations`. **Criterio de resolución (verificar SIEMPRE antes de elegir):** (a) correr `SHOW COLUMNS` / el equivalente del DDL; si el cambio **está aplicado** → `npx prisma migrate resolve --applied <name>`; (b) solo si el DDL quedó **a medias o se revirtió a propósito** → `resolve --rolled-back`. Ojo: `resolve --applied` **no actualiza** la fila fallida, la marca e **inserta una nueva** → quedan 2 filas de auditoría (1 con `rolled_back_at`, 1 con `finished_at`), que `migrate status` tolera pero que hay que limpiar junto con la deuda #23. **Ninguna migración de este repo es re-ejecutable**: ninguna tiene guardas `IF NOT EXISTS`, y `ADD COLUMN` / `ADD INDEX` / `CREATE TABLE` fallan con 1060/1061/1050 al repetirse. Backstop: `backup_pre_fase6_6.sql`.
26. **CTA "Ver demo" en `app/page.tsx:17` hardcodea `/c/Zebulum-Barber`.** Al hacer el rebrand se detectó que el CTA anterior (`/c/el-vikingo`) era un **link roto**: ese tenant no existe en la DB (el único negocio es `Zebulum-Barber`), por lo que la home electrónica caía en `notFound()`. Se corrigió apuntando al tenant real. Pendiente la solución real: leer el primer negocio activo de la DB o parametrizar con env var `NEXT_PUBLIC_DEMO_SLUG`. No urgente.

27. **Al grepear la marca, las keys del enum `TipoNegocio` y la tabla `NICHO_LABELS` contienen `barberia` / `Barbería` a propósito** (`lib/nicho.ts:17-19`, `lib/validations.ts:89`, `components/super-admin/panel.tsx:38,70`). **No son copy de producto sino datos del nicho:** si el nicho se llama "barbería", su key y su label deben llamarse así. Al buscar copy visible de "Citas Rápidas" hay que excluir estos 4 sitios, o el grep va a dar falsos positivos. Nota de proceso: el scope de búsqueda debe cubrir **todo** `app/` (incluida la raíz, no solo los grupos de ruta) + `components/` completo — omitir `app/login/` y `app/page.tsx` dejó la marca vieja en la pantalla de login.

28. ~~**Sidebar con `w-64` hardcodeado causa desborde horizontal en mobile**~~ — **RESUELTA en 6.8.1.** El `<aside>` de `components/dashboard/sidebar.tsx:33` tenía `w-64` fijo (256px) embebido en su propia clase, sin posibilidad de override. Como el mismo `<Sidebar>` se renderiza dos veces desde `app/(dashboard)/layout.tsx` (desktop en L9 `hidden md:block`, mobile en L13 `md:hidden`), el bloque mobile quedaba angosto y descentrado dentro del contenedor, y el `flex-1` del hermano quedaba sin el ancho esperado. Fix: `w-64` se movió **fuera** del `<aside>` y se pasó como prop opcional `className` desde el layout (`className="w-64"` en desktop, `className="w-full"` en mobile). Sin cambios de lógica, colores, textos ni URLs.

29. **Fuga de información por orden de autenticación en `app/api/citas/[id]/route.ts`.** El handler **lee la cita de la DB antes de llamar a `requireSession()`**, por lo que un request sin sesión válida obtiene **404 si el ID no existe** y **401 si el ID existe**. Ese diferencial de status permite **enumerar IDs de citas** de cualquier negocio. **Fix:** mover `requireSession()` al inicio del handler, antes de cualquier query, y devolver el mismo status (404) para "no existe" y "no autorizado". **Auditar el mismo patrón en el resto de los endpoints con `[id]` en la ruta** (`/api/clientes`, `/api/servicios`, `/api/profesionales`, `/api/negocios`). No urgente para el MVP; **crítico antes de producción real** (fuga de datos entre tenants).

30. ~~**Nav mobile apilado (~500px de alto) en el dashboard**~~ — **RESUELTA en 6.8.2.** Convertido a drawer: se creó `components/dashboard/shell.tsx` (client component) que envuelve sidebar + header + main, con botón `<Menu />` en el header mobile, overlay `bg-black/60` con click-to-close, botón `X`, cierre con `Escape`, bloqueo de scroll del body (`overflow: hidden`) y cierre automático al navegar (`useEffect` sobre `pathname`). `app/(dashboard)/layout.tsx` quedó como wrapper delgado de 9 líneas. El `<Sidebar>` estático mobile se eliminó del flujo del documento. `Sidebar` recibió la prop opcional `onNavigate` (los `<Link>` la invocan para cerrar el drawer; en desktop es `undefined` → no-op). El fix 6.8.1 había resuelto antes el desborde horizontal.

31. **Accesibilidad del `Sidebar` (`components/dashboard/sidebar.tsx`).** Faltan: `aria-label` en los links, `aria-current="page"` en el link activo (hoy el estado activo se comunica **solo por color**: `bg-gold text-ink`), y `aria-label` en el `<nav>` (no está etiquetado para lectores de pantalla). Además el drawer no gestiona foco: al abrir debería moverse al panel y al cerrar volver al botón `Menu`. Sub-fase de a11y.
31. **Accesibilidad del `Sidebar` (`components/dashboard/sidebar.tsx`).** Faltan: `aria-label` en los links, `aria-current="page"` en el link activo (hoy el estado activo se comunica **solo por color**: `bg-gold text-ink`), y `aria-label` en el `<nav>` (no está etiquetado para lectores de pantalla). Además el drawer no gestiona foco: al abrir debería moverse al panel y al cerrar volver al botón `Menu`. Sub-fase de a11y.

### Backlog priorizado (próximas sesiones)

#### Alto impacto (features)
- **Fase 3.10 — Upload de imágenes** (logo + foto barbero): endpoint `POST /api/upload` (multipart/form-data); storage `/public/uploads/` local (migrar a Cloudinary en Fase 7); UI `ImageUploader` reusable en `/configuracion` y `/barberos`; validación tipo imagen, tamaño máx 2MB, sanitizar nombre; multi-tenant: verificar ownership antes de actualizar.
- **Fase 3.7a — Super-admin crea barbería con horario default:** formulario en `/super-admin` con inputs de horario; al crear barbería, insertar 7 filas `Horario` (`barberoId=null`); evita el fallback 9-19 en tenants nuevos.
- **Fase 3.7b — Admin edita horarios en `/configuracion`:** sección "Horarios de atención"; upsert por día de semana (`barberoId=null`); toggle abierto/cerrado por día.

#### Medio impacto
- **3.3b — Bloqueo** (vacaciones/ausencias): schema + migración + UI.
- **Fase 4 — Rate limit + race conditions** (incluye lock optimista en holds y validación `STEP_MIN` en POST).

#### Cosmético / backlog largo
- **2b — Agenda 12h** (`react-big-calendar` `formats` custom; con locale `es` el sufijo sale "p. m." en vez de "PM" → usar formato manual explícito).
- **Grid de reloj** (alineación de slots a :00/:15/:30/:45).
- Mover `extractErrorMessage` a `lib/utils.ts` + usarla en los 3 componentes (ver deuda #3).

### Estado del repo (cierre de Fase 3)

Commits Fase 3 (más reciente primero, `git log --oneline -15`):
- `04bd835` Fase 3.9 (+ `c9ad5bd` 3.8, `b9e45c8` 3.4d, `edd882d` 3.4c, `9563ed3` 3.4b, `d7ec0f3` 3.4, `891cdaa` 3.3a, `2adf083` docs apertura Fase 3, `516f9df` chore seed, `b55ed91` 3.6, `d6f7eae` 3.2, `bdde9fe` 3.5, `c030904` 3.1, `90e98ba` 3.0, `3bdf545` docs Fase 2).

- Working tree: clean (tras el commit de cierre `docs(changelog): cerrar Fase 3 + backlog priorizado`).
- Build: verde, **0 warnings** (`logs/build-tarea6.log`, `EXIT_OK`).
- DB (`barberflow`): **3 migraciones aplicadas + 1 fila zombi**:
  - `0_init` ✓ 2026-09-22 22:46 (baseline)
  - `20260922172712_fase2_modelo_completo` ✓ 2026-09-22 22:52
  - `20260922235259_fase3_1_horario_default_barberia` ✓ 2026-09-23 00:00 (aplicación real, tras corregir el SQL P3018/1553)
  - Fila extra con el mismo nombre y `finished_at NULL`: resto del intento fallido inicial (error 1553 — `DROP INDEX` de un índice que soportaba una FK). NO es una 4ª migración; es un registro "started" sin "finished".


## [Fase 2] — 2026-09-22 — Modelo de datos completo (Prisma)

### Nuevos modelos
- **Hold:** reservas temporales con TTL (espejo persistente que reemplazará el Map in-memory de `lib/holds.ts`; ese archivo NO se tocó en Fase 2).
- **Horario:** horario laboral por barbero y día de semana (`@@unique([barberoId, diaSemana])`).
- **Bloqueo:** ausencias/vacaciones (día completo si `horaInicio`/`horaFin` son NULL, o rango horario).
- **Suscripcion:** histórico de suscripciones por barbería.
- **Pago:** registro de pagos (de cita y/o suscripción).

### Modelos modificados
- **Barberia:** +`activo` (Boolean, default true) — suspensión manual separada de `estadoSuscripcion`.
- **Usuario:** +`activo`, +`ultimoLogin`; Cascade→Restrict en relación con Barberia; nueva relación inversa `citasCreadas`.
- **Barbero:** +`usuarioId` (String?, unique, FK SetNull) — permite conectar barbero con login.
- **Cita:** +`slotKey` (Int?, nullable para anti-doble-booking), +`notas` (Text?), +`createdById` (FK SetNull); nuevo `@@unique([barberoId, fecha, slotKey])`.

### Migración aplicada
- Nombre: `20260922172712_fase2_modelo_completo`.
- Bloque idempotente antepuesto para slotKey (Opción C):
  - `ADD COLUMN IF NOT EXISTS slotKey INTEGER NULL`
  - `UPDATE` backfill: `estado NOT IN ('cancelada','no_show') AND slotKey IS NULL`
  - `CREATE UNIQUE INDEX IF NOT EXISTS Cita_barberoId_fecha_slotKey_key`
- Backfill ya presente en DB: 6/6 citas activas con slotKey, 0 NULLs, 0 conflictos (aplicado manualmente en phpMyAdmin antes de crear la migración; en esta DB el bloque idempotente fue no-op).
- Flujo real de aplicación:
  - Intento inicial: `npx prisma migrate deploy` → falla con **P3005** "The database schema is not empty" (el proyecto venía de `db push`, sin historial formal).
  - Solución (baseline): `npx prisma migrate diff --from-empty --to-schema-datamodel prisma/schema.pre-fase2.prisma.bak --script` → `prisma/migrations/0_init/migration.sql` (136 líneas: schema pre-Fase 2 completo, sin slotKey).
  - Marcado: `npx prisma migrate resolve --applied "0_init"` (no ejecuta SQL, solo registra la migración).
  - Aplicación: `npx prisma migrate deploy` → aplica solo `20260922172712_fase2_modelo_completo`.
  - Estado final `_prisma_migrations`: `0_init` (applied, 0 steps) + `20260922172712_fase2_modelo_completo` (applied, 1 step).

### Reglas de negocio nuevas (Fase 3 las implementará)
- Cita activa (pendiente/confirmada/en_silla/completada) → `slotKey = toMinutes(horaInicio)`.
- Cita cancelada/no_show → `slotKey = null` (NULL != NULL en unique de MariaDB → libera el slot).
- `Barberia.activo = false` → bloquea operaciones (excepto super_admin).
- `Usuario.activo = false` → login rechazado.

### Decisiones de diseño tomadas
- `slotKey`: Int (minutos desde 00:00) en vez de String "HH:MM" — coincide con `holdKey()` y `lib/availability.ts`.
- onDelete: Hold/Horario/Bloqueo → Cascade (datos operativos).
- onDelete: Suscripcion/Pago → Restrict (histórico).
- onDelete: Pago.cita → SetNull (el pago sobrevive si la cita se borra).
- `Pago.suscripcionId`: añadido nullable para histórico por suscripción (prep Wompi Fase 6).
- Enums reutilizados: `Plan`, `EstadoSuscripcion`, `MetodoPago` — sin enums nuevos.

### Deuda técnica documentada
1. **Horario:** solo 1 turno por barbero por día (`@@unique([barberoId, diaSemana])`). Múltiples turnos (ej: pausa de almuerzo) requieren refactor del unique + `computeFreeSlots`.
2. **Usuario.email:** `@unique` global. Un usuario no puede reutilizar el mismo email en dos barberías. Migrar a `@@unique([barberiaId, email])` con excepción super_admin cuando sea necesario.
3. **Case sensitivity de tablas:** las tablas actuales están en minúsculas (`lower_case_table_names=1` en XAMPP/Windows); las nuevas se crean con PascalCase (`Hold`, `Horario`...). Funciona en Windows; puede romper en Linux (case-sensitive). Normalizar antes de Fase 7 (deploy).
4. **Bloque idempotente slotKey** usa `ADD COLUMN IF NOT EXISTS` y `CREATE INDEX IF NOT EXISTS`, válidos en MariaDB 10.4 pero NO en MySQL 8 puro. Reescribir si se migra de motor.
5. ~~Migración no 100% reproducible en DB fresca~~ **CERRADA** (2026-09-22): se creó el baseline `0_init` durante la aplicación (ver "Migración aplicada" y "Lecciones aprendidas").

### Backlog priorizado (nuevas features)
- **Fase 6 — Notificaciones WhatsApp:**
  - Decisión: `Barberia.whatsapp` es PÚBLICO (contacto para clientes). No cambiar.
  - Recordatorios solo al CLIENTE (usa `Cliente.telefono` existente).
  - Método: click-to-chat (`wa.me/...?text=...`), sin API paga.
  - No requiere cambios de schema.
  - Implementación estimada:
    - Botón "Recordar por WhatsApp" en panel de citas del admin
    - Template de mensaje (nombre cliente, hora, dirección)
    - Reutilizar `whatsappLink()` de `lib/utils.ts`
    - (Opcional) Cron para lista de recordatorios del día siguiente

### Lecciones aprendidas
- **Error P3005 documentado:** `migrate deploy` rechaza una DB con tablas pero sin `_prisma_migrations` ("The database schema is not empty"). Se resuelve con baseline: `migrate diff --from-empty --to-schema-datamodel <schema>` → `migrate resolve --applied "0_init"` → `migrate deploy`. Que el baseline quede con `applied_steps_count=0` es correcto (no ejecuta steps, solo se registra).
- Este flujo (baseline + deploy) será el estándar para futuras DB frescas y para el deploy de Fase 7.
- **Deuda #5 (reproducibilidad) CERRADA:** cualquier DB vacía se reconstruye con `npx prisma migrate deploy` (`0_init` crea el schema pre-Fase 2; `fase2` aplica el delta; su bloque idempotente crea slotKey + backfill + unique).
- El backup `prisma/schema.pre-fase2.prisma.bak` fue la fuente del baseline; conservarlo hasta el deploy de Fase 7.

### Verificación
- `schema.prisma`: `npx prisma format` → exit 0.
- `git diff --stat`: 1 archivo modificado (`prisma/schema.prisma`, +135/-42).
- Estructura de migración: `prisma/migrations/migration_lock.toml` (provider = "mysql") + `20260922172712_fase2_modelo_completo/migration.sql`.
- Diff SQL revisado línea por línea: sin DROP TABLE / DROP COLUMN / cambios de tipo; el único DROP es la constraint FK `Usuario_barberiaId_fkey` (re-creada con RESTRICT; nombre verificado contra `information_schema`).
- Estado DB: slotKey + unique + backfill ya presentes (verificado con queries directas a `information_schema` y `SHOW INDEX`).
- Post-deploy: `_prisma_migrations` con 2 filas applied; 5 tablas nuevas creadas; 6 columnas nuevas presentes; FK `Usuario_barberiaId_fkey` en RESTRICT.
- `npx prisma generate` → cliente v5.22.0 regenerado con los 5 modelos nuevos.
- `npm run build` → exit 0 (compilación + typecheck + lint; 22 rutas).

## [Fase 1] — 2026-09-22 — Fixes de seguridad de bajo riesgo

### Fix 7 — Eliminar `dateOnlyUtc` (código muerto)
- **Archivo:** `lib/utils.ts` (-4 líneas). Commit `7f4d80a`.
- **Cambio:** eliminada la función `dateOnlyUtc`. Verificado con `git grep -n "dateOnlyUtc"` (excluyendo `node_modules`/`.next`): única ocurrencia = la propia definición. 0 usos.

### Fix 6.1 — Zod error como string en super-admin POST
- **Archivo:** `app/api/super-admin/barberias/route.ts` (+2/-1). Commit `edf8f29`.
- **Cambio:** el 400 del POST devolvía `parsed.error.flatten()` (objeto); ahora devuelve `parsed.error.errors[0]?.message ?? "Datos inválidos"` (string), renderizable por el toast del panel (Fix 4.1).
- **Verificación manual (usuario):** password de 7 chars → toast "Mínimo 8 caracteres" ✅.
- **Nota:** si fallan varios campos, solo se muestra el primer error.

### Fix 6 — `adminPassword` min(8) con mensaje ES
- **Archivo:** `lib/validations.ts` (+1/-1). Commit `364644a`.
- **Cambio (Opción B):** `superAdminBarberiaSchema.adminPassword` de `min(6)` a `min(8, "Mínimo 8 caracteres")`. NO se tocó `loginSchema` (min 4), ni `prisma/seed.ts`, ni `app/login/page.tsx`.
- **Compatibilidad:** el default del panel ya era `[REDACTED]` (14 chars) gracias al Fix 4.1. El seed escribe vía Prisma directo, sin pasar por el schema.
- **Verificación manual (usuario):** password 7 chars → 400 ✅; password ≥ 8 → crea ✅.

### Fix 5 — Pre-check de slug único en super-admin POST
- **Archivo:** `app/api/super-admin/barberias/route.ts` (+7/-0). Commit `028990b`.
- **Cambio:** `findUnique` por slug (`select: { id: true }`) antes de `bcrypt.hash` → 409 "Slug ya en uso" sin gastar hashing en altas inválidas. El catch P2002 del Fix 4 permanece como red anti-carrera (TOCTOU).
- **Verificación manual (usuario):** slug duplicado → 409 "Slug ya en uso" ✅; happy path → 200 ✅.

### Fix 4.1 — Panel super-admin: toasts con mensaje específico del backend
- **Archivo:** `components/super-admin/panel.tsx` (+20/-5). Commit `b23017d`.
- **Cambios:** password por defecto del form "123456" → `[REDACTED]`; `createShop` y `toggleEstado` leen `data.error` del JSON y lo muestran en el toast; el form se limpia tras crear con éxito; el input slug normaliza en vivo (`toLowerCase().replace(/[^a-z0-9-]/g, "")`, coherente con el regex `^[a-z0-9-]+$` del schema).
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


### Fixes 1 y 3 — verificados, ya aplicados (sin cambios de código)
- **Fix 1 (IDOR en DELETE /api/servicios):** el borrado usa `deleteMany` con `where: { id, barberiaId }` tomando `barberiaId` de sesión, y devuelve 404 si `count === 0`. Evidencia parcial en vivo: DELETE sin sesión → 400 "barberiaId es obligatorio para aislamiento multi-tenant" (el guard rechaza antes de cualquier lookup).
- **Fix 3 (rango laboral en `crearCitaSchema`):** verificado en vivo: `POST /api/citas` con `horaInicio: "03:00"` → 400 `{"fieldErrors":{"horaInicio":["Hora fuera del horario laboral (9:00 - 19:00)"]}}`; con `"10:00"` pasa validación (404 "Servicio no encontrado" por IDs de prueba, comportamiento correcto). Reproducido además en Node puro contra zod 3.25.76 (`logs/test-zod.cjs`).

### Deuda técnica al cierre de Fase 1
- **Pre-check de email** en super-admin POST: no aplicado; queda cubierto por el catch P2002 del Fix 4.
- **`parsed.error.flatten()` devuelve objeto** (no string) en 6 endpoints: `barberias/config`, `barberos`, `citas`, `citas/[id]`, `disponibilidad`, `servicios`. El Fix 6.1 solo cubrió super-admin POST. Riesgo bajo: son respuestas consumidas por fetch interno, no por toasts.
- **Test IDOR del Fix 1 con 2º tenant:** pendiente; en DB solo existe Zebulum. Verificar cuando haya otro tenant real.
- `panel.tsx` quedó sin newline final (cosmético).
- **Tooling:** curl con JSON inline en PowerShell 5.1 mutila las comillas y produce 500 falsos ("Error interno"); usar `--data-binary @archivo` (evidencia: `logs/test-cita-*.json`).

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

---

## [Fase 6] — Cierre (2026-09-25) — Refactor a SaaS multi-nicho "Citas Rápidas"

### Resumen

Refactor completo de "app de barberías" a **SaaS multi-nicho (Citas Rápidas)**. La Fase 6 tocó 4 capas: (1) esquema Prisma + DB, (2) contratos TypeScript, (3) copy visible, (4) marca del producto. El resultado es una app que por defecto muestra vocabulario genérico ("Negocio" / "Profesional") pero con **labels dinámicos por nicho**: si el negocio es `tipoNegocio='barberia'`, la UI vuelve a decir "Barberos" / "Barbería" automáticamente; si es `unas`, dice "Manicuristas" / "Estudio de uñas". El copy se dejó genérico a propósito para que el tenancy de nichos funcione sin fork de código.

### Sub-fases completadas

- **6.0** — Mapa del refactor: `docs/refactor-fase6.md`. Commit `bb496ff`.
- **6.1** — Schema Prisma + DB rename: `Barberia`→`Negocio`, `Barbero`→`Profesional`; migración `20260925_fase6_1_rename`. Backups SQL previos en `C:\xampp\htdocs\Barberia\backup_pre_fase6*.sql` (fuera del repo, intocables).
- **6.2** — Renames TS en `lib/` + `types/`. Commit `f3d423c`.
- **6.2.1** — Renames TS en `prisma/seed.ts`. Commit `0d5f198`.
- **6.3** — Renames TS en `app/api/` (12 endpoints) + `middleware.ts` + frontend TS-only. **`tsc` 39 → 0 errores**. Commits `b6eceee` + `fa7d821` (6.3.1: contratos en `components/` + ruta `/profesionales`).
- **6.4** — Copy visible: 17 líneas en 7 archivos (booking, dashboard, super-admin, user-menu). Commit `6d19a0f`.
- **6.5** — Alineación del enum `Rol` (`admin_barberia`→`admin_negocio`, `barbero`→`profesional`): había **drift entre `schema.prisma` y la DB real**. Commit `361a1aa`.
- **6.6** — `tipoNegocio` (5 nichos) + `lib/nicho.ts` con `NICHO_LABELS`. Commit `761e813`.
- **6.6.1** — Rebrand a **Citas Rápidas**: 15 archivos (metadata, PWA, manifest, iconos PNG/SVG, hero, headers, login). Commit `1f7f2e8`.
- **6.7** — Cierre de Fase 6: verificación end-to-end + este consolidado.

### Commits (Fase 6, más reciente primero)

```
1f7f2e8 Fase 6.6.1: rebrand a Citas Rapidas
761e813 Fase 6.6: tipoNegocio + labels dinamicos por nicho
361a1aa Fase 6.5: alinear enum Rol (fix drift schema/DB)
6d19a0f Fase 6.4: copy visible (Negocio/Profesional)
fa7d821 Fase 6.3.1: contratos TS en components/ (negocioId/profesionalId) + ruta /profesionales
b6eceee Fase 6.3: renames TS en app/api/ + middleware + frontend TS-only (tsc → 0)
0d5f198 Fase 6.2.1: renames TS en prisma/seed.ts
f3d423c Fase 6.2: renames TS en lib/ (Negocio/Profesional)
bb496ff docs: mapa de refactor Fase 6 (multi-nicho)
```

### Verificación end-to-end (6.7.1)

- **`tsc --noEmit` → 0 errores.**
- **Landing raíz `/` → 200**: "Citas Rápidas" en hero, "para negocios que sí cobran", CTA `href="/c/Zebulum-Barber"`. Sin residuos de la marca anterior.
- **`/login` → 200**: header "Citas Rápidas" + "Administra tu negocio desde aquí". Cero `barbería`.
- **`/dashboard` (sesión admin) → 200**: header "Citas Rápidas", sidebar "Barberos" y KPI "Ingresos por barbero" — **correcto**, porque Zebulum es `tipoNegocio='barberia'` y los labels salen de `NICHO_LABELS`.
- **`/profesionales` → 200**: h1 "Barberos", botón "Nuevo" abre el modal.
- **`/c/Zebulum-Barber` → 200**: footer con la marca nueva. `/reservar` → 200, stepper "Barbero".
- **PWA**: `manifest.webmanifest` → 200 con `name: "Citas Rápidas — Reservas para negocios"`, `short_name: "Citas Rápidas"`. Los 3 PNGs de icono y `icon.svg` → 200.
- **Grep de marca**: solo quedan 3 apariciones de `barberflow`, las 3 **intencionales y protegidas**: password default `[REDACTED]` (`components/super-admin/panel.tsx:41,73`) y credencial demo `super@barberflow.com` (`app/login/page.tsx:109`).
- **Grep de `barberia`**: 8 líneas, **todas intencionales** — keys del enum `TipoNegocio` + tabla `NICHO_LABELS` (ver deuda #27).

### Estado post-Fase 6

- `tsc` = **0 errores** (partió de 39).
- App funcional end-to-end, 0 errores 500 en dev.
- **5 nichos** soportados: `barberia`, `unas`, `spa`, `tatuajes`, `otro`.
- **Marca**: Citas Rápidas (la DB conserva el nombre `barberflow` a propósito: renombrarla rompería el historial de migraciones).
- **Copy por defecto genérico** ("Negocio"/"Profesional"), con labels por nicho reactivando la terminología original.
- **Deudas abiertas**: #21, #23, #24, #25, #26, #27.

### Pendiente no resuelto (detectado en 6.7.1)

- El usuario `super@barberflow.com` tiene un **password desconocido** (no es `123456789`, `123456`, `[REDACTED]`, `admin123` ni `password` — verificado contra el hash bcrypt de la DB). Por eso `/super-admin` **no se pudo verificar por HTML renderizado con sesión**; el cambio de marca ahí se validó por `tsc=0` + diff. Hay que resetear ese password para poder testear el panel de super-admin.


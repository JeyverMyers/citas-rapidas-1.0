---
version: 1
slug: "app-page-tsx"
primary_target: "app/page.tsx"
related_targets: []
---

# Surface brief: landing de la plataforma (ruta raíz)

- **Modo:** Persuade.
- **Audiencia y trabajo:** dos visitantes con el mismo peso. El cliente quiere sacar una cita (lleva al directorio `/negocios`, con el nicho elegido); el dueño quiere saber qué es, cuánto cuesta y pedir su página.
- **Acciones:** "Sacar cita" (primaria, cobalto) y el formulario "Pide tu página" con vista previa en vivo.
- **Prueba disponible:** precio y duración del plan (de la base), precio fundador para los primeros 20 negocios, funciones reales (reserva en 4 pasos sin registro, candado contra choques de horario, confirmación por WhatsApp, panel, PWA instalable). Datos de ejemplo por nicho, rotulados "Ejemplo". Sin cifras de uso, uptime, APK, push ni WhatsApp automático (decisión del usuario 2026-10-15: "solo lo real").
- **Restricciones:** mundo pinned por el usuario (2026-10-15): estilo "Dock" de styles.refero.design, identidad nueva solo para la landing; el panel, `/c/[slug]` y `/negocios` conservan el mundo oscuro y dorado. Móvil primero a 393 px; WCAG 2.2 AA; Lighthouse > 90; D-47 (casilla de datos) se conserva.
- **Sin resolver:** capturas reales del panel; si `/negocios` y las páginas legales adoptan después el mundo claro.

## Direction contract

THESIS: La página es el producto funcionando en el nicho del visitante. Se niega al hero partido de texto y captura fija, y a la fila de tarjetas iguales: el nicho elegido re-tiñe el fondo y re-arma la maqueta de reserva.

OWN-WORLD: Papel crema #faf9f7 con superficies marfil y blancas, tinta #121722, un solo color de acción cobalto #0068f9 (hover #024bb1), violeta #6736eb solo decorativo. Botones y pestañas en píldora de 48px, tarjetas de 16px, bordes hairline #efefef, sombras de pluma multicapa. Una sola familia sans (Figtree, traducción abierta de Roobert), titulares 600 con interlineado 1.06. El degradado vive solo en el hero (tono por nicho) y en el banner final con esquina cobalto.

STORY: El visitante elige su nicho y ve su cita armándose; cree que es simple porque la ve funcionar; saca su cita o, si es dueño, escribe el nombre de su negocio y ve su página aparecer, y la pide.

FIRST VIEWPORT: Encabezado blanco con borde hairline: marca a la izquierda, enlaces al centro, "Entrar" y la píldora cobalto "Sacar cita" a la derecha. Titular centrado de 84px "Tu próxima cita, sin llamar a nadie.", bajada de 18px, píldora cobalto "Sacar cita" y píldora fantasma "Tengo un negocio". Debajo, barra de pestañas en píldora (Barbería, Uñas, Spa, Tatuajes, Otro) sobre el degradado del nicho, y la maqueta de la página de reservas del negocio de ejemplo con una tarjeta flotante de la agenda del dueño. En el celular el titular baja a ~44px y la maqueta queda a ancho completo.

SIGNATURE INTERACTION: cambiar de pestaña (hover para previsualizar, clic para fijar, flechas del teclado) funde el degradado al tono del nicho y re-arma la maqueta (negocio, servicios, hora) con un fundido corto; "Sacar cita" lleva al directorio filtrado por ese nicho. Respeta prefers-reduced-motion.

FORM: mundo y estructura fijados por el usuario (Dock + estructura de su documento). seed: none (sin ronda: dirección fijada por el usuario, new-work.md)

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

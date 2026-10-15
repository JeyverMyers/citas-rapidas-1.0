# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Dos audiencias con el mismo peso en la página principal (confirmado por el usuario el 2026-10-13):

- **Dueños de negocios de citas** en Colombia (barberías, estudios de uñas, spas, estudios de
  tatuajes y similares). Atienden ellos mismos; administran la agenda desde el celular entre un
  cliente y otro. Deciden si contratan el software.
- **Clientes finales** que quieren reservar un turno. Llegan sobre todo desde el celular, por el
  enlace directo de un negocio (`/c/[slug]`) o buscando un negocio en la plataforma.

## Product Purpose

Citas Rápidas es un SaaS multi-nicho de gestión de citas. Cada negocio obtiene una página pública
de reservas con su nombre y color, y un panel para administrar agenda, profesionales, servicios,
horarios y clientes. El cliente reserva solo, sin llamar ni escribir. Éxito: negocios reales
pagando la suscripción mensual y recibiendo reservas.

## Positioning

- Un mismo producto para cualquier negocio que trabaje con turnos, no solo barberías.
- Plan único: sin niveles ni funciones bloqueadas por plan.
- Precio bajo pensado para el mercado colombiano, cobrado en pesos por Wompi.
- La página de reservas es del negocio (su nombre, su color); la plataforma aparece solo como
  "powered by Citas Rápidas".

## Operating Context

- El dueño usa el panel desde el celular (393 px es el ancho prioritario) y a veces en escritorio.
- El cliente reserva en cuatro pasos: servicio, profesional (o cualquiera disponible), fecha y
  hora, y sus datos. Confirma por WhatsApp.
- Zona horaria America/Bogota. Idioma: español de Colombia (tuteo neutro; no voseo).
- También se distribuye como PWA instalable.

## Capabilities and Constraints

- Hoy existen: página pública por negocio, asistente de reserva, agenda, profesionales, servicios,
  horarios, clientes, finanzas básicas, suscripción con pago por Wompi y panel de super-admin.
- **Alta de negocios:** todavía la hace el fundador a mano desde el panel de super-admin. La
  página principal debe ofrecer un **formulario de contacto** para dueños interesados; no existe
  registro automático y no se puede prometer.
- **Directorio público `/negocios`:** construido (12 negocios por página, filtro por tipo y nombre).
- No existen reseñas, calificaciones ni estadísticas de uso: no se muestran ni se inventan.
- Accesibilidad: WCAG 2.2 AA. Rendimiento: Lighthouse > 90 y LCP < 2,5 s en la landing.
- Sin decidir: texto legal (Ley 1581), centro de ayuda, redes sociales.

## Brand Commitments

- Nombre: **Citas Rápidas**.
- Visual, fijado por el usuario:
  - **Rutas públicas (`/`, `/negocios`, `/login`, `/privacidad`, `/terminos`), desde 2026-10-15:** estilo "Dock" (styles.refero.design): papel crema
    `#faf9f7`, cobalto `#0068f9` como único color de acción, botones en píldora, una sola sans.
  - **Panel del negocio, super-admin y `/c/[slug]`:** solo modo oscuro, dorado `#C5A880`, Oswald +
    Inter (`docs/DESIGN.md`), hasta que el usuario decida extender el mundo claro.
- En la landing solo se afirma lo que existe hoy (decisión del usuario 2026-10-15): nada de
  cifras de uso, uptime, APK, notificaciones push ni WhatsApp automático.
- En la página pública de cada negocio manda la identidad del negocio, no la de la plataforma.

## Evidence on Hand

Lo único que se puede afirmar en la landing (confirmado por el usuario):

- **Precio:** Plan Básico, $34.900 COP cada 30 días, acceso completo.
- **Precio fundador:** los primeros 20 negocios conservan ese precio.
- **Capturas reales** del panel y del asistente de reserva, tal como están hoy.

No hay clientes citables, testimonios, cifras de uso ni logos de terceros.

# Guion de la presentación — Citas Rápidas (SENA, 11 dic)

Duración objetivo: 12–15 min + preguntas. 14 diapositivas. Una idea por diapositiva.
Hilo: **problema → solución → cómo se construyó → que funciona y aguanta → qué sigue.**

## Bloque 1 — El problema y la solución (3 min)

1. **Portada.** Logo CR, "Citas Rápidas", lema, nombre, ficha y fecha.
2. **El problema.** El negocio pequeño agenda por WhatsApp a mano: mensajes a toda hora,
   citas olvidadas, dos clientes a la misma hora, no sabe cuánto ganó. Una frase grande +
   3 íconos.
3. **La solución.** Una página de reservas por negocio + un panel para el dueño. Captura
   de la página pública (la nueva, con portada) junto a la del panel.
4. **Para quién.** Barberías, uñas, spa, tatuajes: la misma app cambia sus palabras según el
   nicho (Barberos, Manicuristas…). Cuatro tarjetas.

## Bloque 2 — Cómo se usa (demo, 4 min)

5. **El cliente reserva en 4 pasos.** Servicio → profesional → hora → confirmar. Capturas
   del celular. *Aquí va la demo en vivo* en producción.
6. **El dueño administra.** Agenda del día, clientes, servicios, finanzas con ingresos y
   comisiones. Capturas del panel.
7. **Cómo ayuda a vender más.** Reserva 24/7 sin contestar mensajes, recordatorio por
   WhatsApp (menos inasistencias), link para Instagram, datos de qué servicio deja más.

## Bloque 3 — Cómo se construyó (3 min)

8. **Arquitectura.** Diagrama: celular/PC → Next.js en Vercel → PostgreSQL en Supabase;
   pagos con Wompi; recordatorios con WhatsApp Cloud API y un cron cada 5 min.
9. **Multi-negocio y seguridad.** Cada dato lleva su `negocioId` (un negocio nunca ve a
   otro); contraseñas cifradas, sesiones que se cierran al cambiar la clave, límite de
   intentos, anti-spam, webhooks firmados. Lista corta con candados.
10. **Cómo se trabajó.** Por fases, con registro de deudas técnicas (140 registradas, 0
    críticas abiertas) y de cambios. Línea de tiempo.

## Bloque 4 — Pruebas y rendimiento (3 min) — NUEVO

11. **Pruebas automáticas.** 25 grupos de pruebas que corren con un comando (`npm test`):
    aislamiento entre negocios, dos reservas a la misma hora, pagos, recordatorios, etc.
12. **Prueba de carga.** Herramienta: k6 (Grafana, código abierto). Qué se simuló: N
    clientes a la vez abriendo la página, consultando horarios y reservando. Gráfica:
    tiempo de respuesta vs. usuarios simultáneos.
13. **Resultados.** 3–4 números grandes: clientes simultáneos atendidos, tiempo de respuesta
    típico, reservas hechas sin errores, choques de horario resueltos bien, atacante frenado.
    Con la aclaración honesta: *servidor local + base de desarrollo; en producción depende
    del plan de Vercel y Supabase*.

## Bloque 5 — Cierre (1 min)

14. **Qué sigue y cierre.** Foto de portada por negocio, guías en video, app Android.
    Enlace y QR a la página demo. "Gracias / preguntas".

## Formato

- PowerPoint (.pptx) editable, 16:9, con la identidad de Citas Rápidas (azul del logo,
  tipografía Figtree, fondo claro).
- Capturas reales de producción (negocio demo), no maquetas.
- Las cifras de la prueba de carga salen del resultado real de k6, no se redondean a favor.

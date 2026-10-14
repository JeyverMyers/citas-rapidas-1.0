---
version: 1
slug: "app-page-tsx"
primary_target: "app/page.tsx"
related_targets: []
---

# Surface brief: landing de la plataforma (ruta raíz)

- **Modo:** Persuade.
- **Audiencia y trabajo:** dos visitantes con el mismo peso. El cliente quiere encontrar un negocio y reservar; el dueño quiere saber qué es, cuánto cuesta y cómo pedirlo.
- **Acciones:** buscar turno (lleva al directorio de negocios con el filtro elegido) y dejar los datos en el formulario de contacto para dueños.
- **Prueba disponible:** precio $34.900 cada 30 días, precio fundador para los primeros 20 negocios, capturas reales del panel y del asistente. Sin reseñas, cifras de uso ni clientes citables.
- **Restricciones:** identidad fija (oscuro, dorado #C5A880, Oswald + Inter, tokens de docs/DESIGN.md); móvil primero a 393 px; WCAG 2.2 AA; Lighthouse > 90; sin iframes; sin registro automático.
- **Sin resolver:** dónde se guardan las solicitudes del formulario (requiere tabla nueva); capturas reales por tomar.

## Direction contract

THESIS: La página está construida sobre un turno, la pieza mínima del producto. Se niega al hero partido de texto a un lado y captura al otro, y a la fila de tarjetas iguales.

OWN-WORLD: Un talonario de turnos sobre fondo casi negro. Papel oscuro (surface-2) con borde fino, numeración en Oswald, línea de corte punteada con muescas semicirculares, talón desprendible. El dorado marca solo lo que se puede accionar y el número del turno. Los campos del formulario son los renglones del turno.

STORY: El visitante entiende que acá se saca una cita llenando un turno; cree que es simple porque lo está haciendo; busca su negocio o, si es dueño, lee el talón con el precio y pide su página.

FIRST VIEWPORT: Un solo turno ocupa casi todo el ancho. Cuerpo a la izquierda (dos tercios): "TURNO N.º 0001", titular "TU PRÓXIMA CITA, SIN LLAMAR A NADIE", dos renglones (tipo de negocio, nombre) y el botón dorado "BUSCAR TURNO". A la derecha, tras el corte punteado, el talón: "PARA TU NEGOCIO", "$34.900 al mes", botón secundario "Quiero mi página". En el celular el talón pasa debajo, con el corte en horizontal.

SIGNATURE INTERACTION: al bajar, el turno se da vuelta (giro sobre su eje, una sola vez) y su reverso es la agenda del dueño con ese mismo turno ya agendado.

FORM: estructura 4 de 7 de la lista propia ("El turno"), elegida por el usuario. Disciplina tomada del retador descartado del cuarto oscuro: estaciones fijas en orden, una por sección. seed: none (unavailable)

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

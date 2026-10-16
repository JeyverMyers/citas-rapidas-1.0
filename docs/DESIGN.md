# DESIGN.md — Sistema de diseño de Citas Rápidas

> **Estado:** Fase A de D-57 aprobada en concepto el 2026-10-13. Tokens definidos; su adopción
> en todas las pantallas es la Fase C.
> **Dos mundos visuales (desde 2026-10-15):**
> - **Oscuro y dorado (§1–§10):** panel del negocio, panel de super-admin, `/c/[slug]` y las demás
>   rutas privadas o del negocio.
> - **Dock (§11):** las rutas públicas de la plataforma: `/`, `/negocios`, `/login`, `/privacidad` y
>   `/terminos`, dentro de `.mundo-dock` (componente `MundoDock`).
> - **Panel "Dovetail" (§12), preparado el 2026-10-16:** tokens y componentes base listos para el panel
>   del negocio y el super-admin, dentro de `.panel-dovetail`. **Todavía no se aplica a ninguna pantalla**
>   (Sesiones 2 y 3 de D-57); hasta entonces el panel sigue en el mundo oscuro y dorado de §1–§10.
> **Decidido por el usuario:** en el panel y `/c/[slug]`, solo modo oscuro · dorado `#C5A880` · Oswald + Inter.
> En las rutas públicas de la plataforma, el mundo Dock (PRODUCT.md, "Brand Commitments").
> **Pendiente (⏳):** principios visuales propios del mockup de D-56, que todavía no se recibió.
> **Fuente única de los valores:** `app/globals.css` (variables CSS) + `tailwind.config.ts`.
> Este documento explica; los valores no se copian a ningún otro archivo.

---

## 1. Principios

1. **El negocio es el protagonista.** En las páginas públicas (`/c/[slug]`) manda el color y el
   nombre del negocio; Citas Rápidas aparece solo como "powered by" (D-58).
2. **Nada inventado.** Ningún dato decorativo que parezca real: ni reseñas, ni calificaciones,
   ni etiquetas como "más popular" (D-72).
3. **Móvil primero.** Se diseña a 393 px y se amplía. Objetivos táctiles de 44 px o más.
4. **Una acción principal por pantalla.** Un solo botón dorado (o del color del negocio) por vista.
   En la landing ese botón es cobalto (§11).
5. **El estado no se comunica solo con color.** Activo, error o aviso llevan además texto o ícono.
6. ⏳ Principios visuales del mockup de D-56 (jerarquía, composición, tono).

## 2. Modo de color

**Solo oscuro** (decidido) en el panel y en todas las rutas que no son la landing.
`<html class="dark">` y un único tema en `:root`. La landing (`/`) es la única excepción: su
contenedor `.mundo-dock` re-declara los tokens en claro (§11.1).

## 3. Paleta

### 3.0 Convención de las variables

Cada variable CSS guarda **solo los canales HSL de un color opaco** (`--warning: 38 92% 50%`).
Nunca lleva transparencia adentro. La transparencia la pone quien consume, con la sintaxis de
Tailwind: `bg-warning/10`, `border-warning/30`. Por eso `tailwind.config.ts` declara cada token
como `hsl(var(--token) / <alpha-value>)`.

### 3.1 Superficies y bordes

| Token (clase) | Valor | Uso | Reemplaza |
|---|---|---|---|
| `background` | `#0F0F0F` | Fondo de página | `bg-[#0F0F0F]`, `bg-ink` |
| `surface-1` | `#141414` | Tarjeta sobre el fondo, sidebar | `bg-[#141414]` |
| `surface-2` | `#161616` | Tarjeta estándar del panel | `bg-[#161616]` |
| `surface-3` | `#1C1C1C` | Hover de tarjeta, elementos elevados | `bg-[#1c1c1c]` |
| `border` | gris 18 % (ya existía) | Bordes decorativos de tarjetas | `border-white/8`, `border-white/10` |
| `border-strong` | gris 26 % | Borde en hover o foco | `border-white/20` |

### 3.2 Texto

| Token (clase) | Valor | Contraste (peor caso) | Uso |
|---|---|---|---|
| `foreground` | `#F4EDE1` | 14,7 : 1 sobre `surface-3` | Texto principal |
| `muted-foreground` | gris 64 % (ya existía) | 6,8 : 1 sobre `surface-3` | Texto secundario |
| `subtle-foreground` | gris 52 % (`#858585`) | 4,6 : 1 sobre `surface-3` | Notas al pie, metadatos |

**Corregido el 2026-10-13:** `text-white/40` (3,8 : 1) y `text-white/30` (2,7 : 1) se usaban en
8 textos legibles de 5 archivos; todos pasaron a `text-subtle-foreground`. No usar opacidades
de blanco por debajo de 60 % para texto.

### 3.3 Marca y negocio

| Token (clase) | Valor | Uso |
|---|---|---|
| `brand` | `#C5A880` | Color de Citas Rápidas en el panel, el login y las rutas oscuras. 7,5 : 1 sobre `surface-3`. No se usa en la landing: dentro de `.mundo-dock`, `--brand` vale cobalto (§11.1) |
| `brand-foreground` | `#0F0F0F` | Texto sobre `brand` (botón dorado): 8,5 : 1 |
| `tenant` | por defecto = `brand` | Color del negocio en sus páginas públicas |
| `tenant-foreground` | por defecto = `brand-foreground` | Texto sobre `tenant` |

**`--tenant` se sobrescribe en `app/(public)/c/[slug]/layout.tsx`** con `Negocio.colorPrimario`
(ese layout todavía no existe; se crea en D-58). Hasta entonces el color del negocio se sigue
aplicando con `style` en línea. `tenant-foreground` se calcula según el contraste, porque un
negocio puede elegir un color oscuro.

**Alias históricos (deuda a eliminar):** las clases `gold` (= `brand`) e `ink` (= `background`)
siguen en `tailwind.config.ts` para no romper lo existente. Se borran cuando la Fase C reemplace
los colores escritos a mano (§10).

### 3.4 Semánticos

Uso típico: fondo `bg-<token>/10`, borde `border-<token>/30`, texto `text-<token>-foreground`.

| Token | Base | Texto (`-foreground`) | Contraste del texto sobre `surface-3` | Uso |
|---|---|---|---|---|
| `success` | `#22C55E` | `#86EFAC` | 12,1 : 1 | Pago aprobado, guardado correcto |
| `warning` | `#F59E0B` | `#FDE68A` | 13,7 : 1 | Suscripción en días de gracia |
| `danger` | `#EF4444` | `#F87171` | 6,2 : 1 | Errores, suscripción sin acceso |
| `info` | `#3B82F6` | `#93C5FD` | 9,5 : 1 | Avisos neutros |

Todavía sin adoptar: cada pantalla usa `red-500/10`, `amber-500/10`, etc. (Fase C).

## 4. Tipografía

**Familias (decidido):** Oswald (títulos, `font-display`) e Inter (texto, `font-sans`), con `next/font`.
Rigen en todas las rutas salvo la landing, que usa solo Figtree (§11.3); `.mundo-dock` anula la
regla global que pone Oswald en `h1`–`h3`.

| Rol | Tamaño móvil → escritorio | Peso | Notas |
|---|---|---|---|
| Display | 48 → 72 px | Oswald 600 | Hero; mayúsculas, interlineado 0,95 |
| H1 | 36 px | Oswald 600 | Título de página del panel |
| H2 | 30 px | Oswald 500 | Sección |
| H3 | 20 px | Oswald 500 | Título de tarjeta |
| Cuerpo | 16 px | Inter 400 | Mínimo en móvil (evita el zoom automático de iOS en inputs) |
| Cuerpo chico | 14 px | Inter 400 | Descripciones, tablas |
| Etiqueta | 12 px | Inter 500 | Mayúsculas con espaciado solo en rótulos cortos |

Se usan las clases de tamaño de Tailwind (`text-4xl`, `text-sm`…); no se crearon clases propias.

## 5. Espaciado y layout

- Escala de Tailwind por defecto (múltiplos de 4 px). No se agregan valores propios.
- Margen lateral de página: 20 px en móvil, 32 px desde `md`.
- Separación entre secciones: 24 px en el panel; 48–80 px en páginas públicas.
- Anchos máximos: `max-w-2xl` (lectura y formularios), `max-w-6xl` (panel).

## 6. Forma, sombra y movimiento

| Token (clase) | Valor | Uso |
|---|---|---|
| `rounded-sm` / `md` / `lg` | 8 / 10 / 12 px (vía `--radius`, ya existían) | Inputs / botones / tarjetas |
| `shadow-1` | `0 1px 2px rgb(0 0 0 / 0.4)` | Elementos sobre tarjeta |
| `shadow-2` | `0 8px 24px rgb(0 0 0 / 0.5)` | Menús, popovers |
| `shadow-3` | `0 24px 64px rgb(0 0 0 / 0.6)` | Diálogos |
| `duration-fast` / `base` / `slow` | 120 / 200 / 320 ms | Hover / apertura / entrada de página |
| `ease-enter` | `cubic-bezier(0.16, 1, 0.3, 1)` | Entradas |
| `ease-state` | `cubic-bezier(0.65, 0, 0.35, 1)` | Cambios de estado |

Las curvas se llaman `enter` y `state` para no pisar `ease-out` y `ease-in-out` de Tailwind.

En fondos oscuros la sombra casi no se ve: la elevación se comunica sobre todo con la
superficie (`surface-1` → `surface-3`) y el borde.

Con `prefers-reduced-motion: reduce` las tres duraciones pasan a 0 (definido en `globals.css`).

## 7. Estados interactivos

| Estado | Regla |
|---|---|
| Hover | Sube un nivel de superficie o `border-strong`. Nunca solo un cambio de color de texto |
| Foco | Anillo de 2 px en `brand` (o `tenant`) con separación de 2 px. Siempre visible con teclado |
| Activo (navegación) | Fondo `surface-3` + barra lateral de color + `aria-current="page"` (D-31) |
| Presionado | Escala 0,98 durante `duration-fast` |
| Deshabilitado | Opacidad 50 %, sin eventos de puntero, `disabled` real en el elemento |
| Cargando | El botón conserva su ancho; texto de progreso ("Abriendo Wompi…") |

## 8. Iconografía

`lucide-react`, trazo 1,5, tamaños 16 px (en línea), 20 px (botones y navegación) y 24 px
(destacados). Un ícono sin texto visible lleva `aria-label`. No se usan emojis como íconos
(hoy hay ✅ en el wizard: se reemplaza en la Fase C).

## 9. Accesibilidad (WCAG 2.2 AA)

- Contraste mínimo 4,5 : 1 en texto y 3 : 1 en bordes de controles e íconos con significado.
- **Zoom:** resuelto el 2026-10-13 (`470e7d0`); se quitó `maximumScale: 1` del viewport.
- **Pendiente de decisión (mundo oscuro):** el borde de los inputs (`--input`, gris 18 %) tiene
  1,4 : 1 contra el fondo; WCAG 1.4.11 pide 3 : 1 para el borde de un control. Llegar a 3 : 1
  requiere gris ~40 %, que cambia visiblemente todos los formularios. Se decide con el mockup.
  En la landing ya está resuelto dentro de `.mundo-dock` (§11.9).
- Todo lo que se puede hacer con el mouse se puede hacer con teclado, en orden lógico.
- Los colores de negocio elegidos por el dueño se validan contra el fondo antes de guardarse (D-58).

## 10. Deuda de adopción (Fase C, bloque 3)

- 59 colores escritos a mano en 19 archivos (`booking-wizard.tsx` concentra 20).
- Alias `gold` e `ink` en `tailwind.config.ts`: eliminar al terminar el reemplazo.
- Estilos de `react-big-calendar` en `globals.css` con colores fijos.
- Color del negocio aplicado con `style` en línea en cada elemento (pasa a `--tenant` en D-58).
- Estados (éxito, aviso, error) resueltos con colores de Tailwind sueltos en cada pantalla.

---

## 11. Mundo Dock: rutas públicas de la plataforma

> **Alcance:** `/` (D-56, D-122) y, desde 2026-10-15, `/negocios`, `/login`, `/privacidad` y `/terminos`.
> Todas se envuelven en `MundoDock` (`components/landing/dock/mundo-dock.tsx`: carga Figtree una vez,
> aplica `.mundo-dock` y, salvo en `/login`, pone el encabezado y el pie de la plataforma). Las clases
> compartidas (píldoras, títulos, tarjetas, campos) viven en `components/landing/dock/estilos.ts`. Documentado a partir del
> código publicado el 2026-10-15. Los valores viven en `tailwind.config.ts` (`colors.dock.*`,
> `fontFamily.dock`) y en `app/globals.css` (`.mundo-dock`, `dock-aparece`). Los datos legibles
> por máquina están en `.impeccable/design.json`.

**Idea rectora: "El producto funcionando en tu nicho".** Papel crema, tinta casi negra y un solo
color de acción. La página no describe la reserva: la muestra armada, re-teñida con el tono del
nicho que elige el visitante. Densidad media, mucho aire entre secciones, todo redondeado en
píldora, profundidad con sombras de pluma apenas visibles.

**Rasgos:**
- Un solo color de acción (cobalto); el violeta solo decora.
- Una sola familia (Figtree) para títulos y texto; los títulos ganan por tamaño y peso 600, no por cambio de familia.
- Píldoras de 48 px en todo lo que se toca; tarjetas de 16 px.
- Bordes hairline casi invisibles y sombras de pluma en lugar de rellenos oscuros.
- El degradado aparece en dos lugares y en ninguno más: el hero y el banner final.

### 11.1 El contenedor `.mundo-dock` y por qué existe

La landing convive con una app que es oscura en `:root`. En vez de crear un segundo tema global,
`app/page.tsx` envuelve toda la página en `<div class="mundo-dock …">` y `globals.css` re-declara
ahí los tokens compartidos en claro:

| Variable | Valor en `.mundo-dock` | Para qué |
|---|---|---|
| `--background` / `--foreground` | crema / tinta | Componentes compartidos que leen `bg-background`, `text-foreground` |
| `--muted-foreground` | = `dock-slate` | Texto secundario de componentes compartidos |
| `--subtle-foreground` | gris 45 % (4,97 : 1 sobre blanco) | Placeholders de los campos |
| `--border` | gris 94 % (= `dock-hairline`) | Bordes decorativos |
| `--border-strong`, `--input` | gris 58 % (3,1 : 1 sobre blanco) | Borde de controles |
| `--brand`, `--tenant` | cobalto | El anillo de foco global (`:focus-visible` usa `--tenant`) sale cobalto |
| `--brand-foreground` | blanco | Texto sobre cobalto |
| `--danger-foreground` | rojo 38 % | Errores legibles sobre fondo claro |

Además fija `color-scheme: light`, `caret-color` cobalto, la familia Figtree, `kern` activado, la
selección de texto en `dock-powder` con texto `dock-ink`, y anula Oswald en `h1`–`h3`
(tracking −0,025em). `viewport.themeColor` es el crema.

**La regla del contenedor.** Las clases `dock-*` y las variables claras solo valen dentro de
`.mundo-dock`. Así un componente compartido (p. ej. la casilla de datos de D-47) se ve bien en la
landing sin tocar el tema oscuro del resto de la app. Si otra ruta adopta el mundo Dock, se
envuelve en `.mundo-dock`; no se cambian los valores de `:root`.

### 11.2 Colores

**Acción**
- **Cobalto** (`dock-cobalt`, `#0068f9`): el único color de botón lleno, enlaces de texto
  ("Agregar un mensaje"), íconos de función en tarjetas, el precio y el anillo de foco. Blanco
  encima: 4,8 : 1.
- **Cobalto profundo** (`dock-cobalt-deep`, `#024bb1`): hover de todo botón cobalto; texto sobre
  el tinte cobalto (estado "Confirmada", números de pasos del cliente). Blanco encima: 7,9 : 1.

**Decorativo**
- **Violeta** (`dock-violet`, `#6736eb`) sobre **lavanda** (`dock-lavender`, `#f4f0ff`): insignias
  "Ejemplo" y "Vista previa", estado "Pendiente", números de los pasos de instalación, avatar del
  fundador. 5,7 : 1. Nunca en botones ni enlaces.
- **Bosque** (`dock-forest`, `#046645`): WhatsApp y éxito (ícono de WhatsApp, "Completada",
  "Listo: ya está instalada", confirmación del formulario).
- **Polvo** (`dock-powder`, `#d6e4f1`): fondo de la selección de texto.

**Neutros**
- **Papel crema** (`dock-canvas`, `#faf9f7`): fondo de página.
- **Marfil** (`dock-surface`, `#fbfaf7`): hover de pestañas y enlaces del menú, barra de la
  maqueta, sección "Pide tu página", contenedor de chips "También incluye".
- **Blanco** (`white`, `#ffffff`): tarjetas, encabezado (al 90 % con desenfoque), secciones
  alternas ("Cómo funciona", "Nosotros", pie).
- **Tinta** (`dock-ink`, `#121722`): texto principal (17 : 1 sobre crema), pestaña fijada, opción
  de radio elegida, monograma "CR".
- **Pizarra** (`dock-slate`, `#5c6270`): todo texto secundario. 5,8 : 1 sobre crema, 6,1 : 1
  sobre blanco.
- **Acero** (`dock-steel`, `#8a8f99`): solo horas ocupadas tachadas en la maqueta.
- **Hairline** (`dock-hairline`, `#efefef`): bordes de tarjetas, divisores, encabezado y pie.
- **Tenue** (`dock-faint`, `#e2e2e2`): hover del borde de las píldoras fantasma; puntos de la barra
  de la maqueta.

**Tintes de estado (escritos a mano, todavía no son tokens):** tinte bosque `#e6f2ec` (con texto
`dock-forest`, 6,1 : 1) y tinte cobalto `#e8f0ff` (con texto `dock-cobalt-deep`, 6,9 : 1). El
error del formulario usa borde `#f3c4c4`, fondo `#fdf1f1` y texto `#9b1c1c` (7,4 : 1).

**Tonos por nicho** (datos en `components/landing/dock/nichos-demo.ts`, no tokens): cada nicho de
ejemplo trae `color` (botones de su página de reservas), `tono` y `tonoSuave` (degradado).

| Nicho | `color` | `tono` | `tonoSuave` |
|---|---|---|---|
| Barbería | `#1d3a63` | `#bcd9ff` | `#e3eeff` |
| Uñas | `#b0285f` | `#ffd9e6` | `#fff0f5` |
| Spa | `#2f6b4f` | `#d5eedf` | `#f0f8f2` |
| Tatuajes | `#4b2bb8` | `#e2dbff` | `#f4f0ff` |
| Otro | `#8a4b14` | `#ffe6c7` | `#fff6ea` |

**La regla de la voz única.** El cobalto es el único color que significa "toca aquí". Si un
elemento es cobalto y no es interactivo, es el precio o un ícono de función; nada más.

**La regla del violeta mudo.** El violeta rotula (ejemplo, vista previa, pendiente); nunca invita
a hacer clic.

**La regla del degradado en dos lugares.** Degradado solo en el fondo del hero (crema → `tonoSuave`
→ `tono` del nicho, de arriba abajo) y en el banner final (135°, crema → `#c8dcf5` → esquina
cobalto). El resto de la página es plano; la vista previa del formulario usa `tonoSuave` como
relleno liso.

### 11.3 Tipografía

**Familia única:** Figtree (`font-dock`; `next/font` con `--font-figtree`, pesos 400/500/600/700),
respaldo Inter y `sans-serif`. 700 solo en el monograma "CR".

| Rol | Tamaño | Peso / interlineado | Dónde |
|---|---|---|---|
| Display | `clamp(2.75rem, 8vw, 5.25rem)` (44 → 84 px) | 600 / 1,06, tracking −0,025em, máx. 14ch | Titular del hero, centrado |
| Título de sección | `clamp(2.25rem, 5vw, 3.5rem)` (36 → 56 px) | 600 / 1,09, máx. 18ch, `text-balance` | `h2` de cada sección; el banner final usa `clamp(2.25rem, 5.5vw, 3.6rem)` |
| Cifra | `clamp(2.5rem, 5vw, 3rem)` | 600 / 1, cifras tabulares, cobalto | Precio del plan |
| Fila de nicho | `clamp(1.5rem, 3vw, 2rem)` | 600 / ajustado | Lista "Un mismo sistema…" |
| Título de tarjeta | 22 px (28 px en la confirmación del formulario) | 600 / ajustado | Bento, instalar, vista previa |
| Cita | 22 px | 500 / ajustado | Frase del fundador |
| Paso | 18 px | 600 | Nombre de cada paso |
| Bajada | 18 px (`text-lg`) | 400 / relajado, 40–52ch, pizarra | Debajo de cada título |
| Texto largo | 17 px | 400 / 1,7 | Historia del fundador |
| Interfaz | 15 px | 500 en botones y menú; 400 en cuerpo de tarjeta | Botones, enlaces, cuerpo |
| Etiqueta | 14 px | 500 | Etiquetas de campos, chips, pestañas en móvil |
| Meta | 13 px | 400 | Duraciones, URL de la maqueta, pie |
| Insignia | 12 px | 500 | "Ejemplo", estados de cita |

Campos de formulario a 16 px (evita el zoom de iOS). Horas, precios y cifras en `tabular-nums`.

**La regla de una sola voz tipográfica.** No se agrega una segunda familia de títulos en la
landing: la jerarquía sale del salto de tamaño (84 → 56 → 22 → 15 px) y del peso 600.

### 11.4 Layout

- Contenedor `max-w-[1200px]` centrado, margen lateral 16 px en móvil y 32 px desde `md`.
- Secciones con 80 px arriba y abajo en móvil y 112 px desde `md` (`py-20` / `md:py-28`).
- Ritmo interno: título → bajada 20 px; bajada → contenido 40–48 px; tarjetas separadas 16 px.
- Los fondos alternan crema → blanco → marfil, y cada cambio lleva un borde hairline arriba (y abajo
  si la siguiente vuelve a crema).
- Bento de "Para negocios": dos columnas `1.35fr / 1fr` desde `lg`, la agenda ocupa dos filas.
- Formulario "Pide tu página": formulario `1fr` + vista previa `0.9fr` desde `lg`; en móvil la
  vista previa compacta va dentro del formulario, después del tipo de negocio.
- Puntos de quiebre de Tailwind: `sm` 640 px (botones en fila), `md` 768 px, `lg` 1024 px (menú del
  encabezado y columnas).
- Anclas con `scroll-mt-20` para que el encabezado fijo no tape el título.

### 11.5 Elevación y profundidad

Híbrido: superficies claras separadas por bordes hairline y sombras "de pluma" de dos capas,
tan suaves que se leen como papel apoyado, no como objetos flotando.

- **Pluma** (`0 1px 1px rgba(0,0,0,0.07)`): tarjetas del bento.
- **Pluma con caída** (`0 1px 1px rgba(0,0,0,0.07), 0 20px 20px -8px rgba(0,0,0,0.06)`): maqueta
  del hero y tarjeta del formulario (esta última con 0,05 en la segunda capa).
- **Caída** (`0 20px 20px -8px rgba(0,0,0,0.08)`): tarjeta flotante "Nueva reserva en tu agenda"
  (0,06 en la tarjeta de la vista previa).
- Encabezado: blanco al 90 % con `backdrop-blur-sm`, sin sombra.

**La regla de la pluma.** Ninguna sombra pasa de 0,08 de opacidad ni tiene desplazamiento lateral.
Las tarjetas de instalar, los chips y los campos no llevan sombra: el borde basta.

### 11.6 Formas

- **Píldora** (48 px; 100 px en insignias y chips, que se ven igual): botones, pestañas, horas,
  opciones de radio, enlaces del menú, URL de la maqueta.
- **Tarjeta** (16 px): tarjetas, maqueta, formulario, banner final, vista previa.
- **Interior** (12 px): listas de servicios, resumen de la cita, campos, aviso de error.
- **Monograma** (10 px en el encabezado, 8 px en el pie).
- **Círculos**: avatares, números de pasos, íconos en tinte.
- Bordes de 1 px siempre: hairline en lo decorativo, gris 58 % (`border-input`) en los campos.

### 11.7 Componentes

**Encabezado.** Fijo arriba, 64 px, blanco al 90 % con desenfoque y borde hairline inferior.
Monograma "CR" (32 px, tinta, radio 10 px) + "Citas Rápidas" 16–17 px 600. Menú central de
15 px 500 desde `lg`, enlaces en píldora con hover marfil. A la derecha "Entrar" (texto en píldora)
y la píldora cobalto "Sacar cita" a 40 px de alto.

**Botones píldora** (constante `pildora`). 48 px de alto, padding 24 px, 15 px 500, ícono de 16 px
con 8 px de separación, transición de color `duration-fast`.
- *Lleno:* cobalto con texto blanco; hover cobalto profundo. Uno por grupo de acciones.
- *Fantasma:* blanco con borde hairline y texto tinta; hover borde tenue.
- *Foco:* contorno de 2 px cobalto con 2 px de separación.
- *Deshabilitado (enviar):* opacidad 60 %, sin eventos de puntero, texto "Enviando…".
- En móvil los dos botones del hero y del banner van apilados a ancho completo.

**Barra de pestañas de nicho.** Contenedor en píldora, blanco al 70 % con borde hairline y 4 px
de padding, desplazable en horizontal sin barra visible. Pestañas de 14–15 px 500: fijada = fondo
tinta y texto blanco; previsualizada por hover = marfil. `role="tablist"`, flechas, Inicio y Fin
mueven la selección; hover previsualiza, clic fija.

**Maqueta de reserva.** Tarjeta de 16 px con sombra de pluma con caída. Barra superior marfil con
tres puntos tenues, la URL `/c/<slug>` en píldora blanca y la insignia "Ejemplo". Dentro: avatar
con las iniciales en el color del nicho, lista de servicios en caja de 12 px con divisores
hairline, grilla de horas en píldora (elegida = relleno del color del nicho; ocupada = acero
tachado), resumen marfil y el botón "Confirmar por WhatsApp" en el color del nicho. Desde `md` una
tarjeta flotante con la reserva entrando a la agenda se sale por la esquina superior izquierda.

**Tarjetas bento.** Blanco, 16 px, borde hairline, sombra pluma, padding 24/32 px. Ícono de 24 px
en cobalto (o bosque si es WhatsApp), título 22 px, texto 15 px pizarra. La agenda de ejemplo usa
filas `hora / cliente / estado` con estados en insignias de tinte.

**Listas de pasos.** Dos columnas (cliente / negocio) bajo un rótulo de 15 px 600 pizarra. Número
en círculo de 36 px con tinte (cobalto para el cliente, bosque para el negocio), nombre 18 px 600 y
detalle 15 px pizarra.

**Chips.** Píldora, borde hairline, 14 px tinta, padding 14×6 px. Sobre marfil van en blanco
("También incluye"); sobre blanco van en marfil (credenciales).

**Campos.** 48 px de alto, radio 12 px, borde `border-input` (gris 58 %), fondo blanco, texto
16 px tinta, placeholder `subtle-foreground`. Hover: borde pizarra. Foco: borde cobalto + contorno
de 2 px cobalto al 30 % pegado al borde. Etiqueta visible de 14 px 500 encima, separada 8 px.
Error: aviso con `role="alert"` en caja de 12 px roja clara.

**Opciones de radio en píldora.** El `input` real queda `sr-only`; la `label` es la píldora: borde
hairline, 14 px; elegida = tinta con texto blanco; el foco del radio dibuja el contorno cobalto en
la píldora (`has-[:focus-visible]`).

**Vista previa en vivo.** Mientras el dueño escribe, a la derecha (o compacta en móvil) se arma su
página: panel liso en el `tonoSuave` del nicho elegido, tarjeta blanca con la URL generada, el
nombre a 22 px, tres servicios de ejemplo y el botón "Reservar" en el `color` del nicho. El relleno
cambia de tono con `duration-slow`. Rotulada "Vista previa" en violeta.

**Tarjetas de instalar.** Dos tarjetas blancas de 16 px sin sombra (Android/computador, iPhone).
Si el navegador ofrece la instalación aparece un botón lleno "Instalar la app"; si no, pasos
numerados en círculos violeta sobre lavanda con íconos en línea de 16 px.

**Banner final.** Caja de 16 px con borde hairline y el degradado de 135° que termina en esquina
cobalto; título centrado y el par de botones lleno + fantasma.

**Pie.** Blanco con borde hairline superior. Monograma de 28 px, enlaces de 14 px pizarra (hover
tinta y subrayado) y el aviso legal de 13 px.

### 11.8 Movimiento

- **Fundido cruzado de degradados:** el hero apila un degradado por nicho (cinco capas
  `absolute`); cambiar de nicho solo cruza opacidades en `duration-slow` (320 ms). No se anima el
  `background`.
- **`dock-aparece`:** al fijar un nicho la maqueta se re-monta y entra de opacidad 0,35 y 6 px
  abajo hasta su lugar, en `duration-slow` con `ease-enter`. Empieza visible: nunca hay un cuadro
  vacío.
- **Hover y estados:** cambios de color en `duration-fast` (120 ms); el "+" de "Agregar un
  mensaje" gira 45°.
- **Movimiento reducido:** todo usa las variables `--duration-*`, que valen 0 con
  `prefers-reduced-motion: reduce`; los cambios ocurren al instante.

### 11.9 Accesibilidad

- **Pizarra en vez del gris de Dock.** El gris secundario de la referencia Dock (`#777c86`) da
  4,0 : 1 sobre crema y no llega a AA; se eligió `dock-slate` (`#5c6270`, 5,8 : 1).
- **Bordes de campos a 3 : 1.** Dentro de `.mundo-dock`, `--input` y `--border-strong` valen gris
  58 % (3,1 : 1 sobre blanco), lo que cumple WCAG 1.4.11. Los bordes hairline (1,15 : 1) solo se
  usan en lo decorativo, nunca como único límite de un control.
- **Foco visible siempre:** contorno cobalto de 2 px en píldoras, pestañas y radios; borde cobalto
  en campos; el `:focus-visible` global también sale cobalto porque `--tenant` = cobalto.
- Enlace "Saltar al contenido" como primer foco, visible solo al recibirlo.
- Las pestañas son un `tablist` completo con teclado; los íconos decorativos llevan
  `aria-hidden`, los que informan llevan `aria-label`.
- Movimiento reducido por las variables de duración (§11.8).
- Todo dato de ejemplo se rotula "Ejemplo" o "Vista previa" (principio 2).

### 11.10 Sí y no

**Sí:**
- **Sí** envolver cualquier superficie Dock en `.mundo-dock` y usar las clases `dock-*`.
- **Sí** usar cobalto lleno (`#0068f9`, hover `#024bb1`) para la única acción principal de cada
  grupo, en píldora de 48 px.
- **Sí** usar `dock-slate` para todo texto secundario.
- **Sí** separar superficies con borde hairline y, si hace falta profundidad, sombra de pluma.

**No:**
- **No** usar el dorado `#C5A880`, Oswald ni fondos oscuros dentro de la landing.
- **No** usar las clases `dock-*` fuera de `.mundo-dock`, ni cambiar `:root` para aclarar la app.
- **No** poner violeta en botones o enlaces.
- **No** usar degradados fuera del hero y del banner final.
- **No** usar `#777c86` ni grises más claros que `dock-slate` para texto legible.
- **No** usar el hairline como borde de un campo.

---

## 12. Mundo Panel "Dovetail": el panel del negocio y el super-admin

> **Estado (2026-10-16): preparado, sin aplicar.** Tokens, fuente, grilla, 6 componentes base y el helper
> del color del negocio están en el código (Sesión 1 de D-57, commits `d27e598`, `fd4a22f`, `ca4551f`,
> `5cbcf6c`). Ninguna pantalla los usa todavía: el dashboard se rediseña en la Sesión 2 y el super-admin
> en la Sesión 3. Referencia elegida por el usuario: estilo "Dovetail" (styles.refero.design).

### 12.1 Principios

- **Sala de control, no vitrina.** Lienzo casi negro, datos al frente, tipografía que se retira para que
  los números lean primero. Densidad compacta y constante.
- **Un solo color con intención.** El cornflower `#6798ff` marca foco, ítem activo, íconos destacados y
  barras de datos. Nunca rellena un botón ni un bloque de contenido.
- **Profundidad por tono, nunca por sombra.** `#0a0a0a` → `#141414` → `#1e1e1e` → `#313131`, separados por
  líneas de 1px. Cero sombras, cero degradados.
- **Instrumento:** radios de 8px (4px en etiquetas), etiquetas técnicas en mono, cifras tabulares.
- **El negocio se reconoce, no manda.** Su color aparece en tres lugares pequeños (§12.6); las acciones son
  siempre de la plataforma.

### 12.2 El contenedor `.panel-dovetail`

Los tokens viven en `.panel-dovetail` (`app/globals.css`), no en `:root`, igual que el mundo Dock vive en
`.mundo-dock`: la landing y el wizard no se contaminan. Las clases `pd-*` de Tailwind leen esas variables y
traen un **valor de respaldo** (`var(--pd-canvas, #0a0a0a)`), así que un componente montado fuera del
contenedor conserva sus colores. Dentro del contenedor, `h1`–`h3` usan Inter (la regla base de §4 fuerza
Oswald en los títulos de toda la app).

### 12.3 Colores

| Token | Clase | Valor | Uso |
|---|---|---|---|
| `--pd-canvas` | `pd-canvas` | `#0a0a0a` | Fondo de la página |
| `--pd-surface-1` | `pd-surface-1` | `#141414` | Sección o fila al pasar el mouse |
| `--pd-surface-2` | `pd-surface-2` | `#1e1e1e` | Tarjetas, indicadores |
| `--pd-surface-3` | `pd-surface-3` | `#313131` | Separadores finos, botón deshabilitado |
| `--pd-border-subtle` | `pd-border-subtle` | `#1e1e1e` | Bordes de tarjeta y tabla, grilla |
| `--pd-border-default` | `pd-border-default` | `#454545` | Botón secundario |
| `--pd-border-strong` | `pd-border-strong` | `#313131` | Valor de la referencia; **más oscuro que "default"**, no lo uses para destacar |
| `--pd-border-input` | `pd-border-input` | `#6b6b6b` | Borde de los campos (D-73) |
| `--pd-text-primary` | `pd-text-primary` | `#ffffff` | Texto principal |
| `--pd-text-secondary` | `pd-text-secondary` | `#a7a7a7` | Texto secundario, encabezados de tabla, ayudas |
| `--pd-text-disabled` | `pd-text-disabled` | `#7c7c7c` | Solo controles deshabilitados |
| `--pd-accent` | `pd-accent` | `#6798ff` | Foco, activo, íconos, barras de datos |
| `--pd-danger` | `pd-danger` | `#f87171` | Texto y borde de error |
| `--pd-danger-fill` | `pd-danger-fill` | `#7f1d1d` | Botón de acción destructiva |

**Contraste medido** (`scripts/test-panel-tokens.mts`, 12/12): texto principal 19,8:1; secundario 8,2:1
sobre el canvas, 7,7:1 sobre sección y 6,9:1 sobre tarjeta; error 7,2:1 y 6,0:1; blanco sobre el relleno de
peligro 10:1; acento (anillo de foco) 7,1:1 y 6,0:1; **borde de campo 3,72:1 sobre el canvas y 3,13:1 sobre
tarjeta**.

**Desvíos de la referencia, a propósito:**
- `--pd-border-input` es nuevo: el `#454545` de Dovetail da 2,1:1 sobre el canvas y no identifica un campo
  (WCAG 1.4.11 pide 3:1). **Esto cierra D-73 para el panel** cuando las pantallas adopten `PanelInput`.
- `--pd-danger` y `--pd-danger-fill` son nuevos: la referencia no tiene estados de error.
- El texto gris `#7c7c7c` da 4,0:1 sobre tarjeta: queda solo para deshabilitados, nunca para ayudas.

### 12.4 Tipografía

- **Inter** (400, 500, 600) para todo: `font-pd`. Ya la carga `app/layout.tsx` (`--font-inter`).
- **JetBrains Mono** (solo 400) para etiquetas técnicas, estados y códigos: `font-pd-mono`, mayúsculas,
  12px, tracking `0.85px`. Se carga con `next/font` (`--font-jetbrains-mono`), servida desde el sitio.
- **Oswald no se usa en el panel.**

| Rol | Tamaño / peso | Interlineado | Tracking |
|---|---|---|---|
| Indicador (valor) | 40 / 600 | 1 | `-0.84px` |
| Título de página | 24-40 / 600 | 1,2-1,33 | `-0.5px` a `-0.84px` |
| Título de tarjeta | 16 / 600 | 1,5 | `-0.19px` |
| Cuerpo, botones, campos | 14 / 400-500 | 1,5 | `-0.17px` |
| Encabezado de tabla | 12 / 500, mayúsculas | — | `0.5px` |
| Etiqueta mono | 12 / 400, mayúsculas | 1 | `0.85px` |

Mínimo 12px; nada por debajo de 400. Los montos y conteos usan `tabular-nums`.

### 12.5 Componentes base (`components/ui/panel/`)

| Componente | Qué es | Estados y accesibilidad |
|---|---|---|
| `PanelButton` | `primary` (blanco relleno), `secondary` (borde `#454545`), `ghost`, `danger` (`#7f1d1d`). Radio 8, 10/16 de relleno, 14/500 | Hover, activo, deshabilitado (`#313131`), `loading` (indicador + `aria-busy`, bloquea clics). Foco: anillo cornflower de 2px con separación |
| `PanelInput` | Etiqueta, campo y ayuda o error | Borde `pd-border-input`; error con `aria-invalid` y `aria-describedby`; deshabilitado en `surface-1` |
| `PanelCard` | Tarjeta `surface-2`, borde sutil, relleno 24 | Título (`h2` o `h3` según la página), descripción y acción a la derecha |
| `PanelEyebrow` | Etiqueta mono en gris | No reemplaza un título: un encabezado se sostiene solo |
| `PanelStat` | Ícono en acento, valor 40/600, etiqueta 14 | Sin elevación al pasar el mouse: es un instrumento, no un botón |
| `PanelTable` + `PanelTableRow` + `PanelTableCell` | Tabla con su propio scroll horizontal | El contenedor es enfocable y tiene nombre (`caption`): base de D-108 en el celular. Sin filas alternadas; fila al pasar el mouse en `surface-1`; columnas `numeric` a la derecha con cifras tabulares |

Revisados en una vitrina temporal a 1440 y 375 px: títulos en Inter, foco visible con teclado, tabla con
scroll propio sin desbordar la página.

### 12.6 El color del negocio dentro del panel

`colorPrimario` se usa **solo** en tres lugares: el avatar del negocio, la barra de 2px junto al ítem activo
del menú lateral y la insignia del nombre en el encabezado. **Nunca** como fondo de botón o tarjeta, texto,
ícono ni borde: las acciones son cornflower o blancas.

`lib/panel-tenant.ts` lo prepara (decisión del usuario, 2026-10-16, opción B):

- `colorTenantPanel(color)`: el color tal cual si contrasta ≥ 3:1 con la tarjeta (`#1e1e1e`); si no, **el
  mismo tono aclarado** con blanco, en pasos de 2 %, hasta llegar a 3:1. Nulo o inválido → cornflower.
  Ejemplo real: el rojo de Zebulum `#a80000` (2,11:1) se muestra `#bd3d3d` (3,09:1) y sigue rojo.
- `colorTenantTextoSobre(color)`: blanco o negro, el de más contraste, para la inicial del avatar o el texto
  de la insignia (≥ 4,5:1 siempre).

Probado en `scripts/test-color-tenant-panel.mts` (18/18) con un barrido de 4.096 colores.

### 12.7 La grilla de fondo

`.panel-grid-bg` (en el contenedor raíz del panel): líneas de 1px en `--pd-border-subtle` cada 48px sobre el
canvas. Apenas visible a propósito: da estructura de plano y **nunca lleva contenido** ni compite con él. Si
en una pantalla densa molesta, se quita de esa pantalla, no se aclara la línea.

### 12.8 Sí y no

- **Sí** envolver cada pantalla del panel en `.panel-dovetail` (y `.panel-grid-bg` en la raíz).
- **Sí** usar los componentes de `components/ui/panel/` antes que los de shadcn (`components/ui/*`), que
  siguen en el tema oscuro y dorado.
- **Sí** botón primario blanco y secundario con borde; uno solo primario por vista.
- **No** rellenar nada con cornflower, ni usarlo de color de texto largo.
- **No** sombras, degradados ni radios de píldora.
- **No** `#7c7c7c` para texto que hay que leer; **no** `#454545` como borde de un campo.
- **No** el color del negocio fuera de los tres lugares de §12.6.

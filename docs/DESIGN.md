# DESIGN.md — Sistema de diseño de Citas Rápidas

> **Estado:** Fase A de D-57 aprobada en concepto el 2026-10-13. Tokens definidos; su adopción
> en todas las pantallas es la Fase C.
> **Decidido por el usuario:** solo modo oscuro · dorado `#C5A880` · Oswald + Inter.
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
5. **El estado no se comunica solo con color.** Activo, error o aviso llevan además texto o ícono.
6. ⏳ Principios visuales del mockup de D-56 (jerarquía, composición, tono).

## 2. Modo de color

**Solo oscuro** (decidido). `<html class="dark">` y un único tema en `:root`.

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
| `brand` | `#C5A880` | Color de Citas Rápidas: panel, login, landing de la plataforma. 7,5 : 1 sobre `surface-3` |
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
- **Pendiente de decisión:** el borde de los inputs (`--input`, gris 18 %) tiene 1,4 : 1 contra
  el fondo; WCAG 1.4.11 pide 3 : 1 para el borde de un control. Llegar a 3 : 1 requiere gris
  ~40 %, que cambia visiblemente todos los formularios. Se decide con el mockup.
- Todo lo que se puede hacer con el mouse se puede hacer con teclado, en orden lógico.
- Los colores de negocio elegidos por el dueño se validan contra el fondo antes de guardarse (D-58).

## 10. Deuda de adopción (Fase C, bloque 3)

- 59 colores escritos a mano en 19 archivos (`booking-wizard.tsx` concentra 20).
- Alias `gold` e `ink` en `tailwind.config.ts`: eliminar al terminar el reemplazo.
- Estilos de `react-big-calendar` en `globals.css` con colores fijos.
- Color del negocio aplicado con `style` en línea en cada elemento (pasa a `--tenant` en D-58).
- Estados (éxito, aviso, error) resueltos con colores de Tailwind sueltos en cada pantalla.

# Test de Wompi: ¿se puede reusar la `reference` del checkout?

> Plan de prueba para cerrar **D-88**. Se ejecuta **en sandbox, con el usuario presente**; este
> documento no se ejecuta solo. Ningún paso usa llaves ni datos reales: las llaves van en `.env`
> (nunca en este archivo) y el dinero de sandbox no es real.

---

## 1. Contexto

**Pregunta:** si se reabre la URL de un checkout de Wompi (otra pestaña, historial del navegador),
¿Wompi acepta otra transacción con la misma `reference` y cobra de nuevo, o la rechaza?

**Por qué importa:** si Wompi cobra dos veces la misma `reference`, el dueño del negocio paga dos
veces pero recibe los días una sola vez (ver §4). Es dinero cobrado sin servicio: reclamo seguro.

**Qué hace hoy el código (verificado el 2026-10-14):**

- `POST /api/wompi/checkout` genera una `reference` nueva en cada intento (`sub_` + UUID) y crea
  una `Suscripcion` en estado `pendiente` con esa `wompiReference` (`@unique`). El panel nunca
  reusa una `reference` a propósito; el único reuso posible es reabrir la **misma URL**.
- El webhook (`/api/wompi/webhook`) llama a `aplicarTransaccionWompi()` (`lib/suscripciones.ts`):
  - Busca la `Suscripcion` por `tx.reference`.
  - Guarda un `Pago` por transacción. Idempotencia: `wompiEventId = "<tx.id>:<tx.status>"`
    (`@unique`). Un evento repetido de la **misma** transacción se ignora ("duplicado"); una
    **segunda transacción** con la misma `reference` tiene otro `tx.id` y sí se guarda.
  - `Pago.referencia` guarda **el id de la transacción** (`tx.id`), **no** la `reference` del
    checkout. Para encontrar los pagos de una `reference` hay que pasar por `Suscripcion` (ver §3.3).
  - Si la transacción es APPROVED y la suscripción está `pendiente`: la activa y extiende el
    vencimiento del negocio (`calcularPeriodoRenovacion`: +`duracionDias` sobre el vencimiento
    vigente, o desde hoy si ya venció).
  - Si la suscripción **ya está `activa`**: guarda el `Pago` y devuelve `"registrado"` **sin
    extender nada**.

**Documentación de Wompi (Widget & Checkout Web, leída el 2026-10-14):** la referencia debe ser
única y "no podrás reutilizar una referencia que ya exista", pero no dice qué pasa si se reabre una
URL de checkout con una referencia ya usada. Por eso hace falta la prueba.

---

## 2. Preparación

**Dónde probar (decidir antes de empezar):**

- **Opción A — Negocio de prueba (recomendada).** Crear desde el super-admin un negocio
  `test-wompi-ref` con su admin. Así ningún pago de prueba mueve el vencimiento de un negocio real
  y el borrado posterior es completo.
- **Opción B — Zebulum (`Zebulum-Barber`, cuenta `admin@zebulum.com`).** Fue el negocio de las
  pruebas anteriores de Wompi. Cada pago aprobado extiende su vencimiento real (hoy 20/01/2028 por
  esas pruebas; D-76): el rollback de §5 es obligatorio.

**Checklist:**

- [ ] `npm run dev` corriendo y su terminal visible.
- [ ] Túnel https activo (ngrok). **Encenderlo solo para esta prueba y apagarlo al terminar**
      (D-114: con el túnel abierto, el servidor de desarrollo en Windows queda expuesto).
- [ ] `NEXTAUTH_URL` y `NEXT_PUBLIC_APP_URL` apuntando a la URL del túnel (D-100); entrar a la app
      **por la URL del túnel**, no por `localhost`.
- [ ] `.env` con llaves de **sandbox** (prefijos `pub_test_` / `prv_test_` / `test_…`) y
      `WOMPI_ENV=sandbox`. La app se niega a crear el checkout si no coinciden.
- [ ] En el panel de Wompi (sandbox) → URL de eventos: `<túnel>/api/wompi/webhook`.
- [ ] UI de ngrok abierta (`http://localhost:4040`) para ver cada POST del webhook.
- [ ] Supabase abierto en el SQL editor con las consultas de §3.3 listas.
- [ ] **Anotar el vencimiento actual** del negocio elegido (consulta de §3.3) antes de pagar nada.
- [ ] El checkout tiene límite de 10 intentos por hora por negocio: no abrir checkouts de más.

**Duración estimada:** 20-30 min.

---

## 3. Procedimiento

Hay dos escenarios. El A es el de D-88 (reabrir después de pagar); el B cubre dos pestañas
abiertas a la vez. Correr primero el A.

### 3.1 Escenario A — Reabrir la URL después de un pago aprobado

1. Entrar al panel del negocio elegido y abrir `/configuracion/suscripcion`.
2. Tocar **"Renovar por adelantado"** (o "Pagar suscripción" si está vencido) **una sola vez**.
3. Antes de pagar, **copiar la URL completa del checkout** de la barra de direcciones (empieza con
   `https://checkout.wompi.co/p/?public-key=…&reference=sub_…`). Anotar la `reference`.
4. Pagar con **Nequi `3991111111`** (aprobada en sandbox). Esperar la página de resultado.
5. Verificar con §3.3 que llegó el webhook, se creó 1 `Pago` APPROVED y el vencimiento avanzó
   `duracionDias` (30).
6. Pegar la URL copiada en el paso 3 en una pestaña nueva e intentar pagar otra vez con Nequi
   `3991111111`.
7. Anotar exactamente qué muestra Wompi (rechazo, error de referencia, o pago aprobado) y repetir
   las consultas de §3.3.

### 3.2 Escenario B — Dos pestañas abiertas antes de pagar

> **Lo que se prueba es la misma `reference`:** las dos pestañas abren la **misma URL** (paso 2).
> Tocar el botón dos veces generaría dos `reference` distintas, y ese caso ya funciona: cada pago
> suma su período (D-77, cubierto por `test-wompi-suscripcion.mts`).

1. Tocar **"Renovar por adelantado"** una vez y copiar la URL del checkout **sin pagar**.
2. Abrir la misma URL en una segunda pestaña.
3. Pagar en la primera pestaña con Nequi `3991111111`.
4. Pagar en la segunda pestaña con Nequi `3991111111`.
5. Anotar qué muestra Wompi en cada pestaña y repetir las consultas de §3.3.

### 3.3 Qué mirar

- **Terminal de `npm run dev` y UI de ngrok:** cuántos `POST /api/wompi/webhook` llegaron y con qué
  código respondieron (200 esperado).
- **Consultas de solo lectura en Supabase** (reemplazar `<slug>` y `<reference>`):

```sql
-- Vencimiento del negocio (anotarlo ANTES de la prueba y después de cada pago)
SELECT slug, "estadoSuscripcion", "fechaVencimiento"
FROM "Negocio" WHERE slug = '<slug>';

-- La suscripción de la reference probada
SELECT id, estado, "wompiTransactionId", "fechaInicio", "fechaFin", "createdAt"
FROM "Suscripcion" WHERE "wompiReference" = '<reference>';

-- Pagos de esa reference (Pago.referencia es el id de la transacción, no la reference)
SELECT p.id, p.estado, p.monto, p.referencia AS transaccion_wompi, p."wompiEventId", p."createdAt"
FROM "Pago" p
JOIN "Suscripcion" s ON s.id = p."suscripcionId"
WHERE s."wompiReference" = '<reference>'
ORDER BY p."createdAt";
```

---

## 4. Resultados posibles y qué significan

| Resultado | Qué se ve | Significado | Acción |
|---|---|---|---|
| **Wompi rechaza el segundo pago** | Error en el checkout; 1 transacción, 1 `Pago` APPROVED, vencimiento +30 | ✅ Wompi no permite reusar la `reference` | D-88 → resuelta. Ningún cambio de código |
| **Wompi cobra dos veces** | 2 transacciones APPROVED; 2 `Pago` APPROVED (distinto `tx.id`); vencimiento +30 **una sola vez** | 🔴 Es lo que hace el código actual ante un doble cobro: el segundo pago se guarda pero no da días. El dueño paga sin recibir servicio | Decisión de producto (toca `lib/suscripciones.ts`, límite duro): extender también con el segundo pago, o marcarlo para reembolso y avisar. Además, advertencia en la UI ("ya tienes un pago en curso") |
| **Wompi cobra dos veces y llega 1 solo `Pago`** | 2 transacciones en el panel de Wompi, 1 fila en `Pago` | 🔴 Pago huérfano: un webhook no llegó o falló | Revisar la UI de ngrok y la terminal; si el webhook respondió error, investigar. Wompi reintenta los eventos: esperar unos minutos antes de concluir |
| **Wompi cobra dos veces y el vencimiento avanza +60** | 2 `Pago`, +60 días | No debería ocurrir con el código actual (la segunda transacción encuentra la suscripción `activa`) | Si pasa, es un bug: revisar el candado de `renovacion:<negocioId>` (D-77) |

> Nota: un cobro duplicado **no** se vería como un error del webhook. Con el código actual el
> segundo pago responde 200 y queda guardado; el problema solo se ve comparando pagos y días.

---

## 5. Plan de rollback

Todo es sandbox: no hay dinero real que devolver. Lo que hay que deshacer son los cambios en la
base. **Con el usuario presente, con lectura previa y, si es Zebulum, con `pg_dump` específico antes
(ver `docs/DEPLOY-PLAN.md` §5).**

**Opción A (negocio de prueba):** borrar el negocio de prueba completo al terminar (citas, usuarios
y negocio, como hace `scripts/seed-demo.mts borrar`). No hace falta tocar fechas.

**Opción B (Zebulum):** restaurar el vencimiento **al valor exacto anotado antes de la prueba** (no
restar días a ojo: depende de cuántos pagos se aplicaron).

```sql
-- 1. Ver el estado actual
SELECT slug, "fechaVencimiento", "suscripcionActivaId" FROM "Negocio" WHERE slug = 'Zebulum-Barber';

-- 2. Restaurar el vencimiento anotado en la preparación (requiere OK explícito del usuario)
UPDATE "Negocio"
SET "fechaVencimiento" = '<fecha anotada antes de la prueba>'
WHERE slug = 'Zebulum-Barber';
```

Los `Pago` y `Suscripcion` de prueba conviene **conservarlos** hasta documentar el resultado: son la
evidencia. Borrarlos después, si no aportan, con la consulta de §3.3 para identificarlos y con el
mismo `pg_dump` previo. `suscripcionActivaId` del negocio puede apuntar a la suscripción de la
prueba: si se borra esa suscripción, devolverlo a la anterior.

---

## 6. Cómo documentar el resultado

Al terminar, actualizar **D-88** en `docs/DEUDAS.md` con lo observado (capturas o texto exacto del
error de Wompi, cantidad de transacciones, de `Pago` y días aplicados):

- **Wompi rechaza** → D-88 ✅ Resuelta. Revisar si D-75 (suscripciones `pendiente` huérfanas) cambia.
- **Wompi cobra dos veces** → D-88 sigue abierta con el fix propuesto y la decisión de producto
  pendiente (extender o reembolsar), más la advertencia en la UI como deuda aparte.
- **Webhook perdido o +60** → registrar el bug con la evidencia antes de arreglar nada.

Agregar la entrada al `CHANGELOG.md` y apagar el túnel de ngrok.

---

## 7. Recomendaciones previas

- **Sandbox:** las transacciones no mueven dinero real; no hay riesgo financiero.
- **No cambiar `WOMPI_ENV` ni las llaves** durante la prueba (límite duro).
- **Apagar ngrok al terminar** (D-114).
- Si se usa Zebulum: la limpieza de sus datos de prueba sigue el procedimiento de
  `docs/DEPLOY-PLAN.md` §5, nunca en automático.

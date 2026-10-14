# Próxima sesión — Prompt de apertura

> Preparado al cierre de la sesión del 2026-10-14. Copiá el bloque de abajo al inicio de la próxima
> conversación con el agente. Si el estado cambió (commits, deudas, decisiones), actualizá antes la
> sección "Contexto".

---

## Onboarding obligatorio

Leé, en orden:

1. `CLAUDE.md`
2. `docs/HANDOFF.md` (estado al 2026-10-14)
3. `docs/DEUDAS.md` §2 + las 🔴 Críticas y 🟠 Altas abiertas
4. `docs/DEPLOY-PLAN.md`
5. `docs/TEST-WOMPI-REFERENCE.md`
6. `docs/STORAGE-OPTIONS.md`
7. Las últimas 5 entradas de `CHANGELOG.md`

Confirmame que leíste y esperá mi "arrancá".

## Contexto

- Fase pre-deploy. Wompi funciona de punta a punta en sandbox.
- Deudas: 119 registros · 61 abiertas · 1 crítica (**D-114**: Next 14.2.35 sin parches de
  seguridad, mitigación activa) · 5 altas (D-15, D-47, D-56, D-59, D-100).
- Pruebas: 13/13 en verde en la última corrida (`docs/HANDOFF.md` §2).
- Pendientes: decisiones de negocio (hosting, dominio, Supabase Pro, Zebulum, fecha de Next 15),
  2 sesiones conjuntas (sandbox de Wompi, abogado) y sesiones técnicas (Next 15, storage, pre-deploy).
- Diffs propuestos sin aplicar (requieren mi OK): `docs/HANDOFF.md` §4.1 (D-117, D-119, D-88).

## Decisión de la sesión

Elegí una:

- **(A) Prueba de Wompi en sandbox (D-88)** → requiere que yo esté presente para pagar con Nequi
  `3991111111`. Decidir antes: negocio de prueba (recomendado) o Zebulum.
- **(B) Migración a Next 15.5.24+ (D-114)** → 4-8 h, riesgo real de romper; las pruebas automáticas
  son la red. Revisar NextAuth 4 y `next/og` (D-116).
- **(C) Storage externo (D-15)** → 3-4 h, Supabase Storage; agregar el host exacto en
  `next.config.mjs` (D-101).
- **(D) Pre-deploy** → D-91, D-92, D-100 (dependen del hosting), D-118 (guardia de pruebas) y D-119
  (timeout del pago, límite duro).

## Reglas

- Un commit por fix; `tsc --noEmit` entre cada uno; prueba antes del commit.
- Si tocás un archivo del límite duro (`docs/HANDOFF.md` §3) → PARÁ, prepará el diff y preguntá.
- No avances sin mi OK por commit, salvo que indique modo autónomo por fases.
- Nunca `git push`. Nunca leer valores del `.env`. ngrok apagado salvo durante la prueba de Wompi.
- Cortes del pooler de Supabase: protocolo de `docs/DEUDAS.md` §6.8.

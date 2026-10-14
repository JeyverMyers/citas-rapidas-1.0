# Opciones de storage externo (D-15) y optimizador de imágenes (D-101)

> **Estado:** evaluación, **sin implementar**. Escrito el 2026-10-14 (Fase 9).
> **Decisión pendiente del usuario:** qué storage usar. La implementación va en una sesión dedicada.
> **Precios:** tomados de la documentación de cada proveedor y de comparadores, en octubre de 2026.
> Varios comparadores no coinciden entre sí; **verificar en la página oficial el día de la
> decisión**. Las cifras marcadas con "(a verificar)" no se pudieron confirmar en la fuente oficial.

---

## 1. Situación actual (verificada en el código y en la DB)

### 1.1 Cómo se suben archivos hoy

- **Cliente:** `components/image-uploader.tsx` valida JPG, PNG o WebP y hasta 2 MB, y manda un
  `FormData` (`file`, `type`) a `POST /api/upload`. Lo usan `components/dashboard/config-form.tsx`
  (logo del negocio) y `components/dashboard/profesionales-crud.tsx` (foto del profesional).
- **Servidor:** `app/api/upload/route.ts` exige sesión y acceso al negocio, vuelve a validar tipo y
  tamaño, y escribe el archivo en `public/uploads/<type>-<negocioId>-<uuid>.<ext>` con
  `fs.writeFile`. Devuelve `{ url: "/uploads/<archivo>" }`.
- **Problema (D-15):** en un hosting serverless (Vercel) el disco del proyecto es de solo lectura
  o efímero: las subidas fallan o se pierden en el siguiente deploy.
- **De paso:** el tipo se decide por el `Content-Type` que declara el navegador (D-94) y una imagen
  reemplazada nunca se borra.

### 1.2 Dónde se guardan las URLs

| Campo | Filas | De dónde salen hoy |
|---|---|---|
| `Negocio.logoUrl` | 2 negocios | 1 enlace directo a una miniatura de Bing (`tse2.mm.bing.net`, Zebulum) y 1 vacío |
| `Profesional.fotoUrl` | 3 profesionales | 1 en `/uploads/`, 2 de `i.pravatar.cc` (avatares de relleno) |

- **Respaldo cuando no hay foto:** `app/(public)/c/[slug]/page.tsx` y
  `components/booking/booking-wizard.tsx` piden un avatar a `ui-avatars.com` con el nombre del
  profesional (D-103).
- **Dónde se muestran:** con `next/image` en `/c/<slug>`, el wizard, `/negocios` y el
  `ImageUploader`. Por eso todos esos dominios tienen que estar permitidos en
  `images.remotePatterns`, que hoy acepta cualquiera (D-101).

### 1.3 Archivos en `public/uploads/`

3 archivos, 2 MB en total: `.gitkeep`, 1 logo y 1 foto de profesional (prefijo `barbero-`, de
antes del cambio de nombres). La carpeta está en `.gitignore` salvo el `.gitkeep`. **Solo 1 de
esos archivos está referenciado en la DB** (la foto en `/uploads/`); el logo no lo usa ningún
negocio.

### 1.4 Volumen esperado

Imágenes de hasta 2 MB: un logo por negocio y una foto por profesional. Con 100 negocios de
3 profesionales serían unas 400 imágenes, menos de 1 GB. **Cualquier plan gratuito de la tabla
cubre ese volumen**; lo que diferencia a las opciones es la integración y la operación, no el costo.

---

## 2. Comparación

| Criterio | Cloudinary | Cloudflare R2 | Supabase Storage | AWS S3 |
|---|---|---|---|---|
| **Plan gratuito** | 25 créditos/mes (1 crédito ≈ 1 GB de almacenamiento, 1 GB de tráfico o 1.000 transformaciones), sin tarjeta | 10 GB, 1 M escrituras y 10 M lecturas al mes; **tráfico de salida gratis** | Incluido en el proyecto: 500 MB y 5 GB de tráfico en el plan gratuito; el plan gratuito pausa proyectos inactivos | Desde julio de 2025, créditos para cuentas nuevas en lugar del plan de 12 meses (a verificar) |
| **Costo a escala** | Planes pagos desde unos USD 89–99/mes (a verificar); caro si se pasa del gratuito | USD 0,015 por GB-mes; escrituras USD 4,50 y lecturas USD 0,36 por millón; salida gratis | Incluido en Pro (USD 25/mes, que igual se recomienda para la DB): 100 GB; excedente ≈ USD 0,021 por GB-mes y ≈ USD 0,09 por GB de salida (a verificar) | USD 0,023 por GB-mes; salida ≈ USD 0,09 por GB pasado el gratuito |
| **Integración con este proyecto** | API REST con firma SHA-1 (sin SDK) o SDK; además redimensiona y convierte formatos | API compatible con S3: firmar las peticiones a mano o instalar `@aws-sdk/client-s3` | **API REST con `fetch` y la llave de servicio, sin dependencias nuevas**; URL pública estable por archivo | Igual que R2 (SDK o firma SigV4) |
| **Cuentas y llaves nuevas** | Cuenta nueva + 3 llaves | Cuenta de Cloudflare + llaves de R2 + dominio público del bucket | **Ninguna cuenta nueva**: 2 variables (`SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`) del mismo proyecto | Cuenta de AWS + usuario IAM + política del bucket |
| **Curva de aprendizaje** | Media (conceptos propios: transformaciones, créditos) | Media (S3, CORS, dominio público) | **Baja** (mismo panel que la DB) | Alta (IAM, políticas, regiones) |
| **Migración desde `public/uploads/`** | Subir 1 archivo y actualizar 1 URL | Igual | Igual | Igual |
| **Ventajas aquí** | Transformaciones (recorte, WebP/AVIF) sin pasar por el optimizador de Next | Sin costo de salida; muy barato a escala | Un solo proveedor, un solo panel y una sola factura; sin dependencias nuevas; bucket público con URL estable; misma región que la DB | Estándar de la industria |
| **Desventajas aquí** | Proveedor y facturación extra; su plan gratuito se agota rápido si se usan transformaciones | Proveedor extra y una dependencia (SDK) o código de firma propio | Si se separa producción (DEPLOY-PLAN §3.3), cada proyecto tiene su bucket; la llave de servicio da acceso total al proyecto (solo servidor) | Lo más complejo de operar; exagerado para este volumen |

---

## 3. Recomendación: Supabase Storage

**Por qué:**

1. **Cero dependencias y cero cuentas nuevas.** Se sube con `fetch` a la API REST de Storage
   (`POST /storage/v1/object/<bucket>/<ruta>`) usando la llave de servicio, solo desde el
   servidor. `npm install` es límite duro; esta opción no lo necesita.
2. **Mismo proveedor que la DB:** un panel, una región (`us-east-1`), una factura. El plan Pro que
   ya se recomienda para producción (DEPLOY-PLAN §3.3) incluye el almacenamiento que hace falta.
3. **El volumen es chico** (menos de 1 GB en el horizonte visible): el costo no decide; la
   simplicidad sí.
4. **URL pública estable** por archivo, con un único dominio para permitir en `remotePatterns`.

**Costo de migración (estimado):**

| Tarea | Esfuerzo |
|---|---|
| Crear el bucket público `media` en el proyecto (de producción y de desarrollo) | 15 min, usuario en el panel |
| `app/api/upload/route.ts`: subir con `fetch` en lugar de `writeFile`; ruta `<negocioId>/<type>-<uuid>.<ext>`; comprobar los primeros bytes del archivo (D-94) | 1–1,5 h |
| Variables `SUPABASE_URL` y `SUPABASE_SERVICE_ROLE_KEY` (servidor) en `.env.example`, README y el hosting | 15 min (`.env` lo edita el usuario) |
| `next.config.mjs` acotado (sección 4) | 15 min |
| Script de una sola vez: subir la foto de `/uploads/`, re-subir el logo de Zebulum (hoy un enlace a Bing) y actualizar las URLs (escritura en datos reales, con OK) | 30–45 min |
| D-103: avatar de iniciales local en lugar de `ui-avatars.com` (opcional, pero saca un dominio de la lista) | 30–45 min |
| Verificación: subir logo y foto, verlos en `/c/<slug>`, el wizard y `/negocios` | 30 min |
| **Total** | **unas 3–4 horas**, en una sesión |

**Riesgo de caída:** bajo. Se puede hacer antes del deploy; las URLs viejas siguen funcionando en
desarrollo hasta que el script las actualice. La única URL rota posible es la foto que hoy está en
`/uploads/`, y el script la migra.

**Mantenimiento:** bajo. Pendiente aparte: borrar del bucket la imagen anterior cuando se
reemplaza (hoy tampoco se hace en disco).

**Bloqueantes y dependencias:**

- Decidir si se separa el proyecto de producción (DEPLOY-PLAN §3.3): define en qué proyecto se
  crea el bucket definitivo. No impide implementar ya en el de desarrollo.
- El usuario agrega la llave de servicio al `.env` y al hosting; el agente no la ve.
- **La llave de servicio nunca va en una variable `NEXT_PUBLIC_*`**: da acceso total al proyecto.

**Alternativa si se prefiere otro proveedor:** Cloudflare R2, por el tráfico de salida gratis. A
cambio, una dependencia nueva (`@aws-sdk/client-s3`, con OK) o código de firma propio, y una cuenta
más que operar.

---

## 4. D-101: `next.config.mjs` propuesto (NO aplicado)

Con Supabase Storage. El dominio sale de `SUPABASE_URL`, así funciona igual con proyectos distintos
para desarrollo y producción:

```js
/** @type {import('next').NextConfig} */

// D-101: solo los dominios de los que realmente se sirven imágenes.
const supabaseHost = process.env.SUPABASE_URL ? new URL(process.env.SUPABASE_URL).hostname : null;

const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      // Logos y fotos subidos (bucket público de Supabase Storage).
      ...(supabaseHost
        ? [{ protocol: "https", hostname: supabaseHost, pathname: "/storage/v1/object/public/**" }]
        : []),
      // Avatar de respaldo; se quita cuando se resuelva D-103.
      { protocol: "https", hostname: "ui-avatars.com", pathname: "/api/**" },
    ],
  },
};

export default nextConfig;
```

**Qué cambia respecto de hoy:**

- Se quitan `hostname: "**"` y todo `http`.
- Las imágenes de `/uploads/` (rutas locales) no necesitan estar en la lista.
- **Antes de aplicar:** migrar el logo de Zebulum (`tse2.mm.bing.net`) y las 2 fotos de
  `i.pravatar.cc`; si no, dejan de verse. Alternativa transitoria: agregar esos dos dominios a la
  lista y quitarlos después de la migración.
- Si `SUPABASE_URL` falta en el build, la lista queda sin el storage y las imágenes subidas no se
  optimizan (fallan); conviene que el build avise. Detalle de la implementación.

**Si se elige otro proveedor:** reemplazar la primera entrada por su dominio público (por ejemplo,
`res.cloudinary.com` con `pathname: "/<cloud-name>/**"`, o el dominio público del bucket de R2).

---

## 5. Fuentes

- Supabase: [makerkit.dev — Supabase pricing](https://makerkit.dev/blog/saas/supabase-pricing),
  [activepieces — Supabase pricing](https://www.activepieces.com/blog/supabase-pricing-free-tier-limits-pro-costs-egress.md)
  (comparadores; la página oficial no se pudo leer).
- Cloudflare R2: [developers.cloudflare.com/r2/pricing](https://developers.cloudflare.com/r2/pricing).
- Cloudinary: [cloudinary.com/documentation/billing_and_plans](https://cloudinary.com/documentation/billing_and_plans),
  [costbench — Cloudinary](https://costbench.com/software/digital-asset-management/cloudinary/).
- AWS S3: [upstash — AWS S3 pricing 2026](https://upstash.com/blog/aws-s3-pricing-explained-2026),
  [cloudian — S3 pricing](https://cloudian.com/blog/5-components-of-aws-s3-storage-pricing/).

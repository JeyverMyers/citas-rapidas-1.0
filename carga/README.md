# Prueba de carga (k6)

Simula muchos clientes reservando a la vez para ver cómo responde Citas Rápidas.
Herramienta: [k6](https://github.com/grafana/k6) de Grafana Labs (código abierto).

**Solo contra el servidor local con la base de DESARROLLO.** Nunca contra producción:
crea cientos de citas y Vercel/Supabase lo tomarían como abuso.

## Qué simula

- **Clientes** (`clientes`): cada usuario virtual abre la página del negocio, consulta
  horarios de un día de los próximos 30, piensa unos segundos y reserva. Cada uno llega
  desde una IP distinta. La carga sube por etapas hasta `PICO` usuarios simultáneos.
- **Atacante** (`atacante`): una sola IP intenta 40 reservas seguidas. El límite de 30 por
  hora por IP debe frenarla con `429`.

Un `409` en una reserva **no es un error**: dos clientes eligieron la misma hora y el
sistema dejó pasar solo a uno (D-01).

## Cómo correrla

```powershell
npm run build
npm start                                   # en otra terminal, servidor de producción local
npx tsx scripts/carga-negocio.mts crear carga/negocio.json
k6 run -e NEGOCIO_JSON=negocio.json -e PICO=100 --summary-export carga/resultado.json carga/flujo-cliente.js
npx tsx scripts/carga-negocio.mts borrar    # borra el negocio y sus citas de prueba
```

`NEGOCIO_JSON` se lee relativo a `carga/`. Los archivos `negocio.json` y `resultado*.json`
no se suben al repositorio.

// flujo-cliente.js — Prueba de carga con k6 (https://github.com/grafana/k6).
// Simula clientes reales: abren la página del negocio, consultan horarios, piensan unos
// segundos y reservan. Cada usuario virtual llega desde una IP distinta (x-forwarded-for),
// como en la vida real. Un escenario aparte imita a un atacante desde UNA sola IP para
// comprobar que el límite de reservas lo frena.
//
// SOLO contra el servidor local apuntando a la base de DESARROLLO. Nunca contra producción.
// Uso: ver carga/README.md
import http from "k6/http";
import { check, sleep } from "k6";
import { Counter, Trend } from "k6/metrics";

const BASE = __ENV.BASE_URL || "http://localhost:3000";
const NEGOCIO = JSON.parse(open(__ENV.NEGOCIO_JSON));
const PICO = Number(__ENV.PICO || 100); // usuarios simultáneos en el pico
// IP fija del atacante, distinta en cada corrida para no heredar el contador de la anterior.
const IP_ATACANTE = `192.168.${Math.floor(Math.random() * 250)}.${Math.floor(Math.random() * 250)}`;

const reservasOk = new Counter("reservas_ok");
const reservasChoque = new Counter("reservas_hora_ya_tomada"); // 409: otro cliente la ganó (correcto)
const reservasError = new Counter("reservas_error");
const bloqueosAtacante = new Counter("atacante_bloqueado_429");
const tPagina = new Trend("t_pagina_negocio", true);
const tHorarios = new Trend("t_consulta_horarios", true);
const tReserva = new Trend("t_reserva", true);

export const options = {
  scenarios: {
    clientes: {
      executor: "ramping-vus",
      exec: "cliente",
      startVUs: 0,
      stages: [
        { duration: "30s", target: Math.max(1, Math.round(PICO * 0.1)) }, // mañana tranquila
        { duration: "1m", target: Math.round(PICO * 0.5) }, // va llegando gente
        { duration: "1m", target: PICO }, // hora pico
        { duration: "1m", target: PICO }, // se sostiene
        { duration: "30s", target: 0 }, // baja
      ],
    },
    atacante: {
      executor: "per-vu-iterations",
      exec: "atacante",
      vus: 1,
      iterations: 40,
      startTime: "1m",
    },
  },
  thresholds: {
    t_pagina_negocio: ["p(95)<2000"],
    t_consulta_horarios: ["p(95)<2000"],
    t_reserva: ["p(95)<3000"],
    reservas_error: ["count<10"],
  },
};

// Una IP distinta por usuario virtual (rango privado 10.x.x.x).
const ipDe = (n) => `10.${(n >> 16) & 255}.${(n >> 8) & 255}.${n & 255}`;
const dentroDeDias = (n) => new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);
const azar = (arr) => arr[Math.floor(Math.random() * arr.length)];

export function cliente() {
  const headers = { "x-forwarded-for": ipDe(__VU * 1000 + (__ITER % 1000)) };

  // 1. Abre la página del negocio.
  const pagina = http.get(`${BASE}/c/${NEGOCIO.slug}`, { headers, tags: { paso: "pagina" } });
  tPagina.add(pagina.timings.duration);
  check(pagina, { "página 200": (r) => r.status === 200 });
  sleep(1 + Math.random() * 2);

  // 2. Elige servicio y día (próximos 30 días) y consulta horarios con "cualquier profesional".
  const servicioId = azar(NEGOCIO.servicios);
  const fecha = dentroDeDias(1 + Math.floor(Math.random() * 30));
  const q = `negocioId=${NEGOCIO.negocioId}&servicioId=${servicioId}&fecha=${fecha}&profesionalId=any`;
  const disp = http.get(`${BASE}/api/disponibilidad?${q}`, { headers, tags: { paso: "horarios" } });
  tHorarios.add(disp.timings.duration);
  check(disp, { "horarios 200": (r) => r.status === 200 });
  const cuerpo = disp.status === 200 ? disp.json() : null;
  const slots = (cuerpo && cuerpo.slots) || [];
  if (!slots.length || !cuerpo.profesionalId) return;
  sleep(2 + Math.random() * 3); // llena sus datos (el anti-spam exige ≥ 2 s)

  // 3. Reserva.
  const slot = azar(slots);
  const res = http.post(
    `${BASE}/api/citas`,
    JSON.stringify({
      negocioId: NEGOCIO.negocioId,
      servicioId,
      profesionalId: cuerpo.profesionalId,
      fecha,
      horaInicio: slot.horaInicio || slot,
      nombre: `Cliente carga ${__VU}-${__ITER}`,
      telefono: `300${String(__VU * 10000 + __ITER).padStart(7, "0")}`,
      aceptaDatos: true,
      iniciadoEn: Date.now() - 4000,
    }),
    { headers: { ...headers, "Content-Type": "application/json" }, tags: { paso: "reserva" } },
  );
  tReserva.add(res.timings.duration);
  if (res.status === 200 || res.status === 201) reservasOk.add(1);
  else if (res.status === 409) reservasChoque.add(1);
  else reservasError.add(1);
  sleep(1);
}

// Un solo origen intentando 40 reservas seguidas: el límite (30 por hora por IP) debe frenarlo.
export function atacante() {
  const res = http.post(
    `${BASE}/api/citas`,
    JSON.stringify({
      negocioId: NEGOCIO.negocioId,
      servicioId: NEGOCIO.servicios[0],
      fecha: dentroDeDias(60),
      horaInicio: "10:00",
      nombre: "Atacante",
      telefono: "3009999999",
      aceptaDatos: true,
      iniciadoEn: Date.now() - 4000,
    }),
    { headers: { "x-forwarded-for": IP_ATACANTE, "Content-Type": "application/json" }, tags: { paso: "atacante" } },
  );
  if (res.status === 429) bloqueosAtacante.add(1);
}

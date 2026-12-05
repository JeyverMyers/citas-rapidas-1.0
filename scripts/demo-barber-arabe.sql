-- demo-barber-arabe.sql — Datos de demostración para la presentación SENA (clientes y citas ficticios).
-- Se puede correr varias veces: borra los clientes demo (teléfonos 30099900xx) y sus citas, y los
-- vuelve a crear con fechas relativas al día en que se corre (hora de Bogotá).
-- Respeta el horario del negocio (domingo cerrado; citas entre 9:00 y 19:00) y no pisa citas reales.
-- Usa los servicios y profesionales que el negocio ya tiene cargados.
DO $$
DECLARE
  neg  text := 'b228bf52-d887-412d-96ec-003827ab7a02'; -- Barber ARABE
  hoy  date := (now() AT TIME ZONE 'America/Bogota')::date;
  hora int  := extract(hour FROM now() AT TIME ZONE 'America/Bogota')::int;
BEGIN
  -- 1) Limpia la demo anterior (las citas se borran en cascada con el cliente).
  DELETE FROM "Cliente" WHERE "negocioId" = neg AND telefono LIKE '30099900%';

  -- 2) Clientes ficticios.
  INSERT INTO "Cliente" (id, "negocioId", nombre, telefono, notas)
  SELECT gen_random_uuid()::text, neg, c.nombre, '30099900' || lpad(c.n::text, 2, '0'), c.notas
  FROM (VALUES
    (1, 'Carlos Pérez', 'Degradado bajo, siempre con barba.'),
    (2, 'Andrés Gómez', NULL),
    (3, 'Luis Fernando Díaz', NULL),
    (4, 'Santiago Herrera', 'Prefiere tijera arriba.'),
    (5, 'Mateo Rodríguez', NULL),
    (6, 'Julián Martínez', NULL),
    (7, 'Camilo Torres', 'Viene cada 15 días.'),
    (8, 'Sebastián Ruiz', NULL),
    (9, 'Daniel Castro', NULL),
    (10, 'Miguel Ángel Rojas', NULL),
    (11, 'Kevin Mendoza', NULL),
    (12, 'Juan David Ortiz', 'Tinte cada mes.')
  ) AS c(n, nombre, notas);

  -- 3) Citas: 3 semanas atrás, hoy y 6 días adelante; franjas de 1 hora por profesional (sin solapes).
  WITH pro AS (
    SELECT id, (row_number() OVER (ORDER BY nombre) - 1)::int AS i
    FROM "Profesional" WHERE "negocioId" = neg AND activo
  ), cli AS (
    SELECT id, (row_number() OVER (ORDER BY telefono) - 1)::int AS i, count(*) OVER ()::int AS n
    FROM "Cliente" WHERE "negocioId" = neg AND telefono LIKE '30099900%'
  ), franjas AS (
    SELECT hoy + d AS fecha, d, h, p.id AS pid,
           abs(hashtext(d || '-' || h || '-' || p.i)) AS x
    FROM generate_series(-21, 6) AS d,
         unnest(ARRAY[9, 10, 11, 12, 14, 15, 16, 17, 18]) AS h,
         pro p
  ), elegidas AS (
    SELECT f.*,
      CASE (x / 100) % 10
        WHEN 0 THEN 'CORTE CLASICO' WHEN 1 THEN 'CORTE CLASICO' WHEN 2 THEN 'CORTE CLASICO'
        WHEN 3 THEN 'CORTE CLASICO' WHEN 4 THEN 'CORTE + BARBA' WHEN 5 THEN 'CORTE + BARBA'
        WHEN 6 THEN 'CORTE + BARBA' WHEN 7 THEN 'BARBA'           WHEN 8 THEN 'SERVICIO PREMIUM'
        ELSE (ARRAY['CEJAS', 'CEJAS SEMIPERMANENTE', 'TINTE DE CABELLO COMPLETO'])[1 + (x / 1000) % 3]
      END AS servicio,
      CASE
        WHEN d < 0 OR (d = 0 AND h < hora) THEN
          CASE (x / 7) % 20 WHEN 0 THEN 'no_show' WHEN 1 THEN 'cancelada' ELSE 'completada' END
        WHEN d = 0 AND h = hora THEN 'en_silla'
        WHEN (x / 7) % 3 = 0 THEN 'pendiente'
        ELSE 'confirmada'
      END AS estado
    FROM franjas f
    WHERE extract(dow FROM f.fecha) <> 0
      AND x % 100 < CASE WHEN d < 0 THEN 55 WHEN d = 0 THEN 75 ELSE 40 END
  )
  INSERT INTO "Cita" (id, "negocioId", "clienteId", "profesionalId", "servicioId", fecha,
                      "horaInicio", "horaFin", "slotKey", estado, "precioFinal", "metodoPago")
  SELECT gen_random_uuid()::text, neg, cli.id, e.pid, s.id, e.fecha,
         make_time(e.h, 0, 0),
         make_time(e.h, 0, 0) + make_interval(mins => s.duracion),
         CASE WHEN e.estado IN ('pendiente', 'confirmada', 'en_silla') THEN e.h * 60 END,
         e.estado::"EstadoCita", s.precio,
         (CASE WHEN (e.x / 11) % 10 < 6 THEN 'efectivo' ELSE 'nequi' END)::"MetodoPago"
  FROM elegidas e
  JOIN "Servicio" s ON s."negocioId" = neg AND s.activo AND trim(s.nombre) = e.servicio
  JOIN cli ON cli.i = (e.x / 13) % cli.n
  WHERE NOT EXISTS ( -- no pisa citas reales activas del mismo profesional
    SELECT 1 FROM "Cita" r
    WHERE r."profesionalId" = e.pid AND r.fecha = e.fecha
      AND r.estado IN ('pendiente', 'confirmada', 'en_silla')
      AND r."horaInicio" < make_time(e.h, 0, 0) + make_interval(mins => s.duracion)
      AND r."horaFin" > make_time(e.h, 0, 0)
  );

  -- 4) Visitas de cada cliente demo según sus citas completadas.
  UPDATE "Cliente" c SET
    "totalVisitas" = v.total,
    "ultimaVisita" = (v.ultima AT TIME ZONE 'America/Bogota') AT TIME ZONE 'UTC'
  FROM (
    SELECT "clienteId", count(*)::int AS total, max(fecha + "horaInicio") AS ultima
    FROM "Cita" WHERE "negocioId" = neg AND estado = 'completada' GROUP BY "clienteId"
  ) v
  WHERE c.id = v."clienteId" AND c."negocioId" = neg AND c.telefono LIKE '30099900%';
END $$;

-- Resumen para verificar.
SELECT estado, count(*) AS citas, sum("precioFinal") AS valor
FROM "Cita"
WHERE "negocioId" = 'b228bf52-d887-412d-96ec-003827ab7a02'
GROUP BY estado ORDER BY estado;

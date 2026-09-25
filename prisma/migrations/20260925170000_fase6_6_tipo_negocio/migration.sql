-- Fase 6.6.2a — Añadir tipoNegocio a Negocio
-- Generado con `migrate diff` (bypass de shadow DB por deuda P3006 / #24).
-- Prisma no crea tabla-lista para ENUM en MariaDB/MySQL: lo representa inline.

ALTER TABLE `negocio` ADD COLUMN `tipoNegocio` ENUM('barberia', 'unas', 'spa', 'tatuajes', 'otro') NOT NULL DEFAULT 'barberia';

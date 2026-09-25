-- ============================================================
-- Fase 6.1 — RENAME multi-nicho: Barberia->Negocio, Barbero->Profesional
-- DB: barberflow (MariaDB 10.4, lower_case_table_names=1)
-- Precondicion (ya aplicada manualmente antes de esta fase):
--   RENAME TABLE barberia->negocio, barbero->profesional  [OK]
-- Este script completa: columnas FK, tabla m:n, indices y constraints.
-- Orden FK-safe: DROP FK -> CHANGE col -> DROP/CREATE indice -> ADD FK
-- Verificado PASO 2b: 15/15 FKs y 19/19 indices existen.
-- ============================================================

-- ═══ FASE A — tabla m:n ═══

RENAME TABLE `_barberotoservicio` TO `_profesionaltoservicio`;

ALTER TABLE `_profesionaltoservicio` DROP FOREIGN KEY `_BarberoToServicio_A_fkey`;
ALTER TABLE `_profesionaltoservicio` DROP FOREIGN KEY `_BarberoToServicio_B_fkey`;
ALTER TABLE `_profesionaltoservicio` DROP INDEX `_BarberoToServicio_AB_unique`;
ALTER TABLE `_profesionaltoservicio` DROP INDEX `_BarberoToServicio_B_index`;
ALTER TABLE `_profesionaltoservicio` ADD UNIQUE KEY `_ProfesionalToServicio_AB_unique` (`A`, `B`);
ALTER TABLE `_profesionaltoservicio` ADD KEY `_ProfesionalToServicio_B_index` (`B`);
ALTER TABLE `_profesionaltoservicio` ADD CONSTRAINT `_ProfesionalToServicio_A_fkey`
  FOREIGN KEY (`A`) REFERENCES `profesional` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE `_profesionaltoservicio` ADD CONSTRAINT `_ProfesionalToServicio_B_fkey`
  FOREIGN KEY (`B`) REFERENCES `servicio` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- ═══ FASE B — columnas FK + indices + constraints por tabla ═══

-- ── usuario (barberiaId -> negocioId, NULL, FK RESTRICT) ──
ALTER TABLE `usuario` DROP FOREIGN KEY `Usuario_barberiaId_fkey`;
ALTER TABLE `usuario` CHANGE `barberiaId` `negocioId` VARCHAR(191) NULL;
ALTER TABLE `usuario` DROP INDEX `Usuario_barberiaId_idx`;
CREATE INDEX `Usuario_negocioId_idx` ON `usuario` (`negocioId`);
ALTER TABLE `usuario` ADD CONSTRAINT `Usuario_negocioId_fkey`
  FOREIGN KEY (`negocioId`) REFERENCES `negocio` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- ── profesional (barberiaId -> negocioId, NOT NULL; + unique usuarioId renombrado) ──
ALTER TABLE `profesional` DROP FOREIGN KEY `Barbero_barberiaId_fkey`;
ALTER TABLE `profesional` DROP FOREIGN KEY `Barbero_usuarioId_fkey`;
ALTER TABLE `profesional` CHANGE `barberiaId` `negocioId` VARCHAR(191) NOT NULL;
ALTER TABLE `profesional` DROP INDEX `Barbero_barberiaId_idx`;
ALTER TABLE `profesional` DROP INDEX `Barbero_usuarioId_key`;
CREATE INDEX `Profesional_negocioId_idx` ON `profesional` (`negocioId`);
CREATE UNIQUE INDEX `Profesional_usuarioId_key` ON `profesional` (`usuarioId`);
ALTER TABLE `profesional` ADD CONSTRAINT `Profesional_negocioId_fkey`
  FOREIGN KEY (`negocioId`) REFERENCES `negocio` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE `profesional` ADD CONSTRAINT `Profesional_usuarioId_fkey`
  FOREIGN KEY (`usuarioId`) REFERENCES `usuario` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- ── servicio (FK CASCADE) ──
ALTER TABLE `servicio` DROP FOREIGN KEY `Servicio_barberiaId_fkey`;
ALTER TABLE `servicio` CHANGE `barberiaId` `negocioId` VARCHAR(191) NOT NULL;
ALTER TABLE `servicio` DROP INDEX `Servicio_barberiaId_idx`;
CREATE INDEX `Servicio_negocioId_idx` ON `servicio` (`negocioId`);
ALTER TABLE `servicio` ADD CONSTRAINT `Servicio_negocioId_fkey`
  FOREIGN KEY (`negocioId`) REFERENCES `negocio` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- ── cliente (FK CASCADE + unique telefónico) ──
ALTER TABLE `cliente` DROP FOREIGN KEY `Cliente_barberiaId_fkey`;
ALTER TABLE `cliente` CHANGE `barberiaId` `negocioId` VARCHAR(191) NOT NULL;
ALTER TABLE `cliente` DROP INDEX `Cliente_barberiaId_idx`;
ALTER TABLE `cliente` DROP INDEX `Cliente_barberiaId_telefono_key`;
CREATE INDEX `Cliente_negocioId_idx` ON `cliente` (`negocioId`);
CREATE UNIQUE INDEX `Cliente_negocioId_telefono_key` ON `cliente` (`negocioId`, `telefono`);
ALTER TABLE `cliente` ADD CONSTRAINT `Cliente_negocioId_fkey`
  FOREIGN KEY (`negocioId`) REFERENCES `negocio` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- ── cita (2 columnas, 2 FKs, 3 indices; profesionalId RESTRICT) ──
ALTER TABLE `cita` DROP FOREIGN KEY `Cita_barberiaId_fkey`;
ALTER TABLE `cita` DROP FOREIGN KEY `Cita_barberoId_fkey`;
ALTER TABLE `cita` CHANGE `barberiaId` `negocioId` VARCHAR(191) NOT NULL,
                     CHANGE `barberoId` `profesionalId` VARCHAR(191) NOT NULL;
ALTER TABLE `cita` DROP INDEX `Cita_barberiaId_fecha_barberoId_idx`;
ALTER TABLE `cita` DROP INDEX `Cita_barberoId_fecha_slotKey_key`;
ALTER TABLE `cita` DROP INDEX `Cita_barberoId_idx`;
CREATE INDEX `Cita_negocioId_fecha_profesionalId_idx` ON `cita` (`negocioId`, `fecha`, `profesionalId`);
CREATE UNIQUE INDEX `Cita_profesionalId_fecha_slotKey_key` ON `cita` (`profesionalId`, `fecha`, `slotKey`);
CREATE INDEX `Cita_profesionalId_idx` ON `cita` (`profesionalId`);
ALTER TABLE `cita` ADD CONSTRAINT `Cita_negocioId_fkey`
  FOREIGN KEY (`negocioId`) REFERENCES `negocio` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE `cita` ADD CONSTRAINT `Cita_profesionalId_fkey`
  FOREIGN KEY (`profesionalId`) REFERENCES `profesional` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- ── hold (FK CASCADE + unique anti doble-booking) ──
ALTER TABLE `hold` DROP FOREIGN KEY `Hold_barberoId_fkey`;
ALTER TABLE `hold` CHANGE `barberoId` `profesionalId` VARCHAR(191) NOT NULL;
ALTER TABLE `hold` DROP INDEX `Hold_barberoId_fecha_startMin_key`;
CREATE UNIQUE INDEX `Hold_profesionalId_fecha_startMin_key` ON `hold` (`profesionalId`, `fecha`, `startMin`);
ALTER TABLE `hold` ADD CONSTRAINT `Hold_profesionalId_fkey`
  FOREIGN KEY (`profesionalId`) REFERENCES `profesional` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- ── horario (2 columnas, barberoId NULL, unique compuesto) ──
ALTER TABLE `horario` DROP FOREIGN KEY `Horario_barberiaId_fkey`;
ALTER TABLE `horario` DROP FOREIGN KEY `Horario_barberoId_fkey`;
ALTER TABLE `horario` CHANGE `barberiaId` `negocioId` VARCHAR(191) NOT NULL,
                      CHANGE `barberoId` `profesionalId` VARCHAR(191) NULL;
ALTER TABLE `horario` DROP INDEX `Horario_barberiaId_barberoId_diaSemana_key`;
ALTER TABLE `horario` DROP INDEX `Horario_barberiaId_idx`;
ALTER TABLE `horario` DROP INDEX `Horario_barberoId_idx`;
CREATE UNIQUE INDEX `Horario_negocioId_profesionalId_diaSemana_key` ON `horario` (`negocioId`, `profesionalId`, `diaSemana`);
CREATE INDEX `Horario_negocioId_idx` ON `horario` (`negocioId`);
CREATE INDEX `Horario_profesionalId_idx` ON `horario` (`profesionalId`);
ALTER TABLE `horario` ADD CONSTRAINT `Horario_negocioId_fkey`
  FOREIGN KEY (`negocioId`) REFERENCES `negocio` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE `horario` ADD CONSTRAINT `Horario_profesionalId_fkey`
  FOREIGN KEY (`profesionalId`) REFERENCES `profesional` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- ── bloqueo (FK CASCADE) ──
ALTER TABLE `bloqueo` DROP FOREIGN KEY `Bloqueo_barberoId_fkey`;
ALTER TABLE `bloqueo` CHANGE `barberoId` `profesionalId` VARCHAR(191) NOT NULL;
ALTER TABLE `bloqueo` DROP INDEX `Bloqueo_barberoId_fecha_idx`;
CREATE INDEX `Bloqueo_profesionalId_fecha_idx` ON `bloqueo` (`profesionalId`, `fecha`);
ALTER TABLE `bloqueo` ADD CONSTRAINT `Bloqueo_profesionalId_fkey`
  FOREIGN KEY (`profesionalId`) REFERENCES `profesional` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- ── suscripcion (FK RESTRICT) ──
ALTER TABLE `suscripcion` DROP FOREIGN KEY `Suscripcion_barberiaId_fkey`;
ALTER TABLE `suscripcion` CHANGE `barberiaId` `negocioId` VARCHAR(191) NOT NULL;
ALTER TABLE `suscripcion` DROP INDEX `Suscripcion_barberiaId_idx`;
CREATE INDEX `Suscripcion_negocioId_idx` ON `suscripcion` (`negocioId`);
ALTER TABLE `suscripcion` ADD CONSTRAINT `Suscripcion_negocioId_fkey`
  FOREIGN KEY (`negocioId`) REFERENCES `negocio` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- ── pago (FK RESTRICT) ──
ALTER TABLE `pago` DROP FOREIGN KEY `Pago_barberiaId_fkey`;
ALTER TABLE `pago` CHANGE `barberiaId` `negocioId` VARCHAR(191) NOT NULL;
ALTER TABLE `pago` DROP INDEX `Pago_barberiaId_idx`;
CREATE INDEX `Pago_negocioId_idx` ON `pago` (`negocioId`);
ALTER TABLE `pago` ADD CONSTRAINT `Pago_negocioId_fkey`
  FOREIGN KEY (`negocioId`) REFERENCES `negocio` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- ═══ FASE C — negocio: rename de unique de slug (sin FKs/columnas) ═══

ALTER TABLE `negocio` DROP INDEX `Barberia_slug_key`;
CREATE UNIQUE INDEX `Negocio_slug_key` ON `negocio` (`slug`);

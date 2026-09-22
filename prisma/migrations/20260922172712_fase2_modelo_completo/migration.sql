-- ============================================================================
-- Fase 2 - Bloque idempotente slotKey (Opcion C, aprobada por el usuario)
-- En esta DB, slotKey + backfill + unique index ya existen: fueron aplicados
-- manualmente en phpMyAdmin antes de crear esta migracion (verificado:
-- 6/6 citas activas con slotKey, 0 NULLs, 0 conflictos en
-- (barberoId, fecha, slotKey)). IF NOT EXISTS hace este bloque no-op aqui
-- y lo hace reproducible en una DB fresca.
-- NOTA: ADD COLUMN IF NOT EXISTS y CREATE INDEX IF NOT EXISTS son extensiones
-- de MariaDB (probado en 10.4.28). NO son validas en MySQL 8 puro: si el
-- proyecto migra de motor, este bloque debe reescribirse.
-- Regla de negocio (Fase 3): cita activa -> slotKey = minutos desde 00:00;
-- cancelada/no_show -> slotKey = NULL (NULL no choca en indice unique).
-- ============================================================================

ALTER TABLE `cita` ADD COLUMN IF NOT EXISTS `slotKey` INTEGER NULL;

UPDATE `cita`
SET `slotKey` = HOUR(`horaInicio`) * 60 + MINUTE(`horaInicio`)
WHERE `estado` NOT IN ('cancelada', 'no_show') AND `slotKey` IS NULL;

CREATE UNIQUE INDEX IF NOT EXISTS `Cita_barberoId_fecha_slotKey_key` ON `cita`(`barberoId`, `fecha`, `slotKey`);


-- DropForeignKey
ALTER TABLE `usuario` DROP FOREIGN KEY `Usuario_barberiaId_fkey`;

-- AlterTable
ALTER TABLE `barberia` ADD COLUMN `activo` BOOLEAN NOT NULL DEFAULT true;

-- AlterTable
ALTER TABLE `barbero` ADD COLUMN `usuarioId` VARCHAR(191) NULL;

-- AlterTable
ALTER TABLE `cita` ADD COLUMN `createdById` VARCHAR(191) NULL,
    ADD COLUMN `notas` TEXT NULL;

-- AlterTable
ALTER TABLE `usuario` ADD COLUMN `activo` BOOLEAN NOT NULL DEFAULT true,
    ADD COLUMN `ultimoLogin` DATETIME(3) NULL;

-- CreateTable
CREATE TABLE `Hold` (
    `id` VARCHAR(191) NOT NULL,
    `barberoId` VARCHAR(191) NOT NULL,
    `fecha` DATE NOT NULL,
    `startMin` INTEGER NOT NULL,
    `endMin` INTEGER NOT NULL,
    `expiresAt` DATETIME(3) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `Hold_expiresAt_idx`(`expiresAt`),
    UNIQUE INDEX `Hold_barberoId_fecha_startMin_key`(`barberoId`, `fecha`, `startMin`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Horario` (
    `id` VARCHAR(191) NOT NULL,
    `barberoId` VARCHAR(191) NOT NULL,
    `diaSemana` INTEGER NOT NULL,
    `horaInicio` TIME NOT NULL,
    `horaFin` TIME NOT NULL,
    `activo` BOOLEAN NOT NULL DEFAULT true,

    UNIQUE INDEX `Horario_barberoId_diaSemana_key`(`barberoId`, `diaSemana`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Bloqueo` (
    `id` VARCHAR(191) NOT NULL,
    `barberoId` VARCHAR(191) NOT NULL,
    `fecha` DATE NOT NULL,
    `horaInicio` TIME NULL,
    `horaFin` TIME NULL,
    `motivo` VARCHAR(191) NULL,

    INDEX `Bloqueo_barberoId_fecha_idx`(`barberoId`, `fecha`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Suscripcion` (
    `id` VARCHAR(191) NOT NULL,
    `barberiaId` VARCHAR(191) NOT NULL,
    `plan` ENUM('basico', 'pro', 'premium') NOT NULL,
    `estado` ENUM('activa', 'vencida', 'pausada') NOT NULL DEFAULT 'activa',
    `fechaInicio` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `fechaVencimiento` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `Suscripcion_barberiaId_idx`(`barberiaId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Pago` (
    `id` VARCHAR(191) NOT NULL,
    `barberiaId` VARCHAR(191) NOT NULL,
    `citaId` VARCHAR(191) NULL,
    `suscripcionId` VARCHAR(191) NULL,
    `monto` DECIMAL(10, 2) NOT NULL,
    `metodo` ENUM('wompi', 'nequi', 'efectivo') NOT NULL DEFAULT 'efectivo',
    `referencia` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `Pago_barberiaId_idx`(`barberiaId`),
    INDEX `Pago_citaId_idx`(`citaId`),
    INDEX `Pago_suscripcionId_idx`(`suscripcionId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE UNIQUE INDEX `Barbero_usuarioId_key` ON `Barbero`(`usuarioId`);

-- AddForeignKey
ALTER TABLE `Usuario` ADD CONSTRAINT `Usuario_barberiaId_fkey` FOREIGN KEY (`barberiaId`) REFERENCES `Barberia`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Barbero` ADD CONSTRAINT `Barbero_usuarioId_fkey` FOREIGN KEY (`usuarioId`) REFERENCES `Usuario`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Cita` ADD CONSTRAINT `Cita_createdById_fkey` FOREIGN KEY (`createdById`) REFERENCES `Usuario`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Hold` ADD CONSTRAINT `Hold_barberoId_fkey` FOREIGN KEY (`barberoId`) REFERENCES `Barbero`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Horario` ADD CONSTRAINT `Horario_barberoId_fkey` FOREIGN KEY (`barberoId`) REFERENCES `Barbero`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Bloqueo` ADD CONSTRAINT `Bloqueo_barberoId_fkey` FOREIGN KEY (`barberoId`) REFERENCES `Barbero`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Suscripcion` ADD CONSTRAINT `Suscripcion_barberiaId_fkey` FOREIGN KEY (`barberiaId`) REFERENCES `Barberia`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Pago` ADD CONSTRAINT `Pago_barberiaId_fkey` FOREIGN KEY (`barberiaId`) REFERENCES `Barberia`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Pago` ADD CONSTRAINT `Pago_citaId_fkey` FOREIGN KEY (`citaId`) REFERENCES `Cita`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Pago` ADD CONSTRAINT `Pago_suscripcionId_fkey` FOREIGN KEY (`suscripcionId`) REFERENCES `Suscripcion`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;


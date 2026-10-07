-- DropForeignKey
ALTER TABLE `suscripcion` DROP FOREIGN KEY `Suscripcion_negocioId_fkey`;

-- AlterTable
ALTER TABLE `negocio` ADD COLUMN `suscripcionActivaId` VARCHAR(191) NULL,
    MODIFY `estadoSuscripcion` ENUM('pendiente', 'activa', 'vencida', 'pausada', 'cancelada', 'suspendida') NOT NULL DEFAULT 'activa';

-- AlterTable
ALTER TABLE `pago` ADD COLUMN `estado` VARCHAR(191) NULL,
    ADD COLUMN `payload` JSON NULL,
    ADD COLUMN `wompiEventId` VARCHAR(191) NULL;

-- AlterTable
ALTER TABLE `suscripcion` DROP COLUMN `fechaVencimiento`,
    DROP COLUMN `plan`,
    ADD COLUMN `fechaFin` DATETIME(3) NULL,
    ADD COLUMN `metodoPago` VARCHAR(191) NULL,
    ADD COLUMN `montoPagado` DECIMAL(10, 2) NULL,
    ADD COLUMN `planId` VARCHAR(191) NOT NULL,
    ADD COLUMN `updatedAt` DATETIME(3) NOT NULL,
    ADD COLUMN `wompiReference` VARCHAR(191) NOT NULL,
    ADD COLUMN `wompiTransactionId` VARCHAR(191) NULL,
    MODIFY `estado` ENUM('pendiente', 'activa', 'vencida', 'pausada', 'cancelada', 'suspendida') NOT NULL DEFAULT 'pendiente',
    MODIFY `fechaInicio` DATETIME(3) NULL;

-- CreateTable
CREATE TABLE `PlanSuscripcion` (
    `id` VARCHAR(191) NOT NULL,
    `nombre` VARCHAR(191) NOT NULL,
    `precio` DECIMAL(10, 2) NOT NULL,
    `duracionDias` INTEGER NOT NULL,
    `activo` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE UNIQUE INDEX `Negocio_suscripcionActivaId_key` ON `Negocio`(`suscripcionActivaId`);

-- CreateIndex
CREATE UNIQUE INDEX `Pago_wompiEventId_key` ON `Pago`(`wompiEventId`);

-- CreateIndex
CREATE UNIQUE INDEX `Suscripcion_wompiReference_key` ON `Suscripcion`(`wompiReference`);

-- CreateIndex
CREATE INDEX `Suscripcion_estado_idx` ON `Suscripcion`(`estado`);

-- AddForeignKey
ALTER TABLE `Negocio` ADD CONSTRAINT `Negocio_suscripcionActivaId_fkey` FOREIGN KEY (`suscripcionActivaId`) REFERENCES `Suscripcion`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Suscripcion` ADD CONSTRAINT `Suscripcion_negocioId_fkey` FOREIGN KEY (`negocioId`) REFERENCES `Negocio`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Suscripcion` ADD CONSTRAINT `Suscripcion_planId_fkey` FOREIGN KEY (`planId`) REFERENCES `PlanSuscripcion`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- CreateTable
CREATE TABLE `Barberia` (
    `id` VARCHAR(191) NOT NULL,
    `slug` VARCHAR(191) NOT NULL,
    `nombre` VARCHAR(191) NOT NULL,
    `logoUrl` VARCHAR(191) NULL,
    `colorPrimario` VARCHAR(191) NOT NULL DEFAULT '#C5A880',
    `direccion` VARCHAR(191) NULL,
    `whatsapp` VARCHAR(191) NULL,
    `instagram` VARCHAR(191) NULL,
    `plan` ENUM('basico', 'pro', 'premium') NOT NULL DEFAULT 'basico',
    `estadoSuscripcion` ENUM('activa', 'vencida', 'pausada') NOT NULL DEFAULT 'activa',
    `fechaVencimiento` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `Barberia_slug_key`(`slug`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Usuario` (
    `id` VARCHAR(191) NOT NULL,
    `barberiaId` VARCHAR(191) NULL,
    `email` VARCHAR(191) NOT NULL,
    `password` VARCHAR(191) NOT NULL,
    `rol` ENUM('super_admin', 'admin_barberia', 'barbero') NOT NULL,
    `nombre` VARCHAR(191) NOT NULL,

    UNIQUE INDEX `Usuario_email_key`(`email`),
    INDEX `Usuario_barberiaId_idx`(`barberiaId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Barbero` (
    `id` VARCHAR(191) NOT NULL,
    `barberiaId` VARCHAR(191) NOT NULL,
    `nombre` VARCHAR(191) NOT NULL,
    `fotoUrl` VARCHAR(191) NULL,
    `comision` INTEGER NOT NULL DEFAULT 50,
    `activo` BOOLEAN NOT NULL DEFAULT true,

    INDEX `Barbero_barberiaId_idx`(`barberiaId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Servicio` (
    `id` VARCHAR(191) NOT NULL,
    `barberiaId` VARCHAR(191) NOT NULL,
    `nombre` VARCHAR(191) NOT NULL,
    `duracion` INTEGER NOT NULL,
    `precio` DECIMAL(10, 2) NOT NULL,
    `activo` BOOLEAN NOT NULL DEFAULT true,

    INDEX `Servicio_barberiaId_idx`(`barberiaId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Cliente` (
    `id` VARCHAR(191) NOT NULL,
    `barberiaId` VARCHAR(191) NOT NULL,
    `nombre` VARCHAR(191) NOT NULL,
    `telefono` VARCHAR(191) NOT NULL,
    `notas` TEXT NULL,
    `totalVisitas` INTEGER NOT NULL DEFAULT 0,
    `ultimaVisita` DATETIME(3) NULL,

    INDEX `Cliente_barberiaId_idx`(`barberiaId`),
    UNIQUE INDEX `Cliente_barberiaId_telefono_key`(`barberiaId`, `telefono`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Cita` (
    `id` VARCHAR(191) NOT NULL,
    `barberiaId` VARCHAR(191) NOT NULL,
    `clienteId` VARCHAR(191) NOT NULL,
    `barberoId` VARCHAR(191) NOT NULL,
    `servicioId` VARCHAR(191) NOT NULL,
    `fecha` DATE NOT NULL,
    `horaInicio` TIME NOT NULL,
    `horaFin` TIME NOT NULL,
    `estado` ENUM('pendiente', 'confirmada', 'en_silla', 'completada', 'cancelada', 'no_show') NOT NULL DEFAULT 'pendiente',
    `precioFinal` DECIMAL(10, 2) NOT NULL,
    `abonoPagado` DECIMAL(10, 2) NOT NULL DEFAULT 0,
    `metodoPago` ENUM('wompi', 'nequi', 'efectivo') NOT NULL DEFAULT 'efectivo',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `Cita_barberiaId_fecha_barberoId_idx`(`barberiaId`, `fecha`, `barberoId`),
    INDEX `Cita_clienteId_idx`(`clienteId`),
    INDEX `Cita_barberoId_idx`(`barberoId`),
    INDEX `Cita_servicioId_idx`(`servicioId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `_BarberoToServicio` (
    `A` VARCHAR(191) NOT NULL,
    `B` VARCHAR(191) NOT NULL,

    UNIQUE INDEX `_BarberoToServicio_AB_unique`(`A`, `B`),
    INDEX `_BarberoToServicio_B_index`(`B`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `Usuario` ADD CONSTRAINT `Usuario_barberiaId_fkey` FOREIGN KEY (`barberiaId`) REFERENCES `Barberia`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Barbero` ADD CONSTRAINT `Barbero_barberiaId_fkey` FOREIGN KEY (`barberiaId`) REFERENCES `Barberia`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Servicio` ADD CONSTRAINT `Servicio_barberiaId_fkey` FOREIGN KEY (`barberiaId`) REFERENCES `Barberia`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Cliente` ADD CONSTRAINT `Cliente_barberiaId_fkey` FOREIGN KEY (`barberiaId`) REFERENCES `Barberia`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Cita` ADD CONSTRAINT `Cita_barberiaId_fkey` FOREIGN KEY (`barberiaId`) REFERENCES `Barberia`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Cita` ADD CONSTRAINT `Cita_clienteId_fkey` FOREIGN KEY (`clienteId`) REFERENCES `Cliente`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Cita` ADD CONSTRAINT `Cita_barberoId_fkey` FOREIGN KEY (`barberoId`) REFERENCES `Barbero`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Cita` ADD CONSTRAINT `Cita_servicioId_fkey` FOREIGN KEY (`servicioId`) REFERENCES `Servicio`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `_BarberoToServicio` ADD CONSTRAINT `_BarberoToServicio_A_fkey` FOREIGN KEY (`A`) REFERENCES `Barbero`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `_BarberoToServicio` ADD CONSTRAINT `_BarberoToServicio_B_fkey` FOREIGN KEY (`B`) REFERENCES `Servicio`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;


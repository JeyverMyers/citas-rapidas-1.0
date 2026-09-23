-- NOTA (Fase 3.1): orden de statements REORDENADO MANUALMENTE respecto a `migrate diff`.
-- MySQL error 1553: no se puede dropear `Horario_barberoId_diaSemana_key` mientras sea el
-- unico indice que soporta la FK `Horario_barberoId_fkey` (barberoId leftmost).
-- Por eso: primero ALTER + CREATE INDEX `Horario_barberoId_idx` (nuevo soporte FK),
-- y solo despues el DROP INDEX viejo. `migrate diff` siempre emite DropIndex primero:
-- revisar el orden en futuras migraciones que toquen indices de columnas con FK.

-- AlterTable
ALTER TABLE `horario` ADD COLUMN `barberiaId` VARCHAR(191) NOT NULL,
    MODIFY `barberoId` VARCHAR(191) NULL;

-- CreateIndex (soporte FK - DEBE ir antes del DROP INDEX viejo)
CREATE INDEX `Horario_barberoId_idx` ON `Horario`(`barberoId`);

-- DropIndex (seguro ahora: la FK ya tiene soporte en Horario_barberoId_idx)
DROP INDEX `Horario_barberoId_diaSemana_key` ON `horario`;

-- CreateIndex
CREATE INDEX `Horario_barberiaId_idx` ON `Horario`(`barberiaId`);

-- CreateIndex
CREATE UNIQUE INDEX `Horario_barberiaId_barberoId_diaSemana_key` ON `Horario`(`barberiaId`, `barberoId`, `diaSemana`);

-- AddForeignKey
ALTER TABLE `Horario` ADD CONSTRAINT `Horario_barberiaId_fkey` FOREIGN KEY (`barberiaId`) REFERENCES `Barberia`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;


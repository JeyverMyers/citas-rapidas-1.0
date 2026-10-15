-- D-47 (Ley 1581): constancia de la autorización de tratamiento de datos.
-- AlterTable
ALTER TABLE "Cita" ADD COLUMN     "consentimientoDatosAt" TIMESTAMP(3),
ADD COLUMN     "politicaDatosVersion" TEXT;

-- AlterTable
ALTER TABLE "SolicitudContacto" ADD COLUMN     "consentimientoDatosAt" TIMESTAMP(3),
ADD COLUMN     "politicaDatosVersion" TEXT;

-- D-132: momento del último cambio o reseteo de contraseña. requireSession rechaza las sesiones
-- iniciadas antes de este momento. Columna nueva y nullable: no toca datos existentes.
ALTER TABLE "Usuario" ADD COLUMN "passwordChangedAt" TIMESTAMP(3);

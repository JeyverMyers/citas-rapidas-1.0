-- Recordatorio automático por WhatsApp Cloud API: cuándo se envió el recordatorio de la cita.
ALTER TABLE "Cita" ADD COLUMN "recordatorioEnviadoAt" TIMESTAMP(3);

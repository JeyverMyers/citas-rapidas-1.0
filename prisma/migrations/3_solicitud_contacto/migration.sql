-- CreateTable
CREATE TABLE "SolicitudContacto" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "nombreNegocio" TEXT NOT NULL,
    "tipoNegocio" "TipoNegocio" NOT NULL,
    "whatsapp" TEXT NOT NULL,
    "mensaje" TEXT,
    "atendida" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SolicitudContacto_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "SolicitudContacto_atendida_createdAt_idx" ON "SolicitudContacto"("atendida", "createdAt");

-- Enable RLS sin policies: bloquea el acceso via API REST de Supabase (regla DEUDAS.md 6.2).
ALTER TABLE "SolicitudContacto" ENABLE ROW LEVEL SECURITY;

-- CreateTable
CREATE TABLE "RateLimit" (
    "key" TEXT NOT NULL,
    "count" INTEGER NOT NULL DEFAULT 1,
    "resetAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RateLimit_pkey" PRIMARY KEY ("key")
);

-- CreateIndex
CREATE INDEX "RateLimit_resetAt_idx" ON "RateLimit"("resetAt");

-- Enable RLS sin policies: bloquea el acceso via API REST de Supabase (regla DEUDAS.md 6.2).
ALTER TABLE "RateLimit" ENABLE ROW LEVEL SECURITY;

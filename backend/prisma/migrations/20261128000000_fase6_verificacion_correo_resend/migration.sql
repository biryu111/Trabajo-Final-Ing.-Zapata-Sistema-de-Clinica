-- CreateEnum
CREATE TYPE "PropositoCodigo" AS ENUM ('VERIFICAR_CORREO', 'RESTABLECER_PASSWORD');

-- CreateTable
CREATE TABLE "CodigoCorreo" (
    "id" TEXT NOT NULL,
    "usuarioId" TEXT NOT NULL,
    "proposito" "PropositoCodigo" NOT NULL,
    "codigoHash" TEXT NOT NULL,
    "expiraEn" TIMESTAMP(3) NOT NULL,
    "intentos" INTEGER NOT NULL DEFAULT 0,
    "usadoEn" TIMESTAMP(3),
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CodigoCorreo_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "CodigoCorreo_usuarioId_proposito_creadoEn_idx" ON "CodigoCorreo"("usuarioId", "proposito", "creadoEn");

-- AddForeignKey
ALTER TABLE "CodigoCorreo" ADD CONSTRAINT "CodigoCorreo_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Backfill: Marca como verificadas todas las cuentas existentes para no bloquear al administrador ni a las cuentas demo
UPDATE "Usuario" SET "emailVerificadoEn" = CURRENT_TIMESTAMP WHERE "emailVerificadoEn" IS NULL;

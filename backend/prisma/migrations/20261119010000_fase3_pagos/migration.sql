-- CreateEnum
CREATE TYPE "EstadoPago" AS ENUM ('PENDIENTE', 'PAGADO', 'GRATIS', 'REEMBOLSADO');

-- AlterTable: Especialidad
ALTER TABLE "Especialidad" ADD COLUMN "precioConsulta" DECIMAL(10,2) NOT NULL DEFAULT 60;

-- AlterTable: Usuario
ALTER TABLE "Usuario" ADD COLUMN "consultasGratis" INTEGER NOT NULL DEFAULT 3,
ADD COLUMN "esDemo" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable: Cita
ALTER TABLE "Cita" ADD COLUMN "monto" DECIMAL(10,2) NOT NULL DEFAULT 0,
ADD COLUMN "estadoPago" "EstadoPago" NOT NULL DEFAULT 'PENDIENTE';

-- CreateTable
CREATE TABLE "Pago" (
    "id" TEXT NOT NULL,
    "citaId" TEXT NOT NULL,
    "pacienteId" TEXT NOT NULL,
    "monto" DECIMAL(10,2) NOT NULL,
    "metodo" TEXT NOT NULL DEFAULT 'DEMO',
    "estado" "EstadoPago" NOT NULL DEFAULT 'PAGADO',
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "reembolsadoEn" TIMESTAMP(3),

    CONSTRAINT "Pago_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Pago_citaId_key" ON "Pago"("citaId");
CREATE INDEX "Pago_creadoEn_idx" ON "Pago"("creadoEn");

-- AddForeignKey
ALTER TABLE "Pago" ADD CONSTRAINT "Pago_citaId_fkey" FOREIGN KEY ("citaId") REFERENCES "Cita"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Pago" ADD CONSTRAINT "Pago_pacienteId_fkey" FOREIGN KEY ("pacienteId") REFERENCES "Usuario"("id") ON DELETE CASCADE ON UPDATE CASCADE;

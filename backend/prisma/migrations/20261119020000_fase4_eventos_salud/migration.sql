-- CreateTable
CREATE TABLE "EventoSalud" (
    "id" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "descripcion" TEXT NOT NULL,
    "fecha" TIMESTAMP(3) NOT NULL,
    "categoria" TEXT NOT NULL,
    "color" TEXT,
    "esCampanaGratuita" BOOLEAN NOT NULL DEFAULT false,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EventoSalud_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "EventoSalud_fecha_idx" ON "EventoSalud"("fecha");

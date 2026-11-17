-- AlterEnum Rol
ALTER TYPE "Rol" ADD VALUE 'DOCTOR';

-- CreateEnum TipoNotificacion
CREATE TYPE "TipoNotificacion" AS ENUM ('CITA', 'DOCTOR', 'OFERTA', 'SISTEMA');

-- CreateEnum CategoriaSugerencia
CREATE TYPE "CategoriaSugerencia" AS ENUM ('PAGINA', 'TRATO_MEDICO');

-- CreateEnum TipoNoticia
CREATE TYPE "TipoNoticia" AS ENUM ('PROMO', 'OFERTA', 'INFO', 'DOCTORES', 'CAMPANA', 'NOVEDAD');

-- AlterTable Usuario
ALTER TABLE "Usuario" ADD COLUMN "avatarKey" TEXT,
ADD COLUMN "avatarUrl" TEXT;

-- AlterTable Cita
ALTER TABLE "Cita" ADD COLUMN "comentarioDoctor" TEXT,
ADD COLUMN "comentarioEn" TIMESTAMP(3);

-- CreateTable Notificacion
CREATE TABLE "Notificacion" (
    "id" TEXT NOT NULL,
    "usuarioId" TEXT NOT NULL,
    "tipo" "TipoNotificacion" NOT NULL,
    "titulo" TEXT NOT NULL,
    "mensaje" TEXT NOT NULL,
    "enlace" TEXT,
    "leida" BOOLEAN NOT NULL DEFAULT false,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Notificacion_pkey" PRIMARY KEY ("id")
);

-- CreateTable Sugerencia
CREATE TABLE "Sugerencia" (
    "id" TEXT NOT NULL,
    "usuarioId" TEXT NOT NULL,
    "categoria" "CategoriaSugerencia" NOT NULL,
    "doctorId" TEXT,
    "mensaje" TEXT NOT NULL,
    "eliminadaEn" TIMESTAMP(3),
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Sugerencia_pkey" PRIMARY KEY ("id")
);

-- CreateTable Noticia
CREATE TABLE "Noticia" (
    "id" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "subtitulo" TEXT,
    "imagenUrl" TEXT NOT NULL,
    "tipo" "TipoNoticia" NOT NULL,
    "ctaTexto" TEXT,
    "ctaEnlace" TEXT,
    "activa" BOOLEAN NOT NULL DEFAULT true,
    "orden" INTEGER NOT NULL DEFAULT 0,
    "visibleDesde" TIMESTAMP(3),
    "visibleHasta" TIMESTAMP(3),
    "eliminadaEn" TIMESTAMP(3),
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Noticia_pkey" PRIMARY KEY ("id")
);

-- CreateTable CambioTemporal
CREATE TABLE "CambioTemporal" (
    "id" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "entidad" TEXT NOT NULL,
    "entidadId" TEXT NOT NULL,
    "estadoPrevio" JSONB NOT NULL,
    "estadoNuevo" JSONB NOT NULL,
    "descripcion" TEXT NOT NULL,
    "adminId" TEXT NOT NULL,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiraEn" TIMESTAMP(3) NOT NULL,
    "revertidoEn" TIMESTAMP(3),

    CONSTRAINT "CambioTemporal_pkey" PRIMARY KEY ("id")
);

-- CreateTable Configuracion
CREATE TABLE "Configuracion" (
    "clave" TEXT NOT NULL,
    "valor" JSONB NOT NULL,
    "actualizadoEn" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Configuracion_pkey" PRIMARY KEY ("clave")
);

-- CreateTable BloqueoHorario
CREATE TABLE "BloqueoHorario" (
    "id" TEXT NOT NULL,
    "doctorId" TEXT NOT NULL,
    "fecha" TIMESTAMP(3) NOT NULL,
    "motivo" TEXT,

    CONSTRAINT "BloqueoHorario_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Notificacion_usuarioId_leida_creadoEn_idx" ON "Notificacion"("usuarioId", "leida", "creadoEn");

-- CreateIndex
CREATE INDEX "Sugerencia_creadoEn_idx" ON "Sugerencia"("creadoEn");

-- CreateIndex
CREATE INDEX "Noticia_activa_orden_idx" ON "Noticia"("activa", "orden");

-- CreateIndex
CREATE INDEX "CambioTemporal_expiraEn_idx" ON "CambioTemporal"("expiraEn");

-- CreateIndex
CREATE UNIQUE INDEX "BloqueoHorario_doctorId_fecha_key" ON "BloqueoHorario"("doctorId", "fecha");

-- AddForeignKey
ALTER TABLE "Notificacion" ADD CONSTRAINT "Notificacion_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Sugerencia" ADD CONSTRAINT "Sugerencia_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Sugerencia" ADD CONSTRAINT "Sugerencia_doctorId_fkey" FOREIGN KEY ("doctorId") REFERENCES "Doctor"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BloqueoHorario" ADD CONSTRAINT "BloqueoHorario_doctorId_fkey" FOREIGN KEY ("doctorId") REFERENCES "Doctor"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Fase 7: Asistente Virtual de IA con acceso VIP (Extra/14)
-- Migración no destructiva

-- 1. Nuevas columnas en Usuario para control de acceso VIP al asistente IA
ALTER TABLE "Usuario"
  ADD COLUMN IF NOT EXISTS "asistenteActivo" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "asistenteCupoDiario" INTEGER NOT NULL DEFAULT 20,
  ADD COLUMN IF NOT EXISTS "asistenteVenceEn" TIMESTAMP(3);

-- Los ADMIN existentes reciben acceso inicial con cupo 100
UPDATE "Usuario"
SET "asistenteActivo" = true,
    "asistenteCupoDiario" = 100
WHERE "rol" = 'ADMIN' AND "eliminadoEn" IS NULL;

-- 2. Tabla AsistenteUso (solo contadores, nunca contenido de mensajes)
CREATE TABLE IF NOT EXISTS "AsistenteUso" (
  "id" TEXT NOT NULL,
  "usuarioId" TEXT NOT NULL,
  "fecha" DATE NOT NULL,
  "mensajes" INTEGER NOT NULL DEFAULT 0,
  "tokensEntrada" INTEGER NOT NULL DEFAULT 0,
  "tokensSalida" INTEGER NOT NULL DEFAULT 0,

  CONSTRAINT "AsistenteUso_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "AsistenteUso_usuarioId_fecha_key"
  ON "AsistenteUso"("usuarioId", "fecha");

CREATE INDEX IF NOT EXISTS "AsistenteUso_fecha_idx"
  ON "AsistenteUso"("fecha");

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'AsistenteUso_usuarioId_fkey'
  ) THEN
    ALTER TABLE "AsistenteUso"
      ADD CONSTRAINT "AsistenteUso_usuarioId_fkey"
      FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id")
      ON DELETE CASCADE ON UPDATE CASCADE;
  END IF;
END $$;

-- 3. Configuración global inicial del Asistente IA (idempotente)
INSERT INTO "Configuracion" ("clave", "valor", "actualizadoEn")
VALUES
  ('asistente_activo', 'true'::jsonb, CURRENT_TIMESTAMP),
  ('asistente_tope_global_diario', '200'::jsonb, CURRENT_TIMESTAMP)
ON CONFLICT ("clave") DO NOTHING;

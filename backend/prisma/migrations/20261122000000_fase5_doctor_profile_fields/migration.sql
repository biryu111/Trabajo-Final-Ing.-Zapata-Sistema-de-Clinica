-- AlterTable
ALTER TABLE "Doctor" ADD COLUMN "anosExperiencia" INTEGER DEFAULT 5,
ADD COLUMN "universidades" TEXT,
ADD COLUMN "formacion" TEXT,
ADD COLUMN "idiomas" TEXT[] DEFAULT ARRAY['Español']::TEXT[];

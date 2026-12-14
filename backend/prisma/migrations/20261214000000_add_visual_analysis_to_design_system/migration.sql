-- AlterTable
ALTER TABLE "DesignSystem" ADD COLUMN IF NOT EXISTS "visualAnalysis" JSONB NOT NULL DEFAULT '{}';

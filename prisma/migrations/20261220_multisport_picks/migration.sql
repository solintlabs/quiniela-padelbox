-- Multideporte: pick'em (ganador, con confianza opcional) y survivor.
-- Todo aditivo: las competiciones y pronósticos existentes siguen siendo SCORE.
CREATE TYPE "SaasPickType" AS ENUM ('SCORE', 'WINNER', 'SURVIVOR');
CREATE TYPE "SaasPickSide" AS ENUM ('HOME', 'AWAY', 'DRAW');

ALTER TABLE "SaasCompetition" ADD COLUMN "pickType" "SaasPickType" NOT NULL DEFAULT 'SCORE';
ALTER TABLE "SaasCompetition" ADD COLUMN "useConfidence" BOOLEAN NOT NULL DEFAULT false;

ALTER TABLE "SaasEntry" ALTER COLUMN "homeScore" DROP NOT NULL;
ALTER TABLE "SaasEntry" ALTER COLUMN "awayScore" DROP NOT NULL;
ALTER TABLE "SaasEntry" ADD COLUMN "pick" "SaasPickSide";
ALTER TABLE "SaasEntry" ADD COLUMN "confidence" INTEGER;

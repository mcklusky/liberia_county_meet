-- AlterTable
ALTER TABLE "Fixture" ADD COLUMN     "slug" TEXT,
ADD COLUMN     "timeConfirmed" BOOLEAN NOT NULL DEFAULT true;

-- CreateIndex
CREATE UNIQUE INDEX "Fixture_slug_key" ON "Fixture"("slug");

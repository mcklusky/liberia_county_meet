-- AlterTable
ALTER TABLE "Team" ADD COLUMN     "approvedRosterVersion" INTEGER,
ADD COLUMN     "managerName" TEXT,
ADD COLUMN     "rosterChangeReason" TEXT,
ADD COLUMN     "rosterReviewNote" TEXT,
ADD COLUMN     "rosterSubmittedAt" TIMESTAMP(3);

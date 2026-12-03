/*
  Warnings:

  - You are about to drop the column `role` on the `SchoolMembership` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[userId,schoolId,roleId]` on the table `SchoolMembership` will be added. If there are existing duplicate values, this will fail.
  - Made the column `roleId` on table `SchoolMembership` required. This step will fail if there are existing NULL values in that column.

*/
-- DropIndex
DROP INDEX "SchoolMembership_userId_schoolId_role_key";

-- AlterTable
ALTER TABLE "SchoolMembership" DROP COLUMN "role",
ALTER COLUMN "roleId" SET NOT NULL;

-- DropEnum
DROP TYPE "MembershipRole";

-- CreateIndex
CREATE UNIQUE INDEX "SchoolMembership_userId_schoolId_roleId_key" ON "SchoolMembership"("userId", "schoolId", "roleId");

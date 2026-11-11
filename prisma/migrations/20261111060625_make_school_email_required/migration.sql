/*
  Warnings:

  - Made the column `email` on table `School` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "School" ALTER COLUMN "email" SET NOT NULL;

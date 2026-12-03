BEGIN;
--Add roles
--npx prisma db execute --file prisma/backfill-roles.sql

--Create the five default roles for every existing school.
INSERT INTO "Role" (
    "id",
    "schoolId",
    "code",
    "name",
    "isSystem",
    "isActive",
    "createdAt",
    "updatedAt"
)
SELECT
gen_random_uuid(),
s."id",
r."code",
r."name",
true,
true,
CURRENT_TIMESTAMP,
CURRENT_TIMESTAMP
FROM "School" s
CROSS JOIN (
    VALUES
        ('SCHOOL_ADMIN', 'School Administrator'),
        ('TEACHER', 'Teacher'),
        ('STUDENT', 'Student'),
        ('PARENT', 'Parent'),
        ('ACCOUNTANT', 'Accountant')
) AS r("code", "name")
ON CONFLICT ("schoolId", "code") DO NOTHING;

--Connect existing memberships to their matching roles
UPDATE "SchoolMembership" m
SET "roleId" = r."id"
FROM "Role" r
WHERE m."schoolId" = r."schoolId" 
AND m."role"::TEXT = r."code"
AND m."roleId" IS NULL;

COMMIT;
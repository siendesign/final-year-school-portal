-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_students" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "studentId" TEXT NOT NULL,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "dateOfBirth" DATETIME,
    "enrollmentDate" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "year" INTEGER,
    "semester" INTEGER,
    "major" TEXT,
    "minor" TEXT,
    "gpa" REAL,
    "emergencyContact" TEXT,
    "emergencyPhone" TEXT,
    "address" TEXT,
    "guardianName" TEXT,
    "guardianPhone" TEXT,
    "guardianEmail" TEXT,
    "nationality" TEXT,
    "isInternational" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "userId" INTEGER,
    "tutorId" INTEGER,
    CONSTRAINT "students_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "students_tutorId_fkey" FOREIGN KEY ("tutorId") REFERENCES "tutors" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_students" ("address", "createdAt", "dateOfBirth", "email", "emergencyContact", "emergencyPhone", "enrollmentDate", "firstName", "gpa", "guardianEmail", "guardianName", "guardianPhone", "id", "isInternational", "lastName", "major", "minor", "nationality", "phone", "semester", "status", "studentId", "tutorId", "updatedAt", "userId", "year") SELECT "address", "createdAt", "dateOfBirth", "email", "emergencyContact", "emergencyPhone", "enrollmentDate", "firstName", "gpa", "guardianEmail", "guardianName", "guardianPhone", "id", "isInternational", "lastName", "major", "minor", "nationality", "phone", "semester", "status", "studentId", "tutorId", "updatedAt", "userId", "year" FROM "students";
DROP TABLE "students";
ALTER TABLE "new_students" RENAME TO "students";
CREATE UNIQUE INDEX "students_studentId_key" ON "students"("studentId");
CREATE UNIQUE INDEX "students_email_key" ON "students"("email");
CREATE UNIQUE INDEX "students_userId_key" ON "students"("userId");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

/*
  Warnings:

  - You are about to drop the column `attendance` on the `class_students` table. All the data in the column will be lost.
  - You are about to drop the column `tutorId` on the `students` table. All the data in the column will be lost.

*/
-- CreateTable
CREATE TABLE "tutor_students" (
    "tutorId" INTEGER NOT NULL,
    "studentId" INTEGER NOT NULL,
    "assignedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "subject" TEXT,
    "notes" TEXT,

    PRIMARY KEY ("tutorId", "studentId"),
    CONSTRAINT "tutor_students_tutorId_fkey" FOREIGN KEY ("tutorId") REFERENCES "tutors" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "tutor_students_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "students" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "attendance" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "date" DATETIME NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PRESENT',
    "markedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "markedBy" TEXT,
    "notes" TEXT,
    "type" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "studentId" INTEGER NOT NULL,
    "classId" INTEGER,
    "tutorId" INTEGER,
    CONSTRAINT "attendance_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "students" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "attendance_classId_fkey" FOREIGN KEY ("classId") REFERENCES "classes" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "attendance_tutorId_fkey" FOREIGN KEY ("tutorId") REFERENCES "tutors" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_class_students" (
    "classId" INTEGER NOT NULL,
    "studentId" INTEGER NOT NULL,
    "enrolledAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "midtermGrade" TEXT,
    "finalGrade" TEXT,
    "attendancePercentage" INTEGER,
    "status" TEXT NOT NULL DEFAULT 'ENROLLED',

    PRIMARY KEY ("classId", "studentId"),
    CONSTRAINT "class_students_classId_fkey" FOREIGN KEY ("classId") REFERENCES "classes" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "class_students_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "students" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_class_students" ("classId", "enrolledAt", "finalGrade", "midtermGrade", "status", "studentId") SELECT "classId", "enrolledAt", "finalGrade", "midtermGrade", "status", "studentId" FROM "class_students";
DROP TABLE "class_students";
ALTER TABLE "new_class_students" RENAME TO "class_students";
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
    CONSTRAINT "students_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_students" ("address", "createdAt", "dateOfBirth", "email", "emergencyContact", "emergencyPhone", "enrollmentDate", "firstName", "gpa", "guardianEmail", "guardianName", "guardianPhone", "id", "isInternational", "lastName", "major", "minor", "nationality", "phone", "semester", "status", "studentId", "updatedAt", "userId", "year") SELECT "address", "createdAt", "dateOfBirth", "email", "emergencyContact", "emergencyPhone", "enrollmentDate", "firstName", "gpa", "guardianEmail", "guardianName", "guardianPhone", "id", "isInternational", "lastName", "major", "minor", "nationality", "phone", "semester", "status", "studentId", "updatedAt", "userId", "year" FROM "students";
DROP TABLE "students";
ALTER TABLE "new_students" RENAME TO "students";
CREATE UNIQUE INDEX "students_studentId_key" ON "students"("studentId");
CREATE UNIQUE INDEX "students_email_key" ON "students"("email");
CREATE UNIQUE INDEX "students_userId_key" ON "students"("userId");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE UNIQUE INDEX "attendance_studentId_classId_tutorId_date_type_key" ON "attendance"("studentId", "classId", "tutorId", "date", "type");

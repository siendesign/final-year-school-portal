-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_classes" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "classCode" TEXT NOT NULL,
    "className" TEXT NOT NULL,
    "description" TEXT,
    "credits" INTEGER NOT NULL DEFAULT 3,
    "capacity" INTEGER NOT NULL DEFAULT 30,
    "enrolled" INTEGER NOT NULL DEFAULT 0,
    "semester" TEXT NOT NULL,
    "year" INTEGER NOT NULL,
    "startDate" DATETIME NOT NULL,
    "endDate" DATETIME,
    "schedule" TEXT NOT NULL,
    "location" TEXT,
    "prerequisites" TEXT,
    "status" TEXT NOT NULL DEFAULT 'SCHEDULED',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "tutorId" INTEGER,
    "subjectId" INTEGER NOT NULL,
    "departmentId" INTEGER,
    CONSTRAINT "classes_tutorId_fkey" FOREIGN KEY ("tutorId") REFERENCES "tutors" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "classes_subjectId_fkey" FOREIGN KEY ("subjectId") REFERENCES "subjects" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "classes_departmentId_fkey" FOREIGN KEY ("departmentId") REFERENCES "departments" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_classes" ("capacity", "classCode", "className", "createdAt", "credits", "description", "endDate", "enrolled", "id", "location", "prerequisites", "schedule", "semester", "startDate", "status", "subjectId", "tutorId", "updatedAt", "year") SELECT "capacity", "classCode", "className", "createdAt", "credits", "description", "endDate", "enrolled", "id", "location", "prerequisites", "schedule", "semester", "startDate", "status", "subjectId", "tutorId", "updatedAt", "year" FROM "classes";
DROP TABLE "classes";
ALTER TABLE "new_classes" RENAME TO "classes";
CREATE UNIQUE INDEX "classes_classCode_key" ON "classes"("classCode");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

/*
  Warnings:

  - You are about to drop the `ChecklistIngreso` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropTable
PRAGMA foreign_keys=off;
DROP TABLE "ChecklistIngreso";
PRAGMA foreign_keys=on;

-- CreateTable
CREATE TABLE "PuntoChequeo" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "ordenId" INTEGER NOT NULL,
    "item" TEXT NOT NULL,
    "detalle" TEXT,
    "estado" TEXT NOT NULL DEFAULT 'SIN_MARCAR',
    CONSTRAINT "PuntoChequeo_ordenId_fkey" FOREIGN KEY ("ordenId") REFERENCES "Orden" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE TABLE "AdhesionEvidence" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "adhesionId" TEXT NOT NULL,
  "templateId" TEXT,
  "templateVersionHash" TEXT NOT NULL,
  "legalTextSnapshot" TEXT NOT NULL,
  "consentSnapshot" TEXT NOT NULL,
  "signatureDataUrl" TEXT NOT NULL,
  "signatureHash" TEXT NOT NULL,
  "signedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "donorCopySentAt" DATETIME,
  "clientCopySentAt" DATETIME,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "AdhesionEvidence_adhesionId_fkey"
    FOREIGN KEY ("adhesionId") REFERENCES "Adhesion" ("id")
    ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE UNIQUE INDEX "AdhesionEvidence_adhesionId_key" ON "AdhesionEvidence"("adhesionId");

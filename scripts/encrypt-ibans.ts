/**
 * Migration script: Encrypt all existing plain-text IBANs in the database.
 *
 * Usage:
 *   ENCRYPTION_KEY=<your-64-hex-chars-key> npx tsx scripts/encrypt-ibans.ts
 *
 * This script is idempotent — already encrypted IBANs are skipped.
 */

import { PrismaClient } from "@prisma/client"
import { encryptIban, needsEncryption } from "../src/lib/iban.service"

async function main() {
  if (!process.env.ENCRYPTION_KEY) {
    console.error("❌ ENCRYPTION_KEY is required.")
    console.error(
      '   Generate with: node -e "console.log(require(\'crypto\').randomBytes(32).toString(\'hex\'))"'
    )
    process.exit(1)
  }

  const prisma = new PrismaClient()

  try {
    const adhesions = await prisma.adhesion.findMany({
      select: { id: true, iban: true },
    })

    let migrated = 0
    let skipped = 0

    for (const adhesion of adhesions) {
      if (needsEncryption(adhesion.iban)) {
        const encrypted = encryptIban(adhesion.iban)
        await prisma.adhesion.update({
          where: { id: adhesion.id },
          data: { iban: encrypted },
        })
        migrated++
      } else {
        skipped++
      }
    }

    console.log(`✅ Migration terminée:`)
    console.log(`   - ${migrated} IBANs chiffrés`)
    console.log(`   - ${skipped} déjà chiffrés (ignorés)`)
    console.log(`   - ${adhesions.length} total`)
  } finally {
    await prisma.$disconnect()
  }
}

main().catch((e) => {
  console.error("❌ Erreur:", e)
  process.exit(1)
})

import { PrismaLibSql } from "@prisma/adapter-libsql"
import { PrismaClient } from "@prisma/client"

const adapter = new PrismaLibSql({ url: "file:prisma/dev.db" })
const prisma = new PrismaClient({ adapter })

/**
 * Simule ce que le cron /api/onboarding/cron fait :
 * traite les étapes planifiées dont la date est passée.
 */
async function main() {
  const now = new Date()
  console.log(`\n⏰ Cron onboarding exécuté à ${now.toLocaleString("fr-FR")}\n`)

  // Récupérer les étapes en attente
  const pendingSteps = await prisma.onboardingStep.findMany({
    where: {
      status: "SCHEDULED",
      scheduledAt: { lte: now },
    },
    include: {
      onboarding: {
        include: {
          adhesion: {
            select: {
              donorFirstName: true,
              donorLastName: true,
              donorEmail: true,
              donorPhone: true,
              monthlyAmount: true,
            },
          },
        },
      },
    },
    orderBy: { scheduledAt: "asc" },
    take: 50,
  })

  console.log(`📋 ${pendingSteps.length} étapes à traiter\n`)

  let executed = 0
  let failed = 0

  for (const step of pendingSteps) {
    const donor = step.onboarding?.adhesion
    const donorName = donor
      ? `${donor.donorFirstName} ${donor.donorLastName}`
      : "[inconnu]"

    try {
      // Simuler l'envoi selon le canal
      switch (step.channel) {
        case "EMAIL":
          console.log(
            `  📧 EMAIL → ${donor?.donorEmail ?? "?"} | ${step.stepType} | ${donorName}`
          )
          console.log(
            `     [DRY-RUN] Template envoyé avec données: { firstName: "${donor?.donorFirstName}", amount: ${donor?.monthlyAmount} }`
          )
          break
        case "SMS":
          console.log(
            `  📱 SMS → ${donor?.donorPhone ?? "?"} | ${step.stepType} | ${donorName}`
          )
          console.log(
            `     [DRY-RUN] SMS envoyé: "Bonjour ${donor?.donorFirstName}, ..."`
          )
          break
        case "PHONE":
          console.log(
            `  📞 TÂCHE APPEL → ${donorName} | ${step.stepType}`
          )
          console.log(`     [ACTION MANUELLE] Appeler ${donor?.donorPhone ?? "pas de tel"}`)
          break
        default:
          console.log(`  ⚙️  SYSTEM | ${step.stepType} | ${donorName}`)
      }

      // Marquer comme exécuté
      await prisma.onboardingStep.update({
        where: { id: step.id },
        data: { status: "EXECUTED", executedAt: now },
      })

      // Mettre à jour l'onboarding selon le type d'étape
      if (step.onboarding) {
        const updateData: Record<string, unknown> = { touchpoints: { increment: 1 } }

        switch (step.stepType) {
          case "CONFIRMATION_EMAIL":
            updateData.status = "CONFIRMATION_SENT"
            updateData.confirmationSentAt = now
            break
          case "WELCOME_KIT":
            updateData.status = "KIT_SENT"
            updateData.kitSentAt = now
            break
          case "PRE_DEBIT_REMINDER_EMAIL":
          case "PRE_DEBIT_REMINDER_SMS":
            updateData.status = "REMINDER_SENT"
            updateData.reminderSentAt = now
            break
        }

        await prisma.donorOnboarding.update({
          where: { id: step.onboarding.id },
          data: updateData,
        })
      }

      executed++
    } catch (error) {
      console.log(`  ❌ ERREUR | ${step.stepType} | ${donorName}: ${error}`)
      await prisma.onboardingStep.update({
        where: { id: step.id },
        data: { status: "FAILED", result: String(error) },
      })
      failed++
    }

    console.log("")
  }

  // Résumé
  console.log("─".repeat(50))
  console.log(`\n✅ Résultat: ${executed} exécutées, ${failed} échouées`)

  // Stats post-exécution
  const remaining = await prisma.onboardingStep.count({
    where: { status: "SCHEDULED" },
  })
  console.log(`📊 Étapes restantes en attente: ${remaining}`)

  // Funnel actuel
  const statuses = await prisma.donorOnboarding.groupBy({
    by: ["status"],
    _count: { id: true },
  })
  type OnboardingStatusGroup = (typeof statuses)[number]
  console.log(`\n📈 Pipeline actuel:`)
  for (const s of statuses.sort((a: OnboardingStatusGroup, b: OnboardingStatusGroup) => a.status.localeCompare(b.status))) {
    const bar = "█".repeat(s._count.id * 2)
    console.log(`   ${s.status.padEnd(22)} ${bar} ${s._count.id}`)
  }
  console.log("")

  await prisma.$disconnect()
}

main().catch(console.error)

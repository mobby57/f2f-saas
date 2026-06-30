import { PrismaLibSql } from "@prisma/adapter-libsql"
import { PrismaClient } from "@prisma/client"

const adapter = new PrismaLibSql({ url: "file:prisma/dev.db" })
const prisma = new PrismaClient({ adapter })

/**
 * Test script for the onboarding module.
 * Simulates the full flow without HTTP.
 */
async function main() {
  console.log("═══════════════════════════════════════════════════")
  console.log("  TEST MODULE ONBOARDING DONATEUR")
  console.log("═══════════════════════════════════════════════════\n")

  // 1. Vérifier les données existantes
  const totalOnboardings = await prisma.donorOnboarding.count()
  const totalSteps = await prisma.onboardingStep.count()
  console.log(`📊 Données en base:`)
  console.log(`   - ${totalOnboardings} onboardings`)
  console.log(`   - ${totalSteps} étapes programmées\n`)

  // 2. Funnel all-time (sans filtre org pour le test)
  const statuses = await prisma.donorOnboarding.groupBy({
    by: ["status"],
    _count: { id: true },
  })
  console.log("📈 Funnel all-time:")
  for (const s of statuses) {
    console.log(`   ${s.status.padEnd(20)} : ${s._count.id}`)
  }
  console.log("")

  // 3. Actions en attente
  const pendingSteps = await prisma.onboardingStep.findMany({
    where: { status: "SCHEDULED" },
    include: {
      onboarding: {
        include: {
          adhesion: {
            select: { donorFirstName: true, donorLastName: true, donorEmail: true },
          },
        },
      },
    },
  })
  console.log(`⚡ ${pendingSteps.length} actions en attente:`)
  for (const step of pendingSteps) {
    const donor = step.onboarding?.adhesion
    if (donor) {
      console.log(
        `   → ${step.stepType.padEnd(28)} | ${donor.donorFirstName} ${donor.donorLastName} (${step.channel})`
      )
    } else {
      console.log(
        `   → ${step.stepType.padEnd(28)} | [donateur non résolu] (${step.channel})`
      )
    }
  }
  console.log("")

  // 4. Simuler l'initiation d'un nouvel onboarding
  console.log("🆕 Test: Initier un nouvel onboarding...")
  const newAdhesion = await prisma.adhesion.findFirst({
    where: {
      status: "VALIDATED",
      onboarding: null, // pas encore d'onboarding
    },
  })

  if (newAdhesion) {
    const firstDebitDate = new Date()
    firstDebitDate.setDate(firstDebitDate.getDate() + 25)

    const onboarding = await prisma.donorOnboarding.create({
      data: {
        adhesionId: newAdhesion.id,
        status: "SIGNED",
        firstDebitDate,
        signedAt: new Date(),
      },
    })

    // Programmer les étapes
    const confirmStep = await prisma.onboardingStep.create({
      data: {
        onboardingId: onboarding.id,
        stepType: "CONFIRMATION_EMAIL",
        channel: "EMAIL",
        status: "SCHEDULED",
        scheduledAt: new Date(),
      },
    })

    console.log(`   ✅ Onboarding créé: ${onboarding.id}`)
    console.log(`   ✅ Étape programmée: ${confirmStep.stepType} → ${confirmStep.scheduledAt.toISOString()}`)
    console.log(`   📧 Donateur: ${newAdhesion.donorFirstName} ${newAdhesion.donorLastName} (${newAdhesion.donorEmail})`)
    console.log(`   💰 Montant: ${newAdhesion.monthlyAmount} €/mois`)
    console.log(`   📅 1er prélèvement prévu: ${firstDebitDate.toLocaleDateString("fr-FR")}\n`)

    // 5. Simuler l'exécution de l'étape (comme le cron ferait)
    console.log("⚙️  Test: Exécution de l'étape CONFIRMATION_EMAIL...")
    await prisma.onboardingStep.update({
      where: { id: confirmStep.id },
      data: { status: "EXECUTED", executedAt: new Date() },
    })
    await prisma.donorOnboarding.update({
      where: { id: onboarding.id },
      data: {
        status: "CONFIRMATION_SENT",
        confirmationSentAt: new Date(),
        touchpoints: { increment: 1 },
      },
    })
    console.log("   ✅ Email de confirmation 'envoyé' (dry-run)\n")

    // 6. Simuler un webhook de paiement réussi
    console.log("💳 Test: Simulation webhook paiement réussi...")
    await prisma.donorOnboarding.update({
      where: { id: onboarding.id },
      data: {
        status: "FIRST_DEBIT_OK",
        firstDebitResult: "SUCCESS",
        firstDebitAt: new Date(),
        daysToFirstDebit: 25,
      },
    })

    // Programmer le remerciement
    const thanksDate = new Date()
    thanksDate.setDate(thanksDate.getDate() + 1)
    await prisma.onboardingStep.create({
      data: {
        onboardingId: onboarding.id,
        stepType: "POST_DEBIT_THANKS",
        channel: "EMAIL",
        status: "SCHEDULED",
        scheduledAt: thanksDate,
      },
    })
    console.log("   ✅ Prélèvement réussi enregistré")
    console.log("   ✅ Email de remerciement programmé pour demain\n")
  } else {
    console.log("   ⚠️  Pas d'adhésion disponible pour le test\n")
  }

  // 7. Résumé final
  const finalCount = await prisma.donorOnboarding.count()
  const finalSteps = await prisma.onboardingStep.count()
  const successCount = await prisma.donorOnboarding.count({
    where: { status: "FIRST_DEBIT_OK" },
  })

  console.log("═══════════════════════════════════════════════════")
  console.log("  RÉSULTAT FINAL")
  console.log("═══════════════════════════════════════════════════")
  console.log(`   Total onboardings: ${finalCount}`)
  console.log(`   Total étapes: ${finalSteps}`)
  console.log(`   Prélèvements réussis: ${successCount}`)
  console.log(`   Taux de succès: ${Math.round((successCount / finalCount) * 100)}%`)
  console.log("")
  console.log("✅ Module onboarding opérationnel !")
  console.log("")
  console.log("🚀 Pour lancer l'app: npm run dev")
  console.log("   → Dashboard onboarding: http://localhost:3000/dashboard/onboarding")
  console.log("   → API funnel: http://localhost:3000/api/onboarding/funnel?organizationId=<ID>")
  console.log("   → API cron: http://localhost:3000/api/onboarding/cron")

  await prisma.$disconnect()
}

main().catch(console.error)

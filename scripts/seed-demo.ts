/**
 * Seed données de démonstration réalistes
 * 
 * Simule 6 mois d'activité pour une présentation ONG (Greenpeace)
 * avec des données crédibles : adhésions progressives, attrition réaliste,
 * certification qui évolue, facturation, etc.
 * 
 * Usage : npx tsx scripts/seed-demo.ts
 */

import { PrismaLibSql } from "@prisma/adapter-libsql"
import { PrismaClient } from "@prisma/client"
import { hash } from "bcryptjs"

const adapter = new PrismaLibSql({
  url: process.env.DATABASE_URL || "file:prisma/dev.db",
  authToken: process.env.DATABASE_AUTH_TOKEN,
})

const prisma = new PrismaClient({ adapter })

async function main() {
  console.log("🎬 Seed données de démonstration (6 mois d'historique)...\n")

  const pwd = await hash("demo2026", 12)

  // ─── ONG CLIENTE : GREENPEACE ─────────────────────────────────────
  // (On ne crée pas d'org pour l'ONG, c'est MS Conseil qui est l'org racine)
  const clientUser = await prisma.user.upsert({
    where: { email: "demo-ong@greenpeace.fr" },
    update: {},
    create: {
      email: "demo-ong@greenpeace.fr",
      name: "Marie Dupont (Greenpeace)",
      role: "CLIENT",
      passwordHash: pwd,
    },
  })
  console.log("🏛️  Compte ONG créé : demo-ong@greenpeace.fr / demo2026")

  // ─── ADMIN MS CONSEIL ─────────────────────────────────────────────
  const adminUser = await prisma.user.upsert({
    where: { email: "moro@ms-conseil.fr" },
    update: {},
    create: {
      email: "moro@ms-conseil.fr",
      name: "Moro Sidibé",
      role: "ADMIN",
      passwordHash: pwd,
    },
  })
  console.log("🎛️  Compte Admin : moro@ms-conseil.fr / demo2026")

  // ─── CONTRAT GREENPEACE ───────────────────────────────────────────
  const contrat = await prisma.contract.upsert({
    where: { reference: "CTR-2026-GP-001" },
    update: {},
    create: {
      reference: "CTR-2026-GP-001",
      clientName: "Greenpeace France",
      clientSiret: "33322211100088",
      clientContact: "Marie Dupont",
      clientEmail: "partenariats@greenpeace.fr",
      clientPhone: "+33 1 80 96 00 00",
      description: "Campagne nationale F2F 2026 — Rue + PAP — IDF, Rhône-Alpes, PACA",
      zones: JSON.stringify(["IDF", "Rhône-Alpes", "PACA"]),
      volumeTarget: 1200,
      monthlyTarget: 200,
      pricePerAdhesion: 260,
      retrocession: 230,
      msMargin: 30,
      startDate: new Date("2026-01-15"),
      endDate: new Date("2026-07-31"),
      status: "IN_PROGRESS",
      signedAt: new Date("2026-01-10"),
    },
  })
  console.log("📄 Contrat Greenpeace créé (1200 adhésions cible, Jan-Juil 2026)")

  // ─── 3 PME PARTENAIRES AVEC HISTORIQUE ────────────────────────────
  const pmes = [
    { name: "Impulse Sales", city: "Lyon", zone: "Rhône-Alpes", volume: 500, realized: 412, certLevel: "GOLD", survM3: 0.83, survM6: 0.76 },
    { name: "ActionTerrain", city: "Marseille", zone: "PACA", volume: 400, realized: 298, certLevel: "SILVER", survM3: 0.79, survM6: 0.67 },
    { name: "CitéCollecte", city: "Paris", zone: "IDF", volume: 300, realized: 187, certLevel: "BRONZE", survM3: 0.72, survM6: null },
  ]

  for (const pme of pmes) {
    const org = await prisma.organization.upsert({
      where: { id: `demo-${pme.name.toLowerCase().replace(/\s/g, "-")}` },
      update: {},
      create: {
        id: `demo-${pme.name.toLowerCase().replace(/\s/g, "-")}`,
        name: pme.name,
        address: `${pme.city}`,
        email: `contact@${pme.name.toLowerCase().replace(/\s/g, "")}.fr`,
        revenuePerAdhesion: 260,
        orgShare: 230,
        agencyShare: 30,
      },
    })

    // Manager
    await prisma.user.upsert({
      where: { email: `manager@${pme.name.toLowerCase().replace(/\s/g, "")}.fr` },
      update: {},
      create: {
        email: `manager@${pme.name.toLowerCase().replace(/\s/g, "")}.fr`,
        name: `Manager ${pme.name}`,
        role: "MANAGER",
        passwordHash: pwd,
        organizationId: org.id,
      },
    })

    // Attribution
    await prisma.contractAssignment.create({
      data: {
        contractId: contrat.id,
        organizationId: org.id,
        volumeAssigned: pme.volume,
        volumeRealized: pme.realized,
        qualityScore: Math.round(pme.survM3 * 100),
        zonesAssigned: JSON.stringify([pme.zone]),
        status: "ACTIVE",
        startDate: new Date("2026-01-20"),
      },
    })

    // Certification
    await prisma.certification.create({
      data: {
        organizationId: org.id,
        level: pme.certLevel as any,
        survivalM3: pme.survM3,
        survivalM6: pme.survM6,
        complianceRate: 0.90,
        auditScore: pme.certLevel === "GOLD" ? 84 : pme.certLevel === "SILVER" ? 72 : 64,
        evaluatedAt: new Date("2026-06-01"),
        validUntil: new Date("2027-06-01"),
      },
    })

    // Campagne
    const campaign = await prisma.campaign.create({
      data: {
        name: `Greenpeace ${pme.zone} — ${contrat.reference}`,
        client: "Greenpeace France",
        budget: pme.volume * 260,
        startDate: new Date("2026-01-20"),
        endDate: new Date("2026-07-31"),
        status: "ACTIVE",
        organizationId: org.id,
        contractId: contrat.id,
      },
    })

    // Équipe
    const team = await prisma.team.create({
      data: {
        name: `Équipe ${pme.city}`,
        organizationId: org.id,
        capacity: 10,
      },
    })

    // Collecteurs
    const collecteurs = []
    for (let i = 1; i <= 5; i++) {
      const c = await prisma.user.create({
        data: {
          email: `collecteur${i}@${pme.name.toLowerCase().replace(/\s/g, "")}.fr`,
          name: `Collecteur ${i} (${pme.city})`,
          role: "FIELD",
          passwordHash: pwd,
          organizationId: org.id,
          teamId: team.id,
        },
      })
      collecteurs.push(c)
    }

    // Adhésions réalistes sur 6 mois
    const months = [
      { month: 1, count: Math.round(pme.realized * 0.12) },
      { month: 2, count: Math.round(pme.realized * 0.18) },
      { month: 3, count: Math.round(pme.realized * 0.20) },
      { month: 4, count: Math.round(pme.realized * 0.20) },
      { month: 5, count: Math.round(pme.realized * 0.17) },
      { month: 6, count: Math.round(pme.realized * 0.13) },
    ]

    for (const m of months) {
      for (let i = 0; i < m.count; i++) {
        const day = Math.floor(Math.random() * 28) + 1
        const createdAt = new Date(2026, m.month - 1, day)
        const recruiter = collecteurs[Math.floor(Math.random() * collecteurs.length)]

        // Survie réaliste
        const rand = Math.random()
        const oneMonthOk = rand < (pme.survM3 + 0.05) ? true : rand > 0.92 ? false : null
        const threeMonthOk = m.month <= 4 ? (rand < pme.survM3 ? true : rand > 0.85 ? false : null) : null
        const sixMonthOk = m.month <= 1 && pme.survM6 ? (rand < pme.survM6 ? true : false) : null

        await prisma.adhesion.create({
          data: {
            campaignId: campaign.id,
            recruiterId: recruiter.id,
            donorFirstName: `Donateur${i + 1}`,
            donorLastName: `Test-${pme.city}`,
            donorEmail: `donateur${i + 1}.${m.month}@example.com`,
            donorPhone: `+33 6 ${String(Math.floor(Math.random() * 90000000) + 10000000)}`,
            iban: "FR7630006000011234567890189",
            ibanValid: true,
            monthlyAmount: 15 + Math.floor(Math.random() * 20),
            status: "VALIDATED",
            validatedAt: new Date(createdAt.getTime() + 2 * 24 * 60 * 60 * 1000),
            oneMonthOk,
            threeMonthOk,
            sixMonthOk,
            createdAt,
          },
        })
      }
    }

    console.log(`  🤝 ${pme.name} : ${pme.realized} adhésions (${pme.certLevel}) — zone ${pme.zone}`)
  }

  // ─── STATS FINALES ────────────────────────────────────────────────
  const totalAdhesions = await prisma.adhesion.count()
  const totalOrgs = await prisma.organization.count()
  const totalUsers = await prisma.user.count()

  console.log("\n" + "─".repeat(50))
  console.log("📊 Données de démo créées :")
  console.log(`   • ${totalOrgs} organisations`)
  console.log(`   • ${totalUsers} utilisateurs`)
  console.log(`   • ${totalAdhesions} adhésions (6 mois d'historique)`)
  console.log(`   • 1 contrat actif (Greenpeace, 1200 cible)`)
  console.log(`   • 3 PME certifiées (Gold, Silver, Bronze)`)
  console.log("")
  console.log("🔐 Comptes de démonstration :")
  console.log("   Admin MS Conseil : moro@ms-conseil.fr / demo2026")
  console.log("   Client ONG :       demo-ong@greenpeace.fr / demo2026")
  console.log("   Manager PME :      manager@impulsesales.fr / demo2026")
  console.log("")
  console.log("🎯 Parcours de démo suggéré :")
  console.log("   1. Login admin → /dashboard/orchestrator (vue réseau)")
  console.log("   2. /dashboard/orchestrator/contracts (contrat GP)")
  console.log("   3. /dashboard/orchestrator/partners (3 PME labellisées)")
  console.log("   4. /dashboard/quality (Quality Engine)")
  console.log("   5. Login ONG → /dashboard/client/portal (vue transparente)")
  console.log("   6. /partners (page publique réseau)")
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())

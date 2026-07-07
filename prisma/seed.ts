import { PrismaLibSql } from "@prisma/adapter-libsql"
import { PrismaClient } from "@prisma/client"
import { hash } from "bcryptjs"

const adapter = new PrismaLibSql({
  url: process.env.DATABASE_URL || "file:prisma/dev.db",
  authToken: process.env.DATABASE_AUTH_TOKEN,
})

const prisma = new PrismaClient({ adapter })

// Pre-hash password for seed (cost 12)
async function hashPassword(pwd: string) {
  return hash(pwd, 12)
}

async function main() {
  // Disable FK checks for clean slate
  await prisma.$executeRawUnsafe("PRAGMA foreign_keys = OFF")

  // Clean all tables
  await prisma.checkin.deleteMany()
  await prisma.invoiceLine.deleteMany()
  await prisma.invoice.deleteMany()
  await prisma.mission.deleteMany()
  await prisma.adhesion.deleteMany()
  await prisma.donation.deleteMany()
  await prisma.formTemplate.deleteMany()
  await prisma.auditLog.deleteMany()
  await prisma.campaign.deleteMany()
  await prisma.user.deleteMany()
  await prisma.team.deleteMany()
  await prisma.organization.deleteMany()

  // Re-enable FK checks
  await prisma.$executeRawUnsafe("PRAGMA foreign_keys = ON")

  console.log("🧹 Database cleaned")

  // ─── ORGANISATION ─────────────────────────────────────────────────
  const org = await prisma.organization.create({
    data: {
      name: "F2F Agency Paris",
      siret: "12345678901234",
      address: "42 rue de la Paix, 75002 Paris",
      email: "contact@f2f-agency.fr",
      phone: "+33 1 42 00 00 00",
      revenuePerAdhesion: 260,
      orgShare: 230,
      agencyShare: 30,
    },
  })
  console.log("🏢 Organization created:", org.name)

  // ─── USERS ────────────────────────────────────────────────────────
  const defaultHash = await hashPassword("admin")

  const admin = await prisma.user.create({
    data: {
      email: "admin@f2f.com",
      name: "Sophie Martin",
      role: "ADMIN",
      passwordHash: defaultHash,
      organizationId: org.id,
    },
  })

  const manager = await prisma.user.create({
    data: {
      email: "manager@f2f.com",
      name: "Thomas Dubois",
      role: "MANAGER",
      passwordHash: defaultHash,
      organizationId: org.id,
    },
  })

  const recruiters = await Promise.all([
    prisma.user.create({
      data: { email: "lucas@f2f.com", name: "Lucas Bernard", role: "FIELD", passwordHash: defaultHash, organizationId: org.id },
    }),
    prisma.user.create({
      data: { email: "emma@f2f.com", name: "Emma Leroy", role: "FIELD", passwordHash: defaultHash, organizationId: org.id },
    }),
    prisma.user.create({
      data: { email: "hugo@f2f.com", name: "Hugo Moreau", role: "FIELD", passwordHash: defaultHash, organizationId: org.id },
    }),
    prisma.user.create({
      data: { email: "lea@f2f.com", name: "Léa Petit", role: "FIELD", passwordHash: defaultHash, organizationId: org.id },
    }),
    prisma.user.create({
      data: { email: "nathan@f2f.com", name: "Nathan Simon", role: "FIELD", passwordHash: defaultHash, organizationId: org.id },
    }),
  ])

  const client = await prisma.user.create({
    data: {
      email: "client@greenpeace.org",
      name: "Greenpeace France",
      role: "CLIENT",
      passwordHash: defaultHash,
      organizationId: org.id,
    },
  })

  console.log("👤 Users created:", 8)

  // ─── TEAM ─────────────────────────────────────────────────────────
  const team = await prisma.team.create({
    data: {
      name: "Équipe Île-de-France",
      organizationId: org.id,
      managerId: manager.id,
    },
  })

  // Assign recruiters to team
  for (const r of recruiters) {
    await prisma.user.update({
      where: { id: r.id },
      data: { teamId: team.id },
    })
  }
  console.log("👥 Team created with 5 recruiters")

  // ─── CAMPAIGNS ────────────────────────────────────────────────────
  const campaignGreenpeace = await prisma.campaign.create({
    data: {
      name: "Greenpeace Climat 2027",
      client: "Greenpeace France",
      budget: 500000,
      startDate: new Date("2027-01-15"),
      status: "ACTIVE",
      organizationId: org.id,
    },
  })

  const campaignMSF = await prisma.campaign.create({
    data: {
      name: "MSF Urgences",
      client: "Médecins Sans Frontières",
      budget: 350000,
      startDate: new Date("2027-02-01"),
      status: "ACTIVE",
      organizationId: org.id,
    },
  })

  const campaignUnicef = await prisma.campaign.create({
    data: {
      name: "UNICEF Éducation",
      client: "UNICEF France",
      budget: 250000,
      startDate: new Date("2027-03-01"),
      status: "DRAFT",
      organizationId: org.id,
    },
  })

  console.log("🎯 Campaigns created:", 3)

  // ─── MISSIONS ─────────────────────────────────────────────────────
  const today = new Date()
  const tomorrow = new Date(today)
  tomorrow.setDate(tomorrow.getDate() + 1)

  const mission1 = await prisma.mission.create({
    data: {
      date: today,
      location: "Gare du Nord, Paris",
      teamId: team.id,
      campaignId: campaignGreenpeace.id,
      status: "IN_PROGRESS",
    },
  })

  const mission2 = await prisma.mission.create({
    data: {
      date: tomorrow,
      location: "Place de la République, Paris",
      teamId: team.id,
      campaignId: campaignGreenpeace.id,
      status: "PLANNED",
    },
  })

  await prisma.mission.create({
    data: {
      date: tomorrow,
      location: "Châtelet-Les Halles, Paris",
      teamId: team.id,
      campaignId: campaignMSF.id,
      status: "PLANNED",
    },
  })

  console.log("📍 Missions created:", 3)

  // ─── ADHESIONS (today + past) ─────────────────────────────────────
  const firstNames = ["Marie", "Jean", "Pierre", "Claire", "Antoine", "Julie", "Nicolas", "Camille", "Alexandre", "Isabelle", "François", "Nathalie", "Philippe", "Valérie", "Christophe", "Sandrine", "Laurent", "Céline", "Stéphane", "Aurélie"]
  const lastNames = ["Dupont", "Martin", "Durand", "Lefebvre", "Michel", "Garcia", "David", "Bertrand", "Roux", "Vincent", "Fournier", "Morel", "Girard", "Lambert", "Bonnet", "Francois", "Mercier", "Dupuis", "Robin", "Clement"]

  let adhesionCount = 0

  // Adhésions d'aujourd'hui (pour tester "Ma journée")
  for (let i = 0; i < 12; i++) {
    const recruiter = recruiters[i % recruiters.length]
    const status = i < 8 ? "VALIDATED" : i < 10 ? "PENDING" : "REJECTED"

    await prisma.adhesion.create({
      data: {
        campaignId: campaignGreenpeace.id,
        recruiterId: recruiter.id,
        donorFirstName: firstNames[i],
        donorLastName: lastNames[i],
        donorEmail: `${firstNames[i].toLowerCase()}.${lastNames[i].toLowerCase()}@email.com`,
        donorPhone: `06 ${String(Math.floor(Math.random() * 100)).padStart(2, "0")} ${String(Math.floor(Math.random() * 100)).padStart(2, "0")} ${String(Math.floor(Math.random() * 100)).padStart(2, "0")} ${String(Math.floor(Math.random() * 100)).padStart(2, "0")}`,
        iban: "FR76 3000 6000 0112 3456 7890 189",
        ibanValid: true,
        monthlyAmount: [10, 15, 20, 30][Math.floor(Math.random() * 4)],
        status,
        validatedAt: status === "VALIDATED" ? new Date() : null,
      },
    })
    adhesionCount++
  }

  // Adhésions passées (pour tester facturation + qualité)
  for (let i = 0; i < 45; i++) {
    const recruiter = recruiters[i % recruiters.length]
    const daysAgo = Math.floor(Math.random() * 180) + 7
    const createdAt = new Date()
    createdAt.setDate(createdAt.getDate() - daysAgo)

    const isCancelled = Math.random() < 0.15
    const status = isCancelled ? "CANCELLED" : "VALIDATED"

    await prisma.adhesion.create({
      data: {
        campaignId: i % 3 === 0 ? campaignMSF.id : campaignGreenpeace.id,
        recruiterId: recruiter.id,
        donorFirstName: firstNames[i % 20],
        donorLastName: lastNames[(i + 5) % 20],
        donorEmail: `donor${i}@email.com`,
        donorPhone: "06 00 00 00 00",
        iban: "FR76 3000 6000 0112 3456 7890 189",
        ibanValid: true,
        monthlyAmount: [10, 15, 20, 25, 30][Math.floor(Math.random() * 5)],
        status,
        validatedAt: status === "VALIDATED" ? createdAt : null,
        cancelledAt: isCancelled ? new Date(createdAt.getTime() + 30 * 24 * 60 * 60 * 1000) : null,
        cancellationReason: isCancelled ? "Prélèvement rejeté" : null,
        oneMonthOk: daysAgo > 30 ? (Math.random() > 0.1 ? true : null) : null,
        threeMonthOk: daysAgo > 90 ? (Math.random() > 0.2 ? true : null) : null,
        sixMonthOk: daysAgo > 180 ? (Math.random() > 0.3 ? true : null) : null,
        createdAt,
      },
    })
    adhesionCount++
  }

  console.log("📋 Adhesions created:", adhesionCount)

  // ─── INVOICES ─────────────────────────────────────────────────────
  const lastMonth = new Date()
  lastMonth.setMonth(lastMonth.getMonth() - 1)
  const lastMonthStart = new Date(lastMonth.getFullYear(), lastMonth.getMonth(), 1)
  const lastMonthEnd = new Date(lastMonth.getFullYear(), lastMonth.getMonth() + 1, 0)

  const invoice = await prisma.invoice.create({
    data: {
      organizationId: org.id,
      number: "F2F-AGEN-202706-A1B2",
      periodStart: lastMonthStart,
      periodEnd: lastMonthEnd,
      totalGross: 35 * 260,
      totalOrgShare: 35 * 230,
      totalAgency: 35 * 30,
      adhesionCount: 35,
      status: "PAID",
      issuedAt: new Date(lastMonthEnd.getTime() + 2 * 24 * 60 * 60 * 1000),
      paidAt: new Date(lastMonthEnd.getTime() + 10 * 24 * 60 * 60 * 1000),
      lines: {
        create: [
          { description: "Adhésions validées (35 × 260€)", quantity: 35, unitPrice: 260, total: 9100, type: "ADHESION_REVENUE" },
          { description: "Part ONG (35 × 230€)", quantity: 35, unitPrice: 230, total: 8050, type: "ORG_SHARE" },
          { description: "Marge agence (35 × 30€)", quantity: 35, unitPrice: 30, total: 1050, type: "AGENCY_MARGIN" },
        ],
      },
    },
  })

  await prisma.invoice.create({
    data: {
      organizationId: org.id,
      number: "F2F-AGEN-202707-C3D4",
      periodStart: new Date(today.getFullYear(), today.getMonth(), 1),
      periodEnd: today,
      totalGross: 8 * 260,
      totalOrgShare: 8 * 230,
      totalAgency: 8 * 30,
      adhesionCount: 8,
      status: "DRAFT",
      lines: {
        create: [
          { description: "Adhésions validées (8 × 260€)", quantity: 8, unitPrice: 260, total: 2080, type: "ADHESION_REVENUE" },
          { description: "Part ONG (8 × 230€)", quantity: 8, unitPrice: 230, total: 1840, type: "ORG_SHARE" },
          { description: "Marge agence (8 × 30€)", quantity: 8, unitPrice: 30, total: 240, type: "AGENCY_MARGIN" },
        ],
      },
    },
  })

  console.log("🧾 Invoices created:", 2)

  // ─── CHECKINS ─────────────────────────────────────────────────────
  for (const r of recruiters.slice(0, 3)) {
    await prisma.checkin.create({
      data: {
        userId: r.id,
        missionId: mission1.id,
        checkInAt: new Date(today.setHours(9, 0, 0, 0)),
        latitude: 48.8809,
        longitude: 2.3553,
      },
    })
  }
  console.log("📍 Checkins created:", 3)

  // ─── FORM TEMPLATE (exemple Greenpeace) ───────────────────────────
  await prisma.formTemplate.create({
    data: {
      organizationId: org.id,
      name: "Formulaire Greenpeace 2026",
      isDefault: true,
      primaryColor: "#00a651",
      legalText: "Greenpeace France — Association loi 1901. En signant ce mandat, vous autorisez Greenpeace France (ICS FR00ZZZ000000) à envoyer des instructions à votre banque pour débiter votre compte.",
      fieldsConfig: JSON.stringify({
        fields: [
          { id: "firstName", mapping: "donorFirstName", order: 1, step: 1, type: "text", required: true, label: "Prénom", placeholder: "Prénom" },
          { id: "lastName", mapping: "donorLastName", order: 2, step: 1, type: "text", required: true, label: "Nom", placeholder: "Nom de famille" },
          { id: "email", mapping: "donorEmail", order: 3, step: 1, type: "email", required: true, label: "Email", placeholder: "email@exemple.com" },
          { id: "phone", mapping: "donorPhone", order: 4, step: 1, type: "phone", required: false, label: "Téléphone", placeholder: "06 12 34 56 78" },
          { id: "birthDate", mapping: "custom", order: 5, step: 1, type: "date", required: false, label: "Date de naissance" },
          { id: "sourceContact", mapping: "custom", order: 6, step: 1, type: "select", required: true, label: "Comment avez-vous connu Greenpeace ?", options: ["Rue / terrain", "Réseaux sociaux", "Bouche à oreille", "Médias", "Événement", "Autre"] },
          { id: "iban", mapping: "iban", order: 10, step: 2, type: "iban", required: true, label: "IBAN", placeholder: "FR76 3000 6000 0112 3456 7890 189", validation: { minLength: 14 } },
          { id: "monthlyAmount", mapping: "monthlyAmount", order: 11, step: 2, type: "number", required: true, label: "Montant mensuel (€)", defaultValue: 20, validation: { min: 5, max: 500 } },
          { id: "frequency", mapping: "custom", order: 12, step: 2, type: "radio", required: true, label: "Fréquence de don", options: ["Mensuel", "Trimestriel", "Annuel"] },
          { id: "consentNewsletter", mapping: "custom", order: 20, step: 3, type: "checkbox", required: false, label: "J'accepte de recevoir les actualités Greenpeace par email" },
          { id: "consentSms", mapping: "custom", order: 21, step: 3, type: "checkbox", required: false, label: "J'accepte de recevoir des SMS d'information" },
        ],
        steps: {
          1: { title: "Vos informations", description: "Pour mieux vous connaître" },
          2: { title: "Votre don", description: "Montant et coordonnées bancaires" },
          3: { title: "Confirmation", description: "Greenpeace France — Mandat de prélèvement SEPA" },
        },
      }),
    },
  })
  console.log("📝 Form template created: Greenpeace 2026")

  console.log("\n✅ Seed completed!")
  console.log("\n📧 Login credentials:")
  console.log("  Admin:     admin@f2f.com")
  console.log("  Manager:   manager@f2f.com")
  console.log("  Recruiter: lucas@f2f.com / emma@f2f.com / hugo@f2f.com / lea@f2f.com / nathan@f2f.com")
  console.log("  Client:    client@greenpeace.org")
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())

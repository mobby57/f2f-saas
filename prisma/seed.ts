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
  await prisma.accompanimentStep.deleteMany()
  await prisma.accompanimentPlan.deleteMany()
  await prisma.partnerApplication.deleteMany()
  await prisma.contractAssignment.deleteMany()
  await prisma.contract.deleteMany()
  await prisma.certification.deleteMany()
  await prisma.qualityAdjustment.deleteMany()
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

  // ─── ORCHESTRATEUR: PARTENAIRES PME ────────────────────────────────────────

  const pmeAlpha = await prisma.organization.create({
    data: {
      name: "Collecte Solidaire",
      siret: "98765432109876",
      address: "15 rue des Lilas, 69003 Lyon",
      email: "contact@collecte-solidaire.fr",
      phone: "+33 4 72 00 00 01",
      revenuePerAdhesion: 260,
      orgShare: 230,
      agencyShare: 30,
    },
  })

  const pmeBeta = await prisma.organization.create({
    data: {
      name: "TerrainPlus",
      siret: "55566677788899",
      address: "8 boulevard Gambetta, 13001 Marseille",
      email: "hello@terrainplus.fr",
      phone: "+33 4 91 00 00 02",
      revenuePerAdhesion: 260,
      orgShare: 230,
      agencyShare: 30,
    },
  })

  const pmeGamma = await prisma.organization.create({
    data: {
      name: "Impact Direct",
      siret: "11122233344455",
      address: "22 avenue Jean Jaurès, 59000 Lille",
      email: "info@impact-direct.fr",
      phone: "+33 3 20 00 00 03",
      revenuePerAdhesion: 260,
      orgShare: 230,
      agencyShare: 30,
    },
  })

  // Users managers pour ces PME
  for (const pme of [pmeAlpha, pmeBeta, pmeGamma]) {
    await prisma.user.create({
      data: {
        email: `manager@${pme.name.toLowerCase().replace(/\s+/g, "-")}.fr`,
        name: `Manager ${pme.name}`,
        role: "MANAGER",
        passwordHash: defaultHash,
        organizationId: pme.id,
      },
    })
  }

  console.log("🤝 3 PME partenaires créées")

  // ─── CERTIFICATIONS ───────────────────────────────────────────────

  await prisma.certification.createMany({
    data: [
      {
        organizationId: pmeAlpha.id,
        level: "GOLD",
        survivalM3: 0.82,
        survivalM6: 0.76,
        survivalM12: 0.63,
        complianceRate: 0.95,
        auditScore: 84,
        evaluatedAt: new Date("2026-06-01"),
        validUntil: new Date("2027-06-01"),
      },
      {
        organizationId: pmeBeta.id,
        level: "SILVER",
        survivalM3: 0.79,
        survivalM6: 0.68,
        survivalM12: null,
        complianceRate: 0.88,
        auditScore: 72,
        evaluatedAt: new Date("2026-05-15"),
        validUntil: new Date("2027-05-15"),
      },
      {
        organizationId: pmeGamma.id,
        level: "BRONZE",
        survivalM3: 0.72,
        survivalM6: null,
        survivalM12: null,
        complianceRate: 0.80,
        auditScore: 64,
        evaluatedAt: new Date("2026-06-20"),
        validUntil: new Date("2027-06-20"),
      },
    ],
  })

  console.log("🏅 Certifications créées (Gold, Silver, Bronze)")

  // ─── CONTRATS ONG ─────────────────────────────────────────────────

  const contrat1 = await prisma.contract.create({
    data: {
      clientName: "Greenpeace France",
      clientSiret: "33322211100088",
      clientContact: "Marie Dupont",
      clientEmail: "partenariats@greenpeace.fr",
      clientPhone: "+33 1 80 96 00 00",
      reference: "CTR-2026-001",
      description: "Campagne nationale collecte FA 2026 - 3 régions",
      zones: JSON.stringify(["IDF", "Rhône-Alpes", "PACA"]),
      volumeTarget: 500,
      monthlyTarget: 80,
      pricePerAdhesion: 260,
      retrocession: 230,
      msMargin: 30,
      startDate: new Date("2026-03-01"),
      endDate: new Date("2026-09-30"),
      status: "IN_PROGRESS",
      signedAt: new Date("2026-02-20"),
    },
  })

  const contrat2 = await prisma.contract.create({
    data: {
      clientName: "Médecins du Monde",
      clientSiret: "44455566677700",
      clientContact: "Paul Lefebvre",
      clientEmail: "collecte@medecinsdumonde.org",
      clientPhone: "+33 1 44 92 15 15",
      reference: "CTR-2026-002",
      description: "Collecte porte-à-porte Île-de-France - pilote Q3",
      zones: JSON.stringify(["IDF"]),
      volumeTarget: 200,
      monthlyTarget: 65,
      pricePerAdhesion: 270,
      retrocession: 235,
      msMargin: 35,
      startDate: new Date("2026-07-01"),
      endDate: new Date("2026-10-31"),
      status: "SIGNED",
      signedAt: new Date("2026-06-28"),
    },
  })

  const contrat3 = await prisma.contract.create({
    data: {
      clientName: "UNICEF France",
      clientSiret: "77788899900011",
      clientContact: "Claire Martin",
      clientEmail: "fundraising@unicef.fr",
      reference: "CTR-2026-003",
      description: "Proposition campagne rentrée 2026",
      zones: JSON.stringify(["IDF", "Nord", "Lille"]),
      volumeTarget: 350,
      monthlyTarget: 70,
      pricePerAdhesion: 260,
      retrocession: 228,
      msMargin: 32,
      startDate: new Date("2026-09-01"),
      endDate: new Date("2027-02-28"),
      status: "DRAFT",
    },
  })

  console.log("📄 3 contrats ONG créés")

  // ─── ATTRIBUTIONS ─────────────────────────────────────────────────

  await prisma.contractAssignment.createMany({
    data: [
      {
        contractId: contrat1.id,
        organizationId: pmeAlpha.id,
        volumeAssigned: 250,
        zonesAssigned: JSON.stringify(["Rhône-Alpes"]),
        volumeRealized: 187,
        qualityScore: 82,
        status: "ACTIVE",
        startDate: new Date("2026-03-01"),
      },
      {
        contractId: contrat1.id,
        organizationId: pmeBeta.id,
        volumeAssigned: 150,
        zonesAssigned: JSON.stringify(["PACA"]),
        volumeRealized: 98,
        qualityScore: 75,
        status: "ACTIVE",
        startDate: new Date("2026-03-15"),
      },
      {
        contractId: contrat1.id,
        organizationId: pmeGamma.id,
        volumeAssigned: 100,
        zonesAssigned: JSON.stringify(["IDF"]),
        volumeRealized: 42,
        qualityScore: 68,
        status: "ACTIVE",
        startDate: new Date("2026-04-01"),
      },
    ],
  })

  console.log("🔗 3 attributions de contrat créées")

  // ─── CANDIDATURES PARTENAIRES ─────────────────────────────────────

  await prisma.partnerApplication.createMany({
    data: [
      {
        companyName: "SolidaCollecte",
        siret: "99988877766600",
        legalForm: "SAS",
        address: "5 rue du Commerce, 33000 Bordeaux",
        contactName: "Julien Moreau",
        contactEmail: "julien@solidacollecte.fr",
        contactPhone: "+33 6 12 34 56 78",
        experience: "2 ans de collecte pour des associations locales. 8 collecteurs actuellement.",
        teamSize: 12,
        zones: JSON.stringify(["Nouvelle-Aquitaine", "Occitanie"]),
        motivation: "Nous voulons structurer notre activité et accéder à des contrats nationaux via un réseau reconnu.",
        status: "SUBMITTED",
      },
      {
        companyName: "FundRaise Now",
        legalForm: "SARL",
        address: "12 place Bellecour, 69002 Lyon",
        contactName: "Amina Bensaïd",
        contactEmail: "amina@fundraisenow.fr",
        contactPhone: "+33 6 98 76 54 32",
        experience: "Nouvelle entreprise, mais fondatrice avec 5 ans d'expérience comme chef d'équipe chez une agence nationale.",
        teamSize: 6,
        zones: JSON.stringify(["Rhône-Alpes", "Auvergne"]),
        motivation: "Je veux créer ma structure avec un cadre qualité solide dès le départ.",
        status: "UNDER_REVIEW",
      },
      {
        companyName: "GreenField Collecte",
        contactName: "Karim Haddad",
        contactEmail: "karim@greenfield-collecte.fr",
        experience: "Aucune expérience directe mais 3 ans en management commercial.",
        teamSize: 4,
        zones: JSON.stringify(["IDF"]),
        motivation: "Le marché du face-à-face m'intéresse, je cherche un accompagnement pour me lancer.",
        status: "INTERVIEW",
      },
    ],
  })

  console.log("📋 3 candidatures PME créées")

  // ─── PLANS D'ACCOMPAGNEMENT ───────────────────────────────────────

  const planAlpha = await prisma.accompanimentPlan.create({
    data: {
      organizationId: pmeAlpha.id,
      phase: "AUTONOMOUS",
      startDate: new Date("2025-09-01"),
      targetDate: new Date("2026-03-01"),
      overallProgress: 92,
    },
  })

  const planBeta = await prisma.accompanimentPlan.create({
    data: {
      organizationId: pmeBeta.id,
      phase: "SUPERVISED",
      startDate: new Date("2026-01-15"),
      targetDate: new Date("2026-07-15"),
      overallProgress: 58,
    },
  })

  const planGamma = await prisma.accompanimentPlan.create({
    data: {
      organizationId: pmeGamma.id,
      phase: "TRAINING",
      startDate: new Date("2026-05-01"),
      targetDate: new Date("2026-11-01"),
      overallProgress: 25,
    },
  })

  // Étapes pour chaque plan
  const defaultSteps = [
    { title: "Signature convention partenariat", category: "legal", order: 1 },
    { title: "Configuration compte plateforme", category: "onboarding", order: 2 },
    { title: "Formation outil terrain (app mobile)", category: "training", order: 3 },
    { title: "Formation qualité & scoring", category: "training", order: 4 },
    { title: "Transmission du guide opérationnel", category: "training", order: 5 },
    { title: "Première mission test supervisée", category: "quality", order: 6 },
    { title: "Debrief mission test", category: "quality", order: 7 },
    { title: "Validation assurance RC Pro", category: "legal", order: 8 },
    { title: "Attribution première campagne réelle", category: "commercial", order: 9 },
    { title: "Suivi qualité semaine 1", category: "quality", order: 10 },
    { title: "Point mensuel M+1", category: "quality", order: 11 },
    { title: "Évaluation certification initiale", category: "quality", order: 12 },
  ]

  // Alpha: 11/12 done
  for (const step of defaultSteps) {
    await prisma.accompanimentStep.create({
      data: {
        planId: planAlpha.id,
        ...step,
        status: step.order <= 11 ? "DONE" : "IN_PROGRESS",
        completedAt: step.order <= 11 ? new Date("2026-02-15") : null,
      },
    })
  }

  // Beta: 7/12 done
  for (const step of defaultSteps) {
    await prisma.accompanimentStep.create({
      data: {
        planId: planBeta.id,
        ...step,
        status: step.order <= 7 ? "DONE" : step.order === 8 ? "IN_PROGRESS" : "TODO",
        completedAt: step.order <= 7 ? new Date("2026-05-20") : null,
      },
    })
  }

  // Gamma: 3/12 done
  for (const step of defaultSteps) {
    await prisma.accompanimentStep.create({
      data: {
        planId: planGamma.id,
        ...step,
        status: step.order <= 3 ? "DONE" : step.order === 4 ? "IN_PROGRESS" : "TODO",
        completedAt: step.order <= 3 ? new Date("2026-06-10") : null,
      },
    })
  }

  console.log("🎓 Plans d'accompagnement créés (3 PME)")

  // ─── FIN ──────────────────────────────────────────────────────────

  console.log("\n✅ Seed completed!")
  console.log("\n📧 Login credentials:")
  console.log("  Admin:     admin@f2f.com")
  console.log("  Manager:   manager@f2f.com")
  console.log("  Recruiter: lucas@f2f.com / emma@f2f.com / hugo@f2f.com / lea@f2f.com / nathan@f2f.com")
  console.log("  Client:    client@greenpeace.org")
  console.log("\n🎛️ Orchestrateur:")
  console.log("  → /dashboard/orchestrator  (connecté en admin@f2f.com)")
  console.log("  → /partners               (page publique vitrine)")
  console.log("  → /partners/apply          (formulaire candidature PME)")
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())

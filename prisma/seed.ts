import { PrismaLibSql } from "@prisma/adapter-libsql"
import { PrismaClient } from "@prisma/client"

const adapter = new PrismaLibSql({
  url: "file:prisma/dev.db",
})

const prisma = new PrismaClient({ adapter })

async function main() {
  // Clean existing data
  await prisma.donation.deleteMany()
  await prisma.invoiceLine.deleteMany()
  await prisma.invoice.deleteMany()
  await prisma.checkin.deleteMany()
  await prisma.adhesion.deleteMany()
  await prisma.mission.deleteMany()
  await prisma.user.deleteMany()
  await prisma.team.deleteMany()
  await prisma.campaign.deleteMany()
  await prisma.organization.deleteMany()

  // ─── ORGANIZATIONS ──────────────────────────────────────────────────────────
  const orgAgency = await prisma.organization.create({
    data: {
      name: "F2F Solutions",
      siret: "123 456 789 00001",
      email: "contact@f2f-solutions.fr",
      revenuePerAdhesion: 260,
      orgShare: 230,
      agencyShare: 30,
    },
  })

  const orgGreenpeace = await prisma.organization.create({
    data: {
      name: "Greenpeace France",
      siret: "987 654 321 00001",
      email: "partenariats@greenpeace.fr",
      revenuePerAdhesion: 260,
      orgShare: 230,
      agencyShare: 30,
    },
  })

  const orgMSF = await prisma.organization.create({
    data: {
      name: "Médecins Sans Frontières",
      siret: "456 789 123 00001",
      email: "partenariats@msf.fr",
      revenuePerAdhesion: 280,
      orgShare: 245,
      agencyShare: 35,
    },
  })

  // ─── USERS ──────────────────────────────────────────────────────────────────
  const _admin = await prisma.user.create({
    data: {
      email: "admin@f2f-solutions.fr",
      name: "Sophie Martin",
      role: "ADMIN",
      organizationId: orgAgency.id,
    },
  })

  const managerIDF = await prisma.user.create({
    data: {
      email: "manager.idf@f2f-solutions.fr",
      name: "Thomas Durand",
      role: "MANAGER",
      organizationId: orgAgency.id,
    },
  })

  const managerLyon = await prisma.user.create({
    data: {
      email: "manager.lyon@f2f-solutions.fr",
      name: "Claire Petit",
      role: "MANAGER",
      organizationId: orgAgency.id,
    },
  })

  const _clientGP = await prisma.user.create({
    data: {
      email: "contact@greenpeace.fr",
      name: "Marie Lefevre",
      role: "CLIENT",
      organizationId: orgGreenpeace.id,
    },
  })

  const _clientMSF = await prisma.user.create({
    data: {
      email: "contact@msf.fr",
      name: "Jean Dupont",
      role: "CLIENT",
      organizationId: orgMSF.id,
    },
  })

  // ─── TEAMS ─────────────────────────────────────────────────────────────────
  const teamIDF = await prisma.team.create({
    data: {
      name: "Équipe Île-de-France",
      organizationId: orgAgency.id,
      managerId: managerIDF.id,
    },
  })

  const teamLyon = await prisma.team.create({
    data: {
      name: "Équipe Lyon-Rhône",
      organizationId: orgAgency.id,
      managerId: managerLyon.id,
    },
  })

  // Field recruiters
  const recruiters = []
  const recruiterNames = [
    "Lucas Bernard",
    "Emma Moreau",
    "Hugo Laurent",
    "Léa Simon",
    "Nathan Michel",
    "Chloé Garcia",
  ]

  for (let i = 0; i < recruiterNames.length; i++) {
    const recruiter = await prisma.user.create({
      data: {
        email: `recruiter${i + 1}@f2f-solutions.fr`,
        name: recruiterNames[i],
        role: "FIELD",
        organizationId: orgAgency.id,
        teamId: i < 3 ? teamIDF.id : teamLyon.id,
      },
    })
    recruiters.push(recruiter)
  }

  // ─── CAMPAIGNS ──────────────────────────────────────────────────────────────
  const campaignGP = await prisma.campaign.create({
    data: {
      name: "Greenpeace France 2027",
      client: "Greenpeace",
      budget: 500000,
      startDate: new Date("2027-01-15"),
      endDate: new Date("2027-12-31"),
      status: "ACTIVE",
      organizationId: orgGreenpeace.id,
    },
  })

  const campaignMSF = await prisma.campaign.create({
    data: {
      name: "MSF Urgence Climat 2027",
      client: "MSF",
      budget: 350000,
      startDate: new Date("2027-03-01"),
      endDate: new Date("2027-09-30"),
      status: "ACTIVE",
      organizationId: orgMSF.id,
    },
  })

  const _campaignGPOld = await prisma.campaign.create({
    data: {
      name: "Greenpeace Océans 2026",
      client: "Greenpeace",
      budget: 400000,
      startDate: new Date("2026-01-01"),
      endDate: new Date("2026-12-31"),
      status: "COMPLETED",
      organizationId: orgGreenpeace.id,
    },
  })

  // ─── MISSIONS ───────────────────────────────────────────────────────────────
  const missions = []
  const locations = [
    "Paris - Châtelet",
    "Paris - Bastille",
    "Paris - Montparnasse",
    "Lyon - Bellecour",
    "Lyon - Part-Dieu",
    "Lyon - Confluence",
  ]

  for (let i = 0; i < 12; i++) {
    const mission = await prisma.mission.create({
      data: {
        date: new Date(2027, 0 + Math.floor(i / 2), 15 + (i % 7)),
        location: locations[i % locations.length],
        teamId: i < 6 ? teamIDF.id : teamLyon.id,
        campaignId: i < 8 ? campaignGP.id : campaignMSF.id,
        status: i < 4 ? "COMPLETED" : i < 8 ? "IN_PROGRESS" : "PLANNED",
      },
    })
    missions.push(mission)
  }

  // ─── ADHESIONS (50 réalistes) ────────────────────────────────────────────────
  const firstNames = ["Pierre", "Marie", "Jean", "Sophie", "François", "Isabelle", "Michel", "Céline", "Antoine", "Julie"]
  const lastNames = ["Durand", "Martin", "Bernard", "Petit", "Robert", "Richard", "Moreau", "Simon", "Laurent", "Leroy"]
  const ibans = [
    "FR7630001007941234567890185",
    "FR7630004000031234567890143",
    "FR7630006000011234567890189",
  ]

  for (let i = 0; i < 50; i++) {
    const recruiter = recruiters[i % recruiters.length]
    const campaign = i < 35 ? campaignGP : campaignMSF

    // Simulate varied attrition patterns
    const r = Math.random()
    const validated = r > 0.1 // 90% validated
    const oneMonth = validated && r > 0.15
    const threeMonth = oneMonth && r > 0.25
    const sixMonth = threeMonth && r > 0.4
    const twelveMonth = sixMonth && r > 0.55

    await prisma.adhesion.create({
      data: {
        campaignId: campaign.id,
        recruiterId: recruiter.id,
        donorFirstName: firstNames[i % firstNames.length],
        donorLastName: lastNames[i % lastNames.length],
        donorEmail: `donor${i + 1}@example.com`,
        donorPhone: `+33 6 ${String(i).padStart(2, "0")} ${String(i * 3).padStart(2, "0")} ${String(i * 7).padStart(2, "0")} ${String(i * 11).padStart(2, "0")}`,
        iban: ibans[i % ibans.length],
        ibanValid: true,
        monthlyAmount: [10, 15, 20, 25, 30][i % 5],
        status: validated ? "VALIDATED" : i % 10 === 0 ? "REJECTED" : "PENDING",
        validatedAt: validated ? new Date(2027, 0, 15 + i) : null,
        oneMonthOk: oneMonth ? true : oneMonth === false ? false : null,
        threeMonthOk: threeMonth ? true : threeMonth === false ? false : null,
        sixMonthOk: sixMonth ? true : sixMonth === false ? false : null,
        twelveMonthOk: twelveMonth ? true : twelveMonth === false ? false : null,
      },
    })
  }

  // ─── LEGACY DONATIONS (pour compatibilité Quality Engine) ───────────────────
  for (let i = 1; i <= 25; i++) {
    await prisma.donation.create({
      data: {
        campaignId: campaignGP.id,
        amount: 15,
        status: "VALIDATED",
        signedAt: new Date(),
        oneMonthAt: i % 5 !== 0 ? new Date() : null,
        threeMonthAt: i % 7 !== 0 ? new Date() : null,
        sixMonthAt: i % 9 !== 0 ? new Date() : null,
        twelveMonthAt: i % 12 !== 0 ? new Date() : null,
      },
    })
  }

  // ─── CHECKINS ────────────────────────────────────────────────────────────────
  // Simulate check-ins for completed missions
  for (const mission of missions.slice(0, 4)) {
    const teamMembers = mission.teamId === teamIDF.id ? recruiters.slice(0, 3) : recruiters.slice(3)
    for (const member of teamMembers) {
      await prisma.checkin.create({
        data: {
          userId: member.id,
          missionId: mission.id,
          checkInAt: new Date(mission.date.getTime() + 8 * 60 * 60 * 1000), // 8h
          checkOutAt: new Date(mission.date.getTime() + 16 * 60 * 60 * 1000), // 16h
          latitude: 48.8566 + (Math.random() - 0.5) * 0.05,
          longitude: 2.3522 + (Math.random() - 0.5) * 0.05,
        },
      })
    }
  }

  // ─── INVOICES ───────────────────────────────────────────────────────────────
  const invoice = await prisma.invoice.create({
    data: {
      organizationId: orgAgency.id,
      number: "F2F-2027-001",
      periodStart: new Date("2027-01-01"),
      periodEnd: new Date("2027-01-31"),
      status: "ISSUED",
      totalGross: 260 * 18,
      totalOrgShare: 230 * 18,
      totalAgency: 30 * 18,
      adhesionCount: 18,
      issuedAt: new Date("2027-02-05"),
    },
  })

  await prisma.invoiceLine.create({
    data: {
      invoiceId: invoice.id,
      description: "Adhésions validées janvier 2027",
      quantity: 18,
      unitPrice: 260,
      total: 260 * 18,
      type: "ADHESION_REVENUE",
    },
  })

  console.log("✅ Seed multi-tenant completed:")
  console.log("   - 3 organisations (F2F Agency, Greenpeace, MSF)")
  console.log("   - 11 users (admin, 2 managers, 6 recruiters, 2 clients)")
  console.log("   - 2 teams (IDF, Lyon)")
  console.log("   - 3 campaigns (2 active, 1 completed)")
  console.log("   - 12 missions + check-ins")
  console.log("   - 50 adhesions with varied attrition")
  console.log("   - 25 legacy donations")
  console.log("   - 1 invoice with line")
  console.log("")
  console.log("🔑 Login credentials:")
  console.log("   admin@f2f-solutions.fr (ADMIN)")
  console.log("   manager.idf@f2f-solutions.fr (MANAGER)")
  console.log("   recruiter1@f2f-solutions.fr (FIELD)")
  console.log("   contact@greenpeace.fr (CLIENT)")
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())

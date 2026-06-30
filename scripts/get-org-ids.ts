import { PrismaLibSql } from "@prisma/adapter-libsql"
import { PrismaClient } from "@prisma/client"

const adapter = new PrismaLibSql({ url: "file:prisma/dev.db" })
const prisma = new PrismaClient({ adapter })

async function main() {
  const onboardings = await prisma.donorOnboarding.findMany({
    include: {
      adhesion: {
        include: {
          campaign: true
        }
      }
    },
    take: 3,
  })
  console.log(JSON.stringify(onboardings.map(o => ({
    id: o.id,
    status: o.status,
    campaignId: o.adhesion.campaignId,
    orgId: o.adhesion.campaign?.organizationId ?? "NO_ORG",
    campaign: o.adhesion.campaign?.name ?? "NO_CAMPAIGN",
  })), null, 2))
  await prisma.$disconnect()
}

main()

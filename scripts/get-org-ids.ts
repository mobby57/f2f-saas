import { PrismaLibSql } from "@prisma/adapter-libsql"
import { PrismaClient } from "@prisma/client"

const adapter = new PrismaLibSql({ url: "file:prisma/dev.db" })
const prisma = new PrismaClient({ adapter })

async function main() {
  const count = await prisma.donorOnboarding.count()
  const sample = await prisma.donorOnboarding.findMany({ take: 3 })
  console.log("Total onboardings:", count)
  console.log(JSON.stringify(sample, null, 2))
  await prisma.$disconnect()
}

main()

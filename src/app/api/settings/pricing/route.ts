import { NextResponse } from "next/server"
import { apiHandler } from "@/lib/api-handler"
import { getPricingSettings, setSetting } from "@/lib/settings.service"

export const GET = apiHandler({ roles: ["ADMIN"] }, async () => {
  const settings = await getPricingSettings()
  return NextResponse.json(settings)
})

export const PATCH = apiHandler({ roles: ["ADMIN"] }, async (request) => {
  const body = await request.json()
  const current = await getPricingSettings()
  const updated = { ...current, ...body }
  if (updated.revenuePerAdhesion !== updated.orgShare + updated.agencyShare) {
    return NextResponse.json(
      { error: "revenuePerAdhesion doit égaler orgShare + agencyShare" },
      { status: 400 }
    )
  }
  await setSetting("pricing", updated)
  return NextResponse.json(updated)
})

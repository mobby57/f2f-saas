import { NextResponse } from "next/server"
import { apiHandler } from "@/lib/api-handler"
import { getQualityThresholdSettings, setSetting } from "@/lib/settings.service"

export const GET = apiHandler({ roles: ["ADMIN"] }, async () => {
  const settings = await getQualityThresholdSettings()
  return NextResponse.json(settings)
})

export const PATCH = apiHandler({ roles: ["ADMIN"] }, async (request) => {
  const body = await request.json()
  const current = await getQualityThresholdSettings()
  const updated = { ...current, ...body }
  await setSetting("quality_thresholds", updated)
  return NextResponse.json(updated)
})

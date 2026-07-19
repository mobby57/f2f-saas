import { NextResponse } from "next/server"
import { apiHandler } from "@/lib/api-handler"
import {
  getExportSettings,
  orgSettingsKey,
  setSetting,
} from "@/lib/settings.service"

export const GET = apiHandler({ roles: ["CLIENT"] }, async (_request, { session }) => {
  if (!session.organizationId) {
    return NextResponse.json({ error: "Organisation requise" }, { status: 400 })
  }
  const settings = await getExportSettings(session.organizationId)
  return NextResponse.json(settings)
})

export const PATCH = apiHandler({ roles: ["CLIENT"] }, async (request, { session }) => {
  if (!session.organizationId) {
    return NextResponse.json({ error: "Organisation requise" }, { status: 400 })
  }
  const body = await request.json()
  const current = await getExportSettings(session.organizationId)
  const updated = { ...current, ...body }
  await setSetting(orgSettingsKey("exports", session.organizationId), updated)
  return NextResponse.json(updated)
})

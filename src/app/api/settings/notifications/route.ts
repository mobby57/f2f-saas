import { NextResponse } from "next/server"
import { apiHandler } from "@/lib/api-handler"
import {
  getNotificationSettings,
  orgSettingsKey,
  setSetting,
} from "@/lib/settings.service"

export const GET = apiHandler({ roles: ["MANAGER"] }, async (_request, { session }) => {
  if (!session.organizationId) {
    return NextResponse.json({ error: "Organisation requise" }, { status: 400 })
  }
  const settings = await getNotificationSettings(session.organizationId)
  return NextResponse.json(settings)
})

export const PATCH = apiHandler({ roles: ["MANAGER"] }, async (request, { session }) => {
  if (!session.organizationId) {
    return NextResponse.json({ error: "Organisation requise" }, { status: 400 })
  }
  const body = await request.json()
  const current = await getNotificationSettings(session.organizationId)
  const updated = { ...current, ...body }
  await setSetting(orgSettingsKey("notifications", session.organizationId), updated)
  return NextResponse.json(updated)
})

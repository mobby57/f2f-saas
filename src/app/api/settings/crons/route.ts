import { NextResponse } from "next/server"
import { apiHandler } from "@/lib/api-handler"
import { CRON_JOBS, getCronSettings, setSetting } from "@/lib/settings.service"

export const GET = apiHandler({ roles: ["ADMIN"] }, async () => {
  const jobs = await getCronSettings()
  return NextResponse.json({ jobs })
})

export const PATCH = apiHandler({ roles: ["ADMIN"] }, async (request) => {
  const body = await request.json() as { jobs?: { id: string; enabled: boolean }[] }
  if (!body.jobs) {
    return NextResponse.json({ error: "jobs requis" }, { status: 400 })
  }
  const current = await getCronSettings()
  const enabledMap = new Map(body.jobs.map((j) => [j.id, j.enabled]))
  const updated = current.map((job) => ({
    ...job,
    enabled: enabledMap.has(job.id) ? enabledMap.get(job.id)! : job.enabled,
  }))
  await setSetting("cron_jobs", { jobs: updated })
  return NextResponse.json({ jobs: updated })
})

export const POST = apiHandler({ roles: ["ADMIN"] }, async (request) => {
  const body = await request.json() as { cronId?: string }
  const cronId = body.cronId
  if (!cronId) {
    return NextResponse.json({ error: "cronId requis" }, { status: 400 })
  }
  const job = CRON_JOBS.find((j) => j.id === cronId)
  if (!job) {
    return NextResponse.json({ error: "Cron introuvable" }, { status: 404 })
  }
  const jobs = await getCronSettings()
  if (!jobs.find((j) => j.id === cronId)?.enabled) {
    return NextResponse.json({ error: "Ce cron est désactivé" }, { status: 400 })
  }

  const cronSecret = process.env.CRON_SECRET
  const headers: Record<string, string> = {}
  if (cronSecret) headers.Authorization = `Bearer ${cronSecret}`

  const origin = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
  const res = await fetch(`${origin}${job.path}`, { headers })
  const data = await res.json().catch(() => ({}))

  return NextResponse.json({
    cronId,
    status: res.status,
    ok: res.ok,
    result: data,
    executedAt: new Date().toISOString(),
  })
})

import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { logger } from "@/lib/logger"

/**
 * GET /api/health — Health check endpoint
 * Returns system status for monitoring (uptime robots, k8s probes, etc.)
 */
export async function GET() {
  const start = Date.now()

  const checks: Record<string, { status: "ok" | "error"; latency?: number }> = {}

  // Database check
  try {
    const dbStart = Date.now()
    await prisma.user.count()
    checks.database = { status: "ok", latency: Date.now() - dbStart }
  } catch (e) {
    logger.error({ error: e instanceof Error ? e.message : "Unknown" }, "Health check: DB connection failed")
    checks.database = { status: "error" }
  }

  // Memory check
  const mem = process.memoryUsage()
  const memMB = Math.round(mem.heapUsed / 1024 / 1024)
  checks.memory = {
    status: memMB < 512 ? "ok" : "error",
    latency: memMB,
  }

  const allOk = Object.values(checks).every((c) => c.status === "ok")

  return NextResponse.json(
    {
      status: allOk ? "healthy" : "degraded",
      timestamp: new Date().toISOString(),
      uptime: Math.round(process.uptime() / 60), // minutes, not seconds
      latency: Date.now() - start,
      checks,
    },
    { status: allOk ? 200 : 503 }
  )
}

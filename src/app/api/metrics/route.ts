import { NextResponse } from 'next/server'
import { getSession } from '@/lib/auth'
import { apm } from '@/lib/apm'
import { prisma } from '@/lib/prisma'

/**
 * GET /api/metrics — Application metrics endpoint
 * 
 * Admin only. Returns:
 * - Request latency percentiles
 * - Error rates by route
 * - Business KPIs (live)
 * - System health gauges
 * 
 * Designed for consumption by monitoring dashboards (Grafana, Datadog, custom).
 */
export async function GET() {
  const session = await getSession()
  if (!session || session.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Non autorisé' }, { status: 403 })
  }

  // APM summary
  const summary = apm.getSummary()

  // Live business metrics
  const now = new Date()
  const today = new Date(now)
  today.setHours(0, 0, 0, 0)

  const [
    adhesionsToday,
    adhesionsThisMonth,
    activeContracts,
    totalPartners,
    pendingApplications,
  ] = await Promise.all([
    prisma.adhesion.count({ where: { createdAt: { gte: today } } }),
    prisma.adhesion.count({
      where: { createdAt: { gte: new Date(now.getFullYear(), now.getMonth(), 1) } },
    }),
    prisma.contract.count({ where: { status: { in: ['SIGNED', 'IN_PROGRESS'] } } }),
    prisma.organization.count(),
    prisma.partnerApplication.count({ where: { status: { in: ['SUBMITTED', 'UNDER_REVIEW'] } } }),
  ])

  return NextResponse.json({
    timestamp: now.toISOString(),
    system: {
      uptime: summary.uptime,
      memory: {
        heapUsed: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
        heapTotal: Math.round(process.memoryUsage().heapTotal / 1024 / 1024),
        rss: Math.round(process.memoryUsage().rss / 1024 / 1024),
      },
    },
    performance: {
      routes: summary.requests.slice(0, 20),
      topErrors: summary.topErrors,
    },
    business: {
      adhesionsToday,
      adhesionsThisMonth,
      activeContracts,
      totalPartners,
      pendingApplications,
    },
    counters: summary.counters,
    gauges: summary.gauges,
  })
}

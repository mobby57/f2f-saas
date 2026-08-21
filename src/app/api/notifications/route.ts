import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getSession } from "@/lib/auth"

/**
 * GET /api/notifications — Récupérer les notifications de l'utilisateur connecté
 * 
 * Query params:
 * - limit (default 20)
 * - unread (true = seulement non lues)
 */
export async function GET(request: NextRequest) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const limit = parseInt(searchParams.get("limit") || "20")
  const unreadOnly = searchParams.get("unread") === "true"

  // Les notifications sont stockées dans AuditLog avec action "notification.*"
  const where: any = {
    userId: session.id,
    action: { startsWith: "notification." },
  }

  const notifications = await prisma.auditLog.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: limit,
  })

  // Parser les détails et filtrer par lecture si demandé
  const parsed = notifications
    .map((n) => {
      let details: any = {}
      try { details = JSON.parse(n.details || "{}") } catch {}
      return {
        id: n.id,
        type: n.action.replace("notification.", "").toUpperCase(),
        title: details.title || "",
        message: details.message || "",
        priority: details.priority || "LOW",
        read: details.read || false,
        actionUrl: details.actionUrl,
        actionLabel: details.actionLabel,
        metadata: details.metadata,
        createdAt: n.createdAt,
      }
    })
    .filter((n) => !unreadOnly || !n.read)

  // Compter les non lues
  const unreadCount = parsed.filter((n) => !n.read).length

  return NextResponse.json({
    notifications: parsed,
    unreadCount,
    total: parsed.length,
  })
}

/**
 * PATCH /api/notifications — Marquer des notifications comme lues
 * 
 * Body: { ids: string[] } ou { all: true }
 */
export async function PATCH(request: NextRequest) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 })
  }

  const body = await request.json()

  if (body.all) {
    // Marquer toutes les notifications comme lues
    const notifications = await prisma.auditLog.findMany({
      where: {
        userId: session.id,
        action: { startsWith: "notification." },
      },
    })

    for (const notif of notifications) {
      let details: any = {}
      try { details = JSON.parse(notif.details || "{}") } catch {}
      details.read = true
      await prisma.auditLog.update({
        where: { id: notif.id },
        data: { details: JSON.stringify(details) },
      })
    }

    return NextResponse.json({ marked: notifications.length })
  }

  if (body.ids && Array.isArray(body.ids)) {
    for (const id of body.ids) {
      const notif = await prisma.auditLog.findUnique({ where: { id } })
      if (notif && notif.userId === session.id) {
        let details: any = {}
        try { details = JSON.parse(notif.details || "{}") } catch {}
        details.read = true
        await prisma.auditLog.update({
          where: { id },
          data: { details: JSON.stringify(details) },
        })
      }
    }
    return NextResponse.json({ marked: body.ids.length })
  }

  return NextResponse.json({ error: "Body invalide (ids ou all requis)" }, { status: 400 })
}

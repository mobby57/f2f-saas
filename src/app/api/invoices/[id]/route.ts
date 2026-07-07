import { NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/auth"
import { issueInvoice, markInvoicePaid } from "@/lib/billing"
import { audit, auditFromRequest, AuditActions } from "@/lib/audit"
import { logger } from "@/lib/logger"

interface RouteParams {
  params: Promise<{ id: string }>
}

/**
 * PATCH /api/invoices/[id] — Mettre à jour le statut d'une facture
 * Body: { action: "issue" | "pay" }
 */
export async function PATCH(request: NextRequest, { params }: RouteParams) {
  const session = await getSession()
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Non autorisé — admin requis" }, { status: 401 })
  }

  const { id } = await params

  try {
    const body = await request.json()
    const { action } = body

    if (action === "issue") {
      const invoice = await issueInvoice(id)

      const ctx = auditFromRequest(request, session)
      await audit(ctx, {
        action: AuditActions.INVOICE_ISSUE,
        resource: "invoice",
        resourceId: id,
        details: { newStatus: "ISSUED" },
      })
      logger.info({ invoiceId: id, userId: session.id }, "Invoice issued")

      return NextResponse.json({ invoice })
    }

    if (action === "pay") {
      const invoice = await markInvoicePaid(id)

      const ctx = auditFromRequest(request, session)
      await audit(ctx, {
        action: AuditActions.INVOICE_PAID,
        resource: "invoice",
        resourceId: id,
        details: { newStatus: "PAID" },
      })
      logger.info({ invoiceId: id, userId: session.id }, "Invoice marked as paid")

      return NextResponse.json({ invoice })
    }

    return NextResponse.json({ error: "Action invalide (issue | pay)" }, { status: 400 })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Erreur interne"
    logger.error({ error, invoiceId: id, userId: session.id }, "Invoice update failed")
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

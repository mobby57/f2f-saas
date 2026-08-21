import { NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/auth"
import {
  updateFormTemplate,
  deleteFormTemplate,
  duplicateFormTemplate,
} from "@/lib/form-templates"
import { prisma } from "@/lib/prisma"
import { FormTemplateConfig } from "@/lib/form-templates/types"
import { parseAllowedFormFieldIds, validateTemplateFields } from "@/lib/form-data-catalog"
import { audit, auditFromRequest, AuditActions } from "@/lib/audit"
import { logger } from "@/lib/logger"

// GET — Récupérer un template par ID
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 })
  }

  const { id } = await params

  const template = await prisma.formTemplate.findUnique({ where: { id } })
  if (!template) {
    return NextResponse.json({ error: "Template non trouvé" }, { status: 404 })
  }

  // Vérification accès tenant (sauf ADMIN)
  if (session.role !== "ADMIN" && template.organizationId !== session.organizationId) {
    return NextResponse.json({ error: "Accès refusé" }, { status: 403 })
  }

  return NextResponse.json({
    ...template,
    fieldsConfig: JSON.parse(template.fieldsConfig),
  })
}

// PATCH — Mettre à jour un template
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 })
  }

  if (session.role === "FIELD") {
    return NextResponse.json({ error: "Accès refusé" }, { status: 403 })
  }

  const { id } = await params
  const body = await request.json()

  // Vérifier que le template existe et appartient à l'org
  const existing = await prisma.formTemplate.findUnique({ where: { id } })
  if (!existing) {
    return NextResponse.json({ error: "Template non trouvé" }, { status: 404 })
  }

  if (session.role !== "ADMIN" && existing.organizationId !== session.organizationId) {
    return NextResponse.json({ error: "Accès refusé" }, { status: 403 })
  }

  // Validation config si fournie
  if (body.config) {
    const config = body.config as FormTemplateConfig
    if (!config.fields || !Array.isArray(config.fields) || !config.steps) {
      return NextResponse.json(
        { error: "Config invalide : fields (array) et steps requis" },
        { status: 400 }
      )
    }

    const mappings = config.fields.map((f) => f.mapping)
    if (!mappings.includes("donorEmail") || !mappings.includes("iban")) {
      return NextResponse.json(
        { error: "Le formulaire doit contenir au minimum les champs email et IBAN" },
        { status: 400 }
      )
    }

    const organization = existing.organizationId
      ? await prisma.organization.findUnique({
          where: { id: existing.organizationId },
          select: { allowedFormFieldIds: true },
        })
      : null
    const fieldPolicyError = validateTemplateFields(
      config,
      parseAllowedFormFieldIds(organization?.allowedFormFieldIds)
    )
    if (fieldPolicyError) {
      return NextResponse.json({ error: fieldPolicyError }, { status: 403 })
    }
  }

  try {
    const updated = await updateFormTemplate(id, {
      name: body.name,
      isDefault: body.isDefault,
      config: body.config,
      campaignId: body.campaignId,
      logoUrl: body.logoUrl,
      primaryColor: body.primaryColor,
      legalText: body.legalText,
    })

    const ctx = auditFromRequest(request, session)
    await audit(ctx, {
      action: AuditActions.TEMPLATE_UPDATE,
      resource: "form_template",
      resourceId: id,
      details: { changes: Object.keys(body).filter((k) => body[k] !== undefined) },
    })
    logger.info({ templateId: id, userId: session.id }, "Form template updated")

    return NextResponse.json(updated)
  } catch (error) {
    logger.error({ error, templateId: id, userId: session.id }, "Form template update failed")
    return NextResponse.json(
      { error: "Erreur lors de la mise à jour" },
      { status: 500 }
    )
  }
}

// DELETE — Supprimer un template
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 })
  }

  if (session.role === "FIELD") {
    return NextResponse.json({ error: "Accès refusé" }, { status: 403 })
  }

  const { id } = await params

  const existing = await prisma.formTemplate.findUnique({ where: { id } })
  if (!existing) {
    return NextResponse.json({ error: "Template non trouvé" }, { status: 404 })
  }

  if (session.role !== "ADMIN" && existing.organizationId !== session.organizationId) {
    return NextResponse.json({ error: "Accès refusé" }, { status: 403 })
  }

  await deleteFormTemplate(id)

  const ctx = auditFromRequest(request, session)
  await audit(ctx, {
    action: AuditActions.TEMPLATE_DELETE,
    resource: "form_template",
    resourceId: id,
  })
  logger.info({ templateId: id, userId: session.id }, "Form template deleted")

  return NextResponse.json({ success: true })
}

// POST — Dupliquer un template (via ?action=duplicate)
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 })
  }

  if (session.role === "FIELD") {
    return NextResponse.json({ error: "Accès refusé" }, { status: 403 })
  }

  const { id } = await params
  const body = await request.json()

  const newName = body.name || "Copie"

  try {
    const duplicated = await duplicateFormTemplate(
      id,
      newName,
      session.organizationId ?? undefined
    )
    return NextResponse.json(duplicated, { status: 201 })
  } catch (error) {
    console.error("Erreur duplication template:", error)
    return NextResponse.json(
      { error: "Erreur lors de la duplication" },
      { status: 500 }
    )
  }
}

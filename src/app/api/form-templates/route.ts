import { NextRequest, NextResponse } from "next/server"
import { getSession } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import {
  getFormTemplate,
  listFormTemplates,
  createFormTemplate,
} from "@/lib/form-templates"
import { FormTemplateConfig } from "@/lib/form-templates/types"
import { parseAllowedFormFieldIds, validateTemplateFields } from "@/lib/form-data-catalog"
import { audit, auditFromRequest, AuditActions } from "@/lib/audit"
import { logger } from "@/lib/logger"

// GET — Lister les templates de l'organisation ou récupérer celui applicable
export async function GET(request: NextRequest) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const campaignId = searchParams.get("campaignId")
  const listAll = searchParams.get("list") === "true"

  // Mode liste : retourner tous les templates de l'org (pour l'admin/manager/client)
  if (listAll) {
    if (!session.organizationId) {
      return NextResponse.json({ error: "Organisation requise" }, { status: 400 })
    }
    const templates = await listFormTemplates(session.organizationId)
    return NextResponse.json(templates)
  }

  // Mode résolution : retourner le template applicable pour une campagne
  const template = await getFormTemplate(
    campaignId ?? undefined,
    session.organizationId ?? undefined
  )

  return NextResponse.json(template)
}

// POST — Créer un nouveau template
export async function POST(request: NextRequest) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 })
  }

  // Seuls ADMIN, MANAGER et CLIENT peuvent créer des templates
  if (session.role === "FIELD") {
    return NextResponse.json({ error: "Accès refusé" }, { status: 403 })
  }

  if (!session.organizationId) {
    return NextResponse.json({ error: "Organisation requise" }, { status: 400 })
  }

  const body = await request.json()

  // Validation basique
  if (!body.name || !body.config) {
    return NextResponse.json(
      { error: "Champs requis : name, config" },
      { status: 400 }
    )
  }

  // Validation de la structure config
  const config = body.config as FormTemplateConfig
  if (!config.fields || !Array.isArray(config.fields) || !config.steps) {
    return NextResponse.json(
      { error: "Config invalide : fields (array) et steps requis" },
      { status: 400 }
    )
  }

  // Vérifier les champs obligatoires (au minimum email + iban pour le core business)
  const mappings = config.fields.map((f) => f.mapping)
  if (!mappings.includes("donorEmail") || !mappings.includes("iban")) {
    return NextResponse.json(
      { error: "Le formulaire doit contenir au minimum les champs email et IBAN" },
      { status: 400 }
    )
  }

  const organization = await prisma.organization.findUnique({
    where: { id: session.organizationId },
    select: { allowedFormFieldIds: true },
  })
  const fieldPolicyError = validateTemplateFields(
    config,
    parseAllowedFormFieldIds(organization?.allowedFormFieldIds)
  )
  if (fieldPolicyError) {
    return NextResponse.json({ error: fieldPolicyError }, { status: 403 })
  }

  try {
    const template = await createFormTemplate({
      organizationId: session.organizationId,
      campaignId: body.campaignId ?? undefined,
      name: body.name,
      isDefault: body.isDefault ?? false,
      config,
      logoUrl: body.logoUrl,
      primaryColor: body.primaryColor,
      legalText: body.legalText,
    })

    // Audit
    const ctx = auditFromRequest(request, session)
    await audit(ctx, {
      action: AuditActions.TEMPLATE_CREATE,
      resource: "form_template",
      resourceId: template.id,
      details: { name: body.name, fieldCount: config.fields.length },
    })
    logger.info({ templateId: template.id, name: body.name, userId: session.id }, "Form template created")

    return NextResponse.json(template, { status: 201 })
  } catch (error) {
    logger.error({ error, userId: session.id }, "Form template creation failed")
    return NextResponse.json(
      { error: "Erreur lors de la création du template" },
      { status: 500 }
    )
  }
}

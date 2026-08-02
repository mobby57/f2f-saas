import { prisma } from '@/lib/prisma'
import { FormTemplateConfig, DEFAULT_FORM_TEMPLATE } from './types'

// ─── Récupérer le template applicable pour une campagne ─────────────────────

export async function getFormTemplate(campaignId?: string, organizationId?: string): Promise<FormTemplateConfig> {
  // Priorité : template campagne > template org > défaut global
  let template = null

  // 1. Chercher un template spécifique à la campagne
  if (campaignId) {
    template = await prisma.formTemplate.findFirst({
      where: { campaignId },
    })
  }

  // 2. Sinon, chercher le template par défaut de l'organisation
  if (!template && organizationId) {
    template = await prisma.formTemplate.findFirst({
      where: {
        organizationId,
        campaignId: null,
        isDefault: true,
      },
    })
  }

  // 3. Sinon, chercher le template global par défaut
  if (!template) {
    template = await prisma.formTemplate.findFirst({
      where: {
        organizationId: null,
        isDefault: true,
      },
    })
  }

  // 4. Fallback sur le template hard-codé
  if (!template) {
    return DEFAULT_FORM_TEMPLATE
  }

  return {
    ...(JSON.parse(template.fieldsConfig) as FormTemplateConfig),
    templateId: template.id,
    templateUpdatedAt: template.updatedAt.toISOString(),
    legalText: template.legalText ?? undefined,
  }
}

// ─── Lister les templates d'une organisation ────────────────────────────────

export async function listFormTemplates(organizationId: string) {
  return prisma.formTemplate.findMany({
    where: { organizationId },
    orderBy: { createdAt: 'desc' },
  })
}

// ─── Créer un template ──────────────────────────────────────────────────────

export async function createFormTemplate(data: {
  organizationId: string
  campaignId?: string
  name: string
  isDefault?: boolean
  config: FormTemplateConfig
  logoUrl?: string
  primaryColor?: string
  legalText?: string
}) {
  // Si c'est le défaut, retirer le flag des autres templates de l'org
  if (data.isDefault) {
    await prisma.formTemplate.updateMany({
      where: {
        organizationId: data.organizationId,
        isDefault: true,
      },
      data: { isDefault: false },
    })
  }

  return prisma.formTemplate.create({
    data: {
      organizationId: data.organizationId,
      campaignId: data.campaignId ?? null,
      name: data.name,
      isDefault: data.isDefault ?? false,
      fieldsConfig: JSON.stringify(data.config),
      logoUrl: data.logoUrl ?? null,
      primaryColor: data.primaryColor ?? null,
      legalText: data.legalText ?? null,
    },
  })
}

// ─── Mettre à jour un template ──────────────────────────────────────────────

export async function updateFormTemplate(
  id: string,
  data: {
    name?: string
    isDefault?: boolean
    config?: FormTemplateConfig
    campaignId?: string | null
    logoUrl?: string | null
    primaryColor?: string | null
    legalText?: string | null
  }
) {
  const updateData: Record<string, unknown> = {}

  if (data.name !== undefined) updateData.name = data.name
  if (data.isDefault !== undefined) updateData.isDefault = data.isDefault
  if (data.config !== undefined) updateData.fieldsConfig = JSON.stringify(data.config)
  if (data.campaignId !== undefined) updateData.campaignId = data.campaignId
  if (data.logoUrl !== undefined) updateData.logoUrl = data.logoUrl
  if (data.primaryColor !== undefined) updateData.primaryColor = data.primaryColor
  if (data.legalText !== undefined) updateData.legalText = data.legalText

  return prisma.formTemplate.update({
    where: { id },
    data: updateData,
  })
}

// ─── Supprimer un template ──────────────────────────────────────────────────

export async function deleteFormTemplate(id: string) {
  return prisma.formTemplate.delete({ where: { id } })
}

// ─── Dupliquer un template (pour baser un nouveau dessus) ───────────────────

export async function duplicateFormTemplate(id: string, newName: string, targetOrgId?: string) {
  const source = await prisma.formTemplate.findUniqueOrThrow({ where: { id } })

  return prisma.formTemplate.create({
    data: {
      organizationId: targetOrgId ?? source.organizationId,
      campaignId: null,
      name: newName,
      isDefault: false,
      fieldsConfig: source.fieldsConfig,
      logoUrl: source.logoUrl,
      primaryColor: source.primaryColor,
      legalText: source.legalText,
    },
  })
}

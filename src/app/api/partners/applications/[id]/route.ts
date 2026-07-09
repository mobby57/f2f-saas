import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getSession } from "@/lib/auth"
import { z } from "zod"
import bcrypt from "bcryptjs"

const reviewSchema = z.object({
  status: z.enum(["UNDER_REVIEW", "INTERVIEW", "APPROVED", "REJECTED"]),
  reviewNotes: z.string().optional(),
  rejectionReason: z.string().optional(),
})

// GET /api/partners/applications/[id]
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession()
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Non autorisé" }, { status: 403 })
  }

  const { id } = await params

  const application = await prisma.partnerApplication.findUnique({ where: { id } })
  if (!application) {
    return NextResponse.json({ error: "Candidature introuvable" }, { status: 404 })
  }

  return NextResponse.json(application)
}

// PATCH /api/partners/applications/[id] — Traiter une candidature
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession()
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Non autorisé" }, { status: 403 })
  }

  const { id } = await params
  const body = await request.json()
  const parsed = reviewSchema.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  const application = await prisma.partnerApplication.findUnique({ where: { id } })
  if (!application) {
    return NextResponse.json({ error: "Candidature introuvable" }, { status: 404 })
  }

  const updateData: any = {
    status: parsed.data.status,
    reviewedBy: session.id,
    reviewNotes: parsed.data.reviewNotes,
  }

  if (parsed.data.status === "REJECTED") {
    updateData.rejectionReason = parsed.data.rejectionReason
  }

  // Si APPROVED → créer l'organisation + user + plan d'accompagnement
  if (parsed.data.status === "APPROVED") {
    const org = await prisma.organization.create({
      data: {
        name: application.companyName,
        siret: application.siret,
        address: application.address,
        email: application.contactEmail,
        phone: application.contactPhone,
      },
    })

    // Créer le user MANAGER pour le partenaire
    const tempPassword = Math.random().toString(36).slice(-10)
    const passwordHash = await bcrypt.hash(tempPassword, 12)

    await prisma.user.create({
      data: {
        email: application.contactEmail,
        name: application.contactName,
        passwordHash,
        role: "MANAGER",
        organizationId: org.id,
      },
    })

    // Créer le plan d'accompagnement avec les étapes par défaut
    const plan = await prisma.accompanimentPlan.create({
      data: {
        organizationId: org.id,
        phase: "ONBOARDING",
        targetDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000), // 3 mois
      },
    })

    // Étapes d'accompagnement standard
    const defaultSteps = [
      { title: "Signature convention partenariat", category: "legal", order: 1 },
      { title: "Configuration compte plateforme", category: "onboarding", order: 2 },
      { title: "Formation outil terrain (app mobile)", category: "training", order: 3 },
      { title: "Formation qualité & scoring", category: "training", order: 4 },
      { title: "Transmission du guide opérationnel", category: "training", order: 5 },
      { title: "Première mission test supervisée", category: "quality", order: 6 },
      { title: "Debrief mission test", category: "quality", order: 7 },
      { title: "Validation assurance RC Pro", category: "legal", order: 8 },
      { title: "Attribution première campagne réelle", category: "commercial", order: 9 },
      { title: "Suivi qualité semaine 1", category: "quality", order: 10 },
      { title: "Point mensuel M+1", category: "quality", order: 11 },
      { title: "Évaluation certification initiale", category: "quality", order: 12 },
    ]

    await prisma.accompanimentStep.createMany({
      data: defaultSteps.map((step) => ({
        planId: plan.id,
        ...step,
      })),
    })

    updateData.organizationId = org.id
    updateData.status = "ACTIVE"

    // TODO: envoyer email de bienvenue avec credentials temporaires

    return NextResponse.json({
      application: await prisma.partnerApplication.update({ where: { id }, data: updateData }),
      organization: org,
      temporaryPassword: tempPassword, // À transmettre de manière sécurisée
      message: "Partenaire créé avec succès. Plan d'accompagnement initialisé.",
    })
  }

  const updated = await prisma.partnerApplication.update({ where: { id }, data: updateData })
  return NextResponse.json(updated)
}

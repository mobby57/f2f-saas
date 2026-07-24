import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getSession } from "@/lib/auth"

/**
 * GET /api/rgpd/export?email=xxx — Export des données personnelles d'un donateur
 * 
 * Droit d'accès (Article 15 RGPD) + Droit à la portabilité (Article 20 RGPD)
 * 
 * Retourne TOUTES les données détenues sur un donateur en JSON structuré.
 * Délai légal : 30 jours max (ici : instantané).
 */
export async function GET(request: NextRequest) {
  const session = await getSession()
  if (!session || !["ADMIN", "CLIENT"].includes(session.role)) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 403 })
  }

  const { searchParams } = new URL(request.url)
  const email = searchParams.get("email")
  const preview = searchParams.get("preview") === "1"

  if (!email) {
    return NextResponse.json({ error: "Paramètre 'email' requis" }, { status: 400 })
  }

  // Rechercher toutes les adhésions de ce donateur — tenant-scoped
  const where: Record<string, unknown> = { donorEmail: email }
  if (session.role !== "ADMIN" && session.organizationId) {
    where.campaign = { organizationId: session.organizationId }
  }

  const adhesions = await prisma.adhesion.findMany({
    where,
    include: {
      campaign: { select: { name: true, client: true } },
      recruiter: { select: { name: true } },
      onboarding: {
        include: { steps: { select: { stepType: true, channel: true, status: true, executedAt: true } } },
      },
    },
  })

  if (adhesions.length === 0) {
    return NextResponse.json({ error: "Aucune donnée trouvée pour cet email" }, { status: 404 })
  }

  // Construire l'export structuré (Article 20 — format lisible par machine)
  const exportData = {
    _metadata: {
      exportDate: new Date().toISOString(),
      format: "JSON — RGPD Article 15 & 20",
      responsableTraitement: "L'association (ONG) pour laquelle la collecte a été réalisée",
      sousTraitant: "MS Conseils (SIREN 939 086 773)",
      contact: "dpo@f2f-manager.fr",
      dureeConservation: "13 mois après dernière interaction",
      droits: {
        acces: "Ce document (Article 15)",
        rectification: "Contacter dpo@f2f-manager.fr (Article 16)",
        effacement: "Contacter dpo@f2f-manager.fr (Article 17)",
        portabilite: "Ce document en JSON (Article 20)",
        opposition: "Contacter dpo@f2f-manager.fr (Article 21)",
        limitation: "Contacter dpo@f2f-manager.fr (Article 18)",
      },
    },
    donateur: {
      prenom: adhesions[0].donorFirstName,
      nom: adhesions[0].donorLastName,
      email: adhesions[0].donorEmail,
      telephone: adhesions[0].donorPhone,
      adresse: adhesions[0].donorAddress,
      dateNaissance: adhesions[0].donorBirthDate,
    },
    adhesions: adhesions.map((a) => ({
      id: a.id,
      dateSignature: a.createdAt,
      campagne: a.campaign.name,
      association: a.campaign.client,
      recruteur: a.recruiter.name,
      montantMensuel: a.monthlyAmount,
      statut: a.status,
      dateValidation: a.validatedAt,
      dateAnnulation: a.cancelledAt,
      raisonAnnulation: a.cancellationReason,
      survie: {
        mois1: a.oneMonthOk,
        mois3: a.threeMonthOk,
        mois6: a.sixMonthOk,
        mois12: a.twelveMonthOk,
      },
      onboarding: a.onboarding ? {
        statut: a.onboarding.status,
        etapes: a.onboarding.steps.map((s) => ({
          type: s.stepType,
          canal: s.channel,
          statut: s.status,
          dateExecution: s.executedAt,
        })),
      } : null,
    })),
    traitements: {
      finalites: [
        "Gestion des adhésions (exécution du contrat)",
        "Suivi qualité et rétention (intérêt légitime)",
        "Facturation (obligation légale)",
        "Onboarding donateur (exécution du contrat)",
      ],
      destinataires: [
        "MS Conseils (sous-traitant — plateforme)",
        "Association concernée (responsable de traitement)",
        "Partenaire de collecte (sous-traitant ultérieur)",
      ],
      transfertsHorsUE: "Aucun (sauf SMS via Twilio, encadré par CCT)",
    },
  }

  // Logger la demande d'accès
  await prisma.auditLog.create({
    data: {
      action: "rgpd.request.access",
      resource: "donor",
      userId: session.id,
      details: JSON.stringify({ email, adhesionsFound: adhesions.length }),
      status: "SUCCESS",
    },
  })

  return NextResponse.json(exportData, {
    headers: {
      "Content-Disposition": `${preview ? "inline" : "attachment"}; filename="rgpd-export-${email.split("@")[0]}.json"`,
    },
  })
}

/**
 * DELETE /api/rgpd/export?email=xxx — Droit à l'effacement (Article 17)
 * 
 * Anonymise toutes les données d'un donateur identifié par email.
 * Nécessite confirmation.
 */
export async function DELETE(request: NextRequest) {
  const session = await getSession()
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Non autorisé (ADMIN requis)" }, { status: 403 })
  }

  const { searchParams } = new URL(request.url)
  const email = searchParams.get("email")
  const confirm = searchParams.get("confirm")

  if (!email) {
    return NextResponse.json({ error: "Paramètre 'email' requis" }, { status: 400 })
  }

  if (confirm !== "ERASE") {
    return NextResponse.json({
      warning: "Ajoutez ?confirm=ERASE pour confirmer l'effacement",
      impact: "Toutes les données nominatives de ce donateur seront anonymisées de manière irréversible.",
    }, { status: 400 })
  }

  // Anonymiser toutes les adhésions de ce donateur
  const adhesions = await prisma.adhesion.findMany({
    where: { donorEmail: email },
    select: { id: true },
  })

  if (adhesions.length === 0) {
    return NextResponse.json({ error: "Aucune donnée trouvée" }, { status: 404 })
  }

  const { createHash } = await import("crypto")
  const hash = createHash("sha256").update(email).digest("hex").slice(0, 12)

  await prisma.adhesion.updateMany({
    where: { donorEmail: email },
    data: {
      donorFirstName: "Effacé",
      donorLastName: "XXXXX",
      donorEmail: `${hash}@erased.local`,
      donorPhone: null,
      donorAddress: null,
      donorBirthDate: null,
      donorAge: null,
      iban: "ERASED",
      ibanValid: false,
      signatureUrl: null,
      customFields: null,
    },
  })

  await prisma.auditLog.create({
    data: {
      action: "rgpd.request.erasure",
      resource: "donor",
      userId: session.id,
      details: JSON.stringify({ email, adhesionsErased: adhesions.length, article: "17" }),
      status: "SUCCESS",
    },
  })

  return NextResponse.json({
    success: true,
    message: `${adhesions.length} adhésion(s) anonymisée(s) pour ${email}`,
    article: "Article 17 RGPD — Droit à l'effacement",
  })
}

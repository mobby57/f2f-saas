import { prisma } from "@/lib/prisma"
import { getSession } from "@/lib/auth"
import { redirect } from "next/navigation"
import { revalidatePath } from "next/cache"
import Link from "next/link"
import { SubmitButton } from "@/components/ui/SubmitButton"

export default async function AdhesionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const session = await getSession()
  if (!session) redirect("/login")

  const { id } = await params

  const adhesion = await prisma.adhesion.findUnique({
    where: { id },
    include: {
      campaign: { select: { name: true, client: true, organizationId: true } },
      recruiter: { select: { name: true, email: true } },
      onboarding: { select: { status: true, touchpoints: true, daysToFirstDebit: true } },
    },
  })

  if (!adhesion) {
    redirect("/dashboard/adhesions")
  }

  // Tenant isolation
  if (
    session.role !== "ADMIN" &&
    adhesion.campaign.organizationId !== session.organizationId
  ) {
    redirect("/dashboard/adhesions")
  }

  // FIELD users ne voient que les leurs
  if (session.role === "FIELD" && adhesion.recruiterId !== session.id) {
    redirect("/dashboard/adhesions")
  }

  // Parse custom fields
  let customFields: Record<string, unknown> = {}
  if (adhesion.customFields) {
    try {
      customFields = JSON.parse(adhesion.customFields)
    } catch {
      // JSON invalide, on ignore
    }
  }

  // ─── Server Actions ─────────────────────────────────────────────────────────

  async function validateAdhesion() {
    "use server"
    await prisma.adhesion.update({
      where: { id },
      data: { status: "VALIDATED", validatedAt: new Date() },
    })
    try {
      const { emitAdhesionValidated } = await import("@/lib/automation.service")
      await emitAdhesionValidated(id)
    } catch { /* non-bloquant */ }
    revalidatePath(`/dashboard/adhesions/${id}`)
  }

  async function rejectAdhesion() {
    "use server"
    await prisma.adhesion.update({
      where: { id },
      data: { status: "REJECTED" },
    })
    revalidatePath(`/dashboard/adhesions/${id}`)
  }

  async function cancelAdhesion() {
    "use server"
    await prisma.adhesion.update({
      where: { id },
      data: { status: "CANCELLED", cancelledAt: new Date(), cancellationReason: "Annulation manuelle" },
    })
    try {
      const { emitAdhesionCancelled } = await import("@/lib/automation.service")
      await emitAdhesionCancelled(id, "Annulation manuelle")
    } catch { /* non-bloquant */ }
    revalidatePath(`/dashboard/adhesions/${id}`)
  }

  const canAct = (session.role === "MANAGER" || session.role === "ADMIN") && adhesion.status === "PENDING"
  const canCancel = (session.role === "MANAGER" || session.role === "ADMIN") && adhesion.status === "VALIDATED"

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <Link
            href="/dashboard/adhesions"
            className="text-xs text-slate-400 hover:text-slate-300 transition-colors"
          >
            ← Retour aux adhésions
          </Link>
          <h1 className="text-2xl font-bold tracking-tight mt-1">
            {adhesion.donorFirstName} {adhesion.donorLastName}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Adhésion du {new Date(adhesion.createdAt).toLocaleDateString("fr-FR", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </p>
        </div>
        <StatusBadge status={adhesion.status} />
      </div>

      {/* Actions */}
      {canAct && (
        <div className="flex gap-3 p-4 rounded-xl border border-blue-200 bg-blue-50">
          <form action={validateAdhesion}>
            <SubmitButton
              pendingText="Validation..."
              className="px-5 py-2.5 rounded-lg bg-green-600 text-white font-medium text-sm hover:bg-green-700 transition-colors disabled:opacity-50"
            >
              ✓ Valider l&apos;adhésion
            </SubmitButton>
          </form>
          <form action={rejectAdhesion}>
            <SubmitButton
              pendingText="Rejet..."
              className="px-5 py-2.5 rounded-lg bg-red-600 text-white font-medium text-sm hover:bg-red-700 transition-colors disabled:opacity-50"
            >
              ✗ Rejeter
            </SubmitButton>
          </form>
        </div>
      )}
      {canCancel && (
        <div className="flex gap-3 p-4 rounded-xl border border-orange-200 bg-orange-50">
          <form action={cancelAdhesion}>
            <SubmitButton
              pendingText="Annulation..."
              className="px-5 py-2.5 rounded-lg bg-orange-600 text-white font-medium text-sm hover:bg-orange-700 transition-colors disabled:opacity-50"
            >
              Annuler cette adhésion
            </SubmitButton>
          </form>
          <span className="text-sm text-orange-700 self-center">Attrition manuelle — irréversible</span>
        </div>
      )}

      {/* Informations principales */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Donateur */}
        <Section title="Donateur">
          <InfoRow label="Nom complet" value={`${adhesion.donorFirstName} ${adhesion.donorLastName}`} />
          <InfoRow label="Email" value={adhesion.donorEmail} />
          <InfoRow label="Téléphone" value={adhesion.donorPhone || "—"} />
          <InfoRow label="Adresse" value={adhesion.donorAddress || "—"} />
        </Section>

        {/* Paiement */}
        <Section title="Paiement">
          <InfoRow
            label="IBAN"
            value={adhesion.iban.slice(0, 8) + "••••" + adhesion.iban.slice(-4)}
          />
          <InfoRow label="IBAN valide" value={adhesion.ibanValid ? "✓ Oui" : "✗ Non"} />
          <InfoRow label="Montant" value={`${adhesion.monthlyAmount} €/mois`} />
        </Section>

        {/* Campagne & Collecteur */}
        <Section title="Contexte">
          <InfoRow label="Campagne" value={adhesion.campaign.name} />
          <InfoRow label="Client" value={adhesion.campaign.client} />
          <InfoRow label="Collecteur" value={adhesion.recruiter.name} />
          <InfoRow label="Email collecteur" value={adhesion.recruiter.email} />
        </Section>

        {/* Qualité & Suivi */}
        <Section title="Suivi qualité">
          <InfoRow label="1 mois" value={formatCheck(adhesion.oneMonthOk)} />
          <InfoRow label="3 mois" value={formatCheck(adhesion.threeMonthOk)} />
          <InfoRow label="6 mois" value={formatCheck(adhesion.sixMonthOk)} />
          <InfoRow label="12 mois" value={formatCheck(adhesion.twelveMonthOk)} />
          {adhesion.validatedAt && (
            <InfoRow
              label="Validée le"
              value={new Date(adhesion.validatedAt).toLocaleDateString("fr-FR")}
            />
          )}
          {adhesion.cancelledAt && (
            <InfoRow
              label="Annulée le"
              value={new Date(adhesion.cancelledAt).toLocaleDateString("fr-FR")}
            />
          )}
          {adhesion.cancellationReason && (
            <InfoRow label="Raison annulation" value={adhesion.cancellationReason} />
          )}
        </Section>
      </div>

      {/* Onboarding */}
      {adhesion.onboarding && (
        <Section title="Onboarding donateur">
          <InfoRow label="Statut" value={adhesion.onboarding.status} />
          <InfoRow label="Points de contact" value={String(adhesion.onboarding.touchpoints)} />
          {adhesion.onboarding.daysToFirstDebit && (
            <InfoRow
              label="Jours → 1er prélèvement"
              value={`${adhesion.onboarding.daysToFirstDebit} jours`}
            />
          )}
        </Section>
      )}

      {/* Champs personnalisés */}
      {Object.keys(customFields).length > 0 && (
        <Section title="Champs personnalisés (association)">
          {Object.entries(customFields).map(([key, val]) => (
            <InfoRow key={key} label={formatCustomFieldLabel(key)} value={String(val)} />
          ))}
        </Section>
      )}
    </div>
  )
}

// ─── Composants locaux ──────────────────────────────────────────────────────

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="p-4 rounded-xl border border-slate-200 bg-white">
      <h3 className="text-sm font-semibold text-slate-700 mb-3">{title}</h3>
      <div className="space-y-2">{children}</div>
    </div>
  )
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between text-sm">
      <span className="text-slate-500">{label}</span>
      <span className="font-medium text-slate-700">{value}</span>
    </div>
  )
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    VALIDATED: "bg-green-500/10 text-green-600 border-green-500/20",
    PENDING: "bg-yellow-500/10 text-yellow-600 border-yellow-500/20",
    REJECTED: "bg-red-500/10 text-red-600 border-red-500/20",
    CANCELLED: "bg-gray-500/10 text-slate-500 border-gray-500/20",
  }
  const labels: Record<string, string> = {
    VALIDATED: "Validée",
    PENDING: "En attente",
    REJECTED: "Rejetée",
    CANCELLED: "Annulée",
  }
  return (
    <span
      className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${styles[status] || styles.PENDING}`}
    >
      {labels[status] || status}
    </span>
  )
}

function formatCheck(val: boolean | null | undefined): string {
  if (val === true) return "✓ OK"
  if (val === false) return "✗ Perdu"
  return "— En attente"
}

function formatCustomFieldLabel(key: string): string {
  // custom_1234567890 → "Champ personnalisé"
  // sinon on humanise la clé
  return key
    .replace(/^custom_\d+$/, "Champ personnalisé")
    .replace(/_/g, " ")
    .replace(/([A-Z])/g, " $1")
    .trim()
    .replace(/^\w/, (c) => c.toUpperCase())
}

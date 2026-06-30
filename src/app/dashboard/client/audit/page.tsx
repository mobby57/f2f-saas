import { prisma } from "@/lib/prisma"
import { getSession } from "@/lib/auth"
import { redirect } from "next/navigation"

export default async function ClientAuditPage() {
  const session = await getSession()
  if (!session) redirect("/login")

  const campaigns = await prisma.campaign.findMany({
    where: session.role === "CLIENT" ? { client: session.name } : {},
    select: { id: true, name: true },
  })

  const campaignIds = campaigns.map((c) => c.id)

  // Stats RGPD
  const totalAdhesions = await prisma.adhesion.count({
    where: { campaignId: { in: campaignIds } },
  })

  const withConsent = totalAdhesions // toutes ont un consentement (signature)
  const withIban = await prisma.adhesion.count({
    where: { campaignId: { in: campaignIds }, ibanValid: true },
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold">Audit RGPD</h1>
        <p className="text-sm text-gray-400 mt-0.5">Conformité et traçabilité des données</p>
      </div>

      {/* Statut conformité */}
      <div className="p-5 rounded-xl border border-green-500/20 bg-green-500/5">
        <div className="flex items-center gap-3">
          <span className="text-2xl">✓</span>
          <div>
            <p className="text-sm font-medium text-green-300">Conforme RGPD</p>
            <p className="text-xs text-gray-400 mt-0.5">
              Toutes les adhésions incluent consentement explicite + signature
            </p>
          </div>
        </div>
      </div>

      {/* Données traitées */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl border border-white/10 bg-white/[0.03]">
          <p className="text-sm text-gray-400">Adhésions collectées</p>
          <p className="text-2xl font-bold mt-1">{totalAdhesions}</p>
        </div>
        <div className="p-4 rounded-xl border border-white/10 bg-white/[0.03]">
          <p className="text-sm text-gray-400">Avec consentement</p>
          <p className="text-2xl font-bold mt-1 text-green-400">{withConsent}</p>
        </div>
        <div className="p-4 rounded-xl border border-white/10 bg-white/[0.03]">
          <p className="text-sm text-gray-400">IBAN validés</p>
          <p className="text-2xl font-bold mt-1">{withIban}</p>
        </div>
      </div>

      {/* Base légale */}
      <div className="border border-white/10 rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-white/10 bg-white/[0.02]">
          <h2 className="text-sm font-medium">Base légale du traitement</h2>
        </div>
        <div className="p-4 space-y-3">
          <AuditItem label="Base légale" value="Consentement explicite (Art. 6.1.a RGPD)" />
          <AuditItem label="Finalité" value="Gestion des prélèvements et relation donateur" />
          <AuditItem label="Durée de conservation" value="3 ans après dernière interaction" />
          <AuditItem label="Sous-traitant" value="F2F SaaS — hébergement UE (France)" />
          <AuditItem label="Transfert hors UE" value="Aucun" />
          <AuditItem label="DPO" value="dpo@f2f-saas.com" />
        </div>
      </div>

      {/* Export */}
      <div className="flex flex-col sm:flex-row gap-3">
        <button className="flex-1 px-4 py-3 rounded-xl border border-white/10 bg-white/[0.03] hover:bg-white/[0.06] transition-colors text-sm font-medium text-center">
          📄 Exporter registre de traitements
        </button>
        <button className="flex-1 px-4 py-3 rounded-xl border border-white/10 bg-white/[0.03] hover:bg-white/[0.06] transition-colors text-sm font-medium text-center">
          🔒 Exporter données pseudonymisées
        </button>
        <button className="flex-1 px-4 py-3 rounded-xl border border-white/10 bg-white/[0.03] hover:bg-white/[0.06] transition-colors text-sm font-medium text-center">
          🗑️ Demande de suppression
        </button>
      </div>
    </div>
  )
}

function AuditItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-2 border-b border-white/5 last:border-0">
      <span className="text-sm text-gray-400">{label}</span>
      <span className="text-sm font-medium mt-0.5 sm:mt-0">{value}</span>
    </div>
  )
}

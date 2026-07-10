import { prisma } from "@/lib/prisma"
import { getTenantContext } from "@/lib/tenant"
import { redirect } from "next/navigation"
import { getRetentionComplianceReport } from "@/lib/anonymization.service"

/**
 * Dashboard RGPD — Vue de conformité pour l'ADMIN
 */
export default async function RGPDDashboardPage() {
  const ctx = await getTenantContext()
  if (!ctx || ctx.user.role !== "ADMIN") redirect("/dashboard")

  const report = await getRetentionComplianceReport()

  // Dernières anonymisations
  const lastAnonymizations = await prisma.auditLog.findMany({
    where: { action: "rgpd.anonymization" },
    orderBy: { createdAt: "desc" },
    take: 5,
  })

  // Demandes de droits en attente
  const _pendingRequests = await prisma.auditLog.findMany({
    where: { action: { startsWith: "rgpd.request" }, status: "SUCCESS" },
    orderBy: { createdAt: "desc" },
    take: 10,
  })

  return (
    <div className="space-y-8 max-w-5xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Conformité RGPD</h1>
        <p className="text-slate-500 text-sm mt-1">
          Suivi de la protection des données personnelles — Article 30
        </p>
      </div>

      {/* Statut conformité */}
      <div className={`p-5 rounded-xl border-2 ${report.compliant ? "border-green-200 bg-green-50" : "border-red-200 bg-red-50"}`}>
        <div className="flex items-center gap-3">
          <span className="text-3xl">{report.compliant ? "✅" : "⚠️"}</span>
          <div>
            <p className={`font-bold text-lg ${report.compliant ? "text-green-800" : "text-red-800"}`}>
              {report.compliant ? "Conforme" : "Action requise"}
            </p>
            <p className={`text-sm ${report.compliant ? "text-green-600" : "text-red-600"}`}>
              {report.compliant
                ? "Toutes les données sont dans les délais de rétention"
                : `${report.donorsOverRetention} donateurs dépassent la durée de rétention (13 mois)`
              }
            </p>
          </div>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <KpiCard label="Donateurs total" value={report.totalDonors} />
        <KpiCard label="Déjà anonymisés" value={report.donorsAlreadyAnonymized} color="blue" />
        <KpiCard label="En dépassement" value={report.donorsOverRetention} color={report.donorsOverRetention > 0 ? "red" : "green"} />
        <KpiCard label="Rétention" value="13 mois" subtitle="Norme CNIL" />
      </div>

      {/* Règles de conservation */}
      <section className="bg-white rounded-xl border border-slate-200 p-6">
        <h2 className="font-semibold text-slate-800 mb-4">Durées de conservation</h2>
        <div className="overflow-hidden rounded-lg border border-slate-200">
          <table className="w-full text-sm">
            <thead className="bg-slate-50">
              <tr>
                <th className="text-left px-4 py-2 font-medium text-slate-600">Type de données</th>
                <th className="text-left px-4 py-2 font-medium text-slate-600">Durée</th>
                <th className="text-left px-4 py-2 font-medium text-slate-600">Base légale</th>
                <th className="text-left px-4 py-2 font-medium text-slate-600">Action à échéance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr><td className="px-4 py-2.5">Données donateurs (PII)</td><td className="px-4 py-2.5 font-mono text-xs">13 mois</td><td className="px-4 py-2.5 text-xs text-slate-500">CNIL prospection</td><td className="px-4 py-2.5 text-xs">Anonymisation auto</td></tr>
              <tr><td className="px-4 py-2.5">Données utilisateurs</td><td className="px-4 py-2.5 font-mono text-xs">Contrat + 3 ans</td><td className="px-4 py-2.5 text-xs text-slate-500">Intérêt légitime</td><td className="px-4 py-2.5 text-xs">Suppression</td></tr>
              <tr><td className="px-4 py-2.5">Données facturation</td><td className="px-4 py-2.5 font-mono text-xs">10 ans</td><td className="px-4 py-2.5 text-xs text-slate-500">Obligation légale</td><td className="px-4 py-2.5 text-xs">Conservation</td></tr>
              <tr><td className="px-4 py-2.5">Logs de connexion</td><td className="px-4 py-2.5 font-mono text-xs">12 mois</td><td className="px-4 py-2.5 text-xs text-slate-500">LCEN</td><td className="px-4 py-2.5 text-xs">Suppression</td></tr>
              <tr><td className="px-4 py-2.5">IBAN (chiffrés)</td><td className="px-4 py-2.5 font-mono text-xs">Transmission ONG</td><td className="px-4 py-2.5 text-xs text-slate-500">Exécution contrat</td><td className="px-4 py-2.5 text-xs">Anonymisation</td></tr>
              <tr><td className="px-4 py-2.5">Données post-contrat</td><td className="px-4 py-2.5 font-mono text-xs">30j + 90j</td><td className="px-4 py-2.5 text-xs text-slate-500">DPA §11</td><td className="px-4 py-2.5 text-xs">Purge totale</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Historique anonymisations */}
      <section className="bg-white rounded-xl border border-slate-200 p-6">
        <h2 className="font-semibold text-slate-800 mb-4">Dernières anonymisations</h2>
        {lastAnonymizations.length === 0 ? (
          <p className="text-sm text-slate-400">Aucune anonymisation exécutée</p>
        ) : (
          <div className="space-y-2">
            {lastAnonymizations.map((log) => {
              let details: Record<string, unknown> = {}
              try { details = JSON.parse(log.details || "{}") } catch {}
              return (
                <div key={log.id} className="flex justify-between items-center py-2 border-b border-slate-100 last:border-0">
                  <div>
                    <p className="text-sm text-slate-700">{String(details.anonymized || 0)} donateurs anonymisés</p>
                    <p className="text-xs text-slate-400">{new Date(log.createdAt).toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" })}</p>
                  </div>
                  <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">Exécuté</span>
                </div>
              )
            })}
          </div>
        )}
      </section>

      {/* Mesures techniques */}
      <section className="bg-white rounded-xl border border-slate-200 p-6">
        <h2 className="font-semibold text-slate-800 mb-4">Mesures techniques & organisationnelles</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Measure icon="🔐" title="Chiffrement IBAN" description="AES-256-GCM au repos, TLS 1.3 en transit" status="actif" />
          <Measure icon="🏢" title="Isolation multi-tenant" description="tenantWhere() systématique, données séparées par org" status="actif" />
          <Measure icon="📋" title="Audit trail" description="Toute action loggée (qui, quoi, quand, IP)" status="actif" />
          <Measure icon="🔑" title="RBAC 4 niveaux" description="ADMIN, MANAGER, FIELD, CLIENT" status="actif" />
          <Measure icon="⏱️" title="Rate limiting" description="4 presets (auth, api, export, pdf)" status="actif" />
          <Measure icon="🗑️" title="Anonymisation auto" description="Cron mensuel, 13 mois, hash email" status="actif" />
          <Measure icon="📄" title="DPA signé" description="Convention partenaire + DPA miroir" status="actif" />
          <Measure icon="🔔" title="Notification violation" description="24h (12h partenaire + 12h MS → ONG)" status="actif" />
        </div>
      </section>
    </div>
  )
}

function KpiCard({ label, value, subtitle, color }: { label: string; value: number | string; subtitle?: string; color?: string }) {
  const colorClass = color === "red" ? "border-l-red-400" : color === "green" ? "border-l-green-400" : color === "blue" ? "border-l-blue-400" : "border-l-slate-300"
  return (
    <div className={`bg-white rounded-xl border border-slate-200 border-l-4 p-4 ${colorClass}`}>
      <p className="text-xs text-slate-500">{label}</p>
      <p className="text-xl font-bold text-slate-800 mt-1">{value}</p>
      {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
    </div>
  )
}

function Measure({ icon, title, description, status }: { icon: string; title: string; description: string; status: string }) {
  return (
    <div className="flex items-start gap-3 p-3 bg-slate-50 rounded-lg">
      <span className="text-lg">{icon}</span>
      <div className="flex-1">
        <p className="text-sm font-medium text-slate-700">{title}</p>
        <p className="text-xs text-slate-500">{description}</p>
      </div>
      <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">{status}</span>
    </div>
  )
}

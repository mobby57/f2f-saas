import { prisma } from "@/lib/prisma"
import { getTenantContext } from "@/lib/tenant"
import { redirect } from "next/navigation"

export default async function PartnersPage() {
  const ctx = await getTenantContext()
  if (!ctx || ctx.user.role !== "ADMIN") redirect("/dashboard")

  const organizations = await prisma.organization.findMany({
    include: {
      contractAssignments: {
        include: { contract: { select: { clientName: true, status: true } } },
      },
      _count: {
        select: { users: true, teams: true, campaigns: true },
      },
    },
    orderBy: { name: "asc" },
  })

  // Récupérer les certifications les plus récentes
  const certifications = await prisma.certification.findMany({
    orderBy: { evaluatedAt: "desc" },
  })

  // Map certification par org
  const certByOrg = new Map<string, any>()
  for (const cert of certifications) {
    if (!certByOrg.has(cert.organizationId)) {
      certByOrg.set(cert.organizationId, cert)
    }
  }

  // Enrichir les orgs
  const partners = organizations.map((org) => {
    const cert = certByOrg.get(org.id)
    const activeAssignments = org.contractAssignments.filter(
      (a) => a.status === "ACTIVE" || a.status === "ACCEPTED"
    )
    const totalRealized = org.contractAssignments.reduce((s, a) => s + a.volumeRealized, 0)

    return {
      id: org.id,
      name: org.name,
      email: org.email,
      siret: org.siret,
      certification: cert?.level || null,
      certValidUntil: cert?.validUntil || null,
      survivalM3: cert?.survivalM3 || null,
      activeContracts: activeAssignments.length,
      totalRealized,
      teamCount: org._count.teams,
      userCount: org._count.users,
    }
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Réseau partenaires</h1>
        <p className="text-slate-500 text-sm mt-1">
          {partners.length} PME dans le réseau — labels qualité délivrés par MS Conseil
        </p>
      </div>

      {/* Stats réseau */}
      <div className="grid grid-cols-5 gap-4">
        <StatCard label="Total" value={partners.length} />
        <StatCard label="Platinum" value={partners.filter((p) => p.certification === "PLATINUM").length} />
        <StatCard label="Gold" value={partners.filter((p) => p.certification === "GOLD").length} />
        <StatCard label="Silver" value={partners.filter((p) => p.certification === "SILVER").length} />
        <StatCard label="Bronze" value={partners.filter((p) => p.certification === "BRONZE").length} />
      </div>

      {/* Grille partenaires */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {partners.map((p) => (
          <div key={p.id} className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
            <div className="flex justify-between items-start mb-3">
              <div>
                <p className="font-semibold text-slate-800">{p.name}</p>
                {p.email && <p className="text-xs text-slate-400">{p.email}</p>}
              </div>
              {p.certification && <CertBadge level={p.certification} />}
            </div>

            <div className="grid grid-cols-2 gap-2 text-sm">
              <div>
                <p className="text-slate-400 text-xs">Contrats actifs</p>
                <p className="font-medium text-slate-700">{p.activeContracts}</p>
              </div>
              <div>
                <p className="text-slate-400 text-xs">Adhésions réalisées</p>
                <p className="font-medium text-slate-700">{p.totalRealized}</p>
              </div>
              <div>
                <p className="text-slate-400 text-xs">Équipes</p>
                <p className="font-medium text-slate-700">{p.teamCount}</p>
              </div>
              <div>
                <p className="text-slate-400 text-xs">Survie M3</p>
                <p className="font-medium text-slate-700">
                  {p.survivalM3 !== null ? `${(p.survivalM3 * 100).toFixed(0)}%` : "—"}
                </p>
              </div>
            </div>

            {p.certValidUntil && (
              <p className="text-xs text-slate-400 mt-3 pt-3 border-t border-slate-100">
                Label valide jusqu'au {new Date(p.certValidUntil).toLocaleDateString("fr-FR")}
              </p>
            )}
          </div>
        ))}
      </div>

      {partners.length === 0 && (
        <div className="text-center py-12 text-slate-400">
          <p>Aucun partenaire dans le réseau</p>
        </div>
      )}
    </div>
  )
}

function CertBadge({ level }: { level: string }) {
  const styles: Record<string, string> = {
    BRONZE: "bg-orange-100 text-orange-800 border-orange-300",
    SILVER: "bg-slate-100 text-slate-700 border-slate-300",
    GOLD: "bg-yellow-100 text-yellow-800 border-yellow-400",
    PLATINUM: "bg-indigo-100 text-indigo-800 border-indigo-300",
  }
  const icons: Record<string, string> = {
    BRONZE: "🥉",
    SILVER: "🥈",
    GOLD: "🥇",
    PLATINUM: "💎",
  }
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-bold border ${styles[level] || ""}`}>
      {icons[level]} {level}
    </span>
  )
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-3 shadow-sm text-center">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="text-xl font-bold text-slate-800">{value}</p>
    </div>
  )
}

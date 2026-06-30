import { prisma } from "@/lib/prisma"
import { getSession } from "@/lib/auth"
import { redirect } from "next/navigation"

export default async function ClientReportsPage() {
  const session = await getSession()
  if (!session) redirect("/login")

  // Rapports hebdomadaires auto-générés (simulé pour l'instant)
  const campaigns = await prisma.campaign.findMany({
    where: session.role === "CLIENT" ? { client: session.name } : {},
    select: { id: true, name: true, client: true, createdAt: true },
  })

  // Générer les "rapports" des 4 dernières semaines
  const reports = []
  const now = new Date()
  for (let i = 0; i < 4; i++) {
    const weekEnd = new Date(now)
    weekEnd.setDate(weekEnd.getDate() - i * 7)
    const weekStart = new Date(weekEnd)
    weekStart.setDate(weekStart.getDate() - 7)

    reports.push({
      id: `report-${i}`,
      period: `${weekStart.toLocaleDateString("fr-FR")} — ${weekEnd.toLocaleDateString("fr-FR")}`,
      weekStart,
      weekEnd,
    })
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold">Rapports</h1>
        <p className="text-sm text-gray-400 mt-0.5">Rapports automatiques hebdomadaires</p>
      </div>

      {/* Info */}
      <div className="p-4 rounded-xl border border-blue-500/20 bg-blue-500/5">
        <p className="text-sm text-blue-300">
          📧 Les rapports sont envoyés automatiquement chaque lundi à l&apos;adresse de votre organisation.
        </p>
      </div>

      {/* Liste rapports */}
      <div className="border border-white/10 rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-white/10 bg-white/[0.02]">
          <h2 className="text-sm font-medium">Rapports disponibles</h2>
        </div>
        <div className="divide-y divide-white/5">
          {reports.map((report) => (
            <div key={report.id} className="px-4 py-3 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Rapport hebdomadaire</p>
                <p className="text-xs text-gray-500">{report.period}</p>
              </div>
              <div className="flex items-center gap-2">
                <button className="px-3 py-1.5 rounded-lg text-xs font-medium bg-white/[0.06] border border-white/10 hover:bg-white/[0.1] transition-colors">
                  📄 PDF
                </button>
                <button className="px-3 py-1.5 rounded-lg text-xs font-medium bg-white/[0.06] border border-white/10 hover:bg-white/[0.1] transition-colors">
                  📊 CSV
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Campagnes couvertes */}
      <div className="p-4 rounded-xl border border-white/10 bg-white/[0.03]">
        <h3 className="text-sm font-medium mb-2">Campagnes incluses dans les rapports</h3>
        <div className="flex flex-wrap gap-2">
          {campaigns.map((c) => (
            <span key={c.id} className="px-2 py-1 rounded-full text-xs bg-white/[0.06] border border-white/10 text-gray-300">
              {c.name}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}

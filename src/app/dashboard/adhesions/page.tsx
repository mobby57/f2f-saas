import { prisma } from "@/lib/prisma"
import { AdhesionStatus, Prisma } from "@prisma/client"
import { getSession } from "@/lib/auth"
import Link from "next/link"
import { redirect } from "next/navigation"

export default async function AdhesionsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string; campaignId?: string; recruiterId?: string; page?: string }>
}) {
  const session = await getSession()
  if (!session) redirect("/login")

  const { status: filterStatus, q, campaignId, recruiterId, page: pageParam } = await searchParams
  const page = Math.max(1, parseInt(pageParam || "1", 10))
  const pageSize = 25

  const filters: Prisma.AdhesionWhereInput[] = []
  if (filterStatus && Object.values(AdhesionStatus).includes(filterStatus as AdhesionStatus)) {
    filters.push({ status: filterStatus as AdhesionStatus })
  }
  if (session.role !== "ADMIN") {
    if (!session.organizationId) redirect("/dashboard")
    filters.push({ campaign: { organizationId: session.organizationId } })
  }
  if (session.role === "FIELD") {
    filters.push({ recruiterId: session.id })
  } else if (recruiterId) {
    filters.push({ recruiterId })
  }
  if (campaignId) {
    filters.push({ campaignId })
  }
  if (q?.trim()) {
    filters.push({
      OR: [
        { donorFirstName: { contains: q.trim() } },
        { donorLastName: { contains: q.trim() } },
        { donorEmail: { contains: q.trim() } },
      ],
    })
  }
  const where: Prisma.AdhesionWhereInput = filters.length > 0 ? { AND: filters } : {}

  const [adhesions, totalCount] = await Promise.all([
    prisma.adhesion.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: pageSize,
      skip: (page - 1) * pageSize,
      include: {
        campaign: { select: { name: true } },
        recruiter: { select: { name: true } },
      },
    }),
    prisma.adhesion.count({ where }),
  ])

  const allCounts = await prisma.adhesion.groupBy({ where, by: ["status"], _count: true })
  const counts = Object.fromEntries(allCounts.map((c) => [c.status, c._count]))
  const total = Object.values(counts).reduce((s, v) => s + v, 0)

  const [campaigns, recruiters] = await Promise.all([
    prisma.campaign.findMany({
      where: session.role === "ADMIN" ? {} : { organizationId: session.organizationId },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
    prisma.user.findMany({
      where: session.role === "ADMIN" ? { role: "FIELD" } : { organizationId: session.organizationId, role: "FIELD" },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
  ])

  const canAct = session.role === "MANAGER" || session.role === "ADMIN"

  const pendingCount = counts["PENDING"] || 0

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Adhésions</h1>
          <p className="text-sm text-slate-500 mt-1">
            {pendingCount > 0 ? (
              <span className="text-amber-600 font-medium">{pendingCount} en attente de validation</span>
            ) : (
              `${total} adhésions au total`
            )}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            href="/api/export/adhesions?preview=1"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
          >
            👁️ Aperçu CSV
          </a>
          <a href="/api/export/adhesions" download className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors">
            📥 CSV
          </a>
          <Link href="/dashboard/adhesions/new" className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-sm font-medium text-white hover:bg-blue-700 transition-colors">
            + Nouvelle adhésion
          </Link>
        </div>
      </div>

      {/* Filtres statut */}
      <div className="flex gap-2 flex-wrap">
        {([["", "Toutes", total], ["PENDING", "En attente", counts["PENDING"] || 0], ["VALIDATED", "Validées", counts["VALIDATED"] || 0], ["REJECTED", "Rejetées", counts["REJECTED"] || 0], ["CANCELLED", "Annulées", counts["CANCELLED"] || 0]] as [string, string, number][]).map(([val, label, count]) => (
          <Link
            key={val}
            href={val ? `/dashboard/adhesions?status=${val}` : "/dashboard/adhesions"}
            className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
              (filterStatus || "") === val
                ? "bg-blue-600 text-white border-blue-600"
                : "bg-white text-slate-600 border-slate-200 hover:border-blue-300"
            }`}
          >
            {label} <span className="opacity-70">({count})</span>
          </Link>
        ))}
      </div>

      <form className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,1fr)_auto]">
        <input type="hidden" name="status" value={filterStatus || ""} />
        <input
          name="q"
          defaultValue={q}
          placeholder="Rechercher un donateur ou un email"
          className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
        />
        <select name="campaignId" defaultValue={campaignId} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm">
          <option value="">Toutes les campagnes</option>
          {campaigns.map((campaign) => <option key={campaign.id} value={campaign.id}>{campaign.name}</option>)}
        </select>
        {session.role !== "FIELD" && (
          <select name="recruiterId" defaultValue={recruiterId} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm">
            <option value="">Tous les collecteurs</option>
            {recruiters.map((recruiter) => <option key={recruiter.id} value={recruiter.id}>{recruiter.name}</option>)}
          </select>
        )}
        <button type="submit" className="rounded-lg bg-slate-800 px-4 py-2 text-sm font-medium text-white">Filtrer</button>
      </form>

      {adhesions.length === 0 ? (
        <div className="text-center py-12 border border-dashed border-slate-200 rounded-xl">
          <p className="text-slate-500">Aucune adhésion{filterStatus ? " dans ce statut" : ""}</p>
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white">
          <div className="border-b border-slate-200 px-4 py-3 text-sm text-slate-600">
            {totalCount} résultat(s){totalCount > pageSize ? ` — page ${page}/${Math.ceil(totalCount / pageSize)}` : ""} — ouvrez un dossier pour consulter les preuves et traiter la décision.
          </div>
          <div className="overflow-x-auto">
          <table className="min-w-[850px] w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-slate-500">Donateur</th>
                <th className="text-left px-4 py-3 font-medium text-slate-500">Campagne</th>
                <th className="text-left px-4 py-3 font-medium text-slate-500">Collecteur</th>
                <th className="text-right px-4 py-3 font-medium text-slate-500">Montant</th>
                <th className="text-left px-4 py-3 font-medium text-slate-500">Statut</th>
                <th className="text-left px-4 py-3 font-medium text-slate-500">Date</th>
                {canAct && <th className="px-4 py-3" />}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {adhesions.map((adhesion) => (
                <tr key={adhesion.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3">
                    <Link href={`/dashboard/adhesions/${adhesion.id}`} className="hover:text-blue-600">
                      <p className="font-medium text-slate-800">{adhesion.donorFirstName} {adhesion.donorLastName}</p>
                      <p className="text-xs text-slate-400">{adhesion.donorEmail}</p>
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{adhesion.campaign.name}</td>
                  <td className="px-4 py-3 text-slate-600">{adhesion.recruiter.name}</td>
                  <td className="px-4 py-3 text-right font-medium text-slate-700">{adhesion.monthlyAmount} €/mois</td>
                  <td className="px-4 py-3"><StatusBadge status={adhesion.status} /></td>
                  <td className="px-4 py-3 text-slate-400 text-xs">{new Date(adhesion.createdAt).toLocaleDateString("fr-FR")}</td>
                  {canAct && <td className="px-4 py-3 text-right"><Link href={`/dashboard/adhesions/${adhesion.id}`} className="text-xs font-medium text-blue-600 hover:text-blue-800">Ouvrir le dossier →</Link></td>}
                </tr>
              ))}
            </tbody>
          </table>
          </div>

          {/* Pagination */}
          {totalCount > pageSize && (
            <Pagination
              currentPage={page}
              totalPages={Math.ceil(totalCount / pageSize)}
              baseUrl={`/dashboard/adhesions?${new URLSearchParams({
                ...(filterStatus ? { status: filterStatus } : {}),
                ...(q ? { q } : {}),
                ...(campaignId ? { campaignId } : {}),
                ...(recruiterId ? { recruiterId } : {}),
              }).toString()}`}
            />
          )}
        </div>
      )}
    </div>
  )
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    VALIDATED: "bg-green-50 text-green-700 border-green-200",
    PENDING: "bg-amber-50 text-amber-700 border-amber-200",
    REJECTED: "bg-red-50 text-red-700 border-red-200",
    CANCELLED: "bg-slate-100 text-slate-500 border-slate-200",
  }
  const labels: Record<string, string> = {
    VALIDATED: "Validée",
    PENDING: "En attente",
    REJECTED: "Rejetée",
    CANCELLED: "Annulée",
  }
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs border ${styles[status] || styles.PENDING}`}>
      {labels[status] || status}
    </span>
  )
}

function Pagination({ currentPage, totalPages, baseUrl }: { currentPage: number; totalPages: number; baseUrl: string }) {
  const separator = baseUrl.includes("?") && baseUrl.split("?")[1] ? "&" : "?"
  const buildUrl = (p: number) => {
    const base = baseUrl.endsWith("&") || baseUrl.endsWith("?") ? baseUrl : baseUrl + separator
    return `${base}page=${p}`
  }

  // Show max 7 page buttons
  const pages: (number | "...")[] = []
  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) pages.push(i)
  } else {
    pages.push(1)
    if (currentPage > 3) pages.push("...")
    for (let i = Math.max(2, currentPage - 1); i <= Math.min(totalPages - 1, currentPage + 1); i++) {
      pages.push(i)
    }
    if (currentPage < totalPages - 2) pages.push("...")
    pages.push(totalPages)
  }

  return (
    <div className="flex items-center justify-between px-4 py-3 border-t border-slate-200">
      <p className="text-xs text-slate-500">
        Page {currentPage} sur {totalPages}
      </p>
      <div className="flex items-center gap-1">
        {currentPage > 1 && (
          <Link
            href={buildUrl(currentPage - 1)}
            className="px-3 py-1.5 rounded-md text-xs font-medium text-slate-600 border border-slate-200 hover:bg-slate-50 transition-colors"
          >
            ← Préc.
          </Link>
        )}
        {pages.map((p, i) =>
          p === "..." ? (
            <span key={`dots-${i}`} className="px-2 text-slate-400">…</span>
          ) : (
            <Link
              key={p}
              href={buildUrl(p)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                p === currentPage
                  ? "bg-blue-600 text-white"
                  : "text-slate-600 border border-slate-200 hover:bg-slate-50"
              }`}
            >
              {p}
            </Link>
          )
        )}
        {currentPage < totalPages && (
          <Link
            href={buildUrl(currentPage + 1)}
            className="px-3 py-1.5 rounded-md text-xs font-medium text-slate-600 border border-slate-200 hover:bg-slate-50 transition-colors"
          >
            Suiv. →
          </Link>
        )}
      </div>
    </div>
  )
}

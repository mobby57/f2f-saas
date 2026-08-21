import { prisma } from "@/lib/prisma"
import { getTenantContext } from "@/lib/tenant"
import { redirect } from "next/navigation"
import { revalidatePath } from "next/cache"
import Link from "next/link"
import { SubmitButton } from "@/components/ui/SubmitButton"

export default async function ApplicationsPage() {
  const ctx = await getTenantContext()
  if (!ctx || ctx.user.role !== "ADMIN") redirect("/dashboard")

  const applications = await prisma.partnerApplication.findMany({
    orderBy: { createdAt: "desc" },
  })

  const pending = applications.filter((a) => ["SUBMITTED", "UNDER_REVIEW", "INTERVIEW"].includes(a.status))
  const approved = applications.filter((a) => ["APPROVED", "ACTIVE"].includes(a.status))
  const rejected = applications.filter((a) => a.status === "REJECTED")

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Candidatures partenaires</h1>
        <p className="text-slate-500 text-sm mt-1">
          Les PME qui veulent rejoindre le réseau MS Conseil
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        <StatCard label="En attente" value={pending.length} color="amber" />
        <StatCard label="Approuvées" value={approved.length} color="emerald" />
        <StatCard label="Refusées" value={rejected.length} color="red" />
        <StatCard label="Total" value={applications.length} color="slate" />
      </div>

      {/* Candidatures en attente */}
      {pending.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-semibold text-slate-700">⏳ En attente de traitement</h2>
          <div className="grid gap-3">
            {pending.map((app) => (
              <ApplicationCard key={app.id} application={app} />
            ))}
          </div>
        </section>
      )}

      {/* Approuvées */}
      {approved.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-semibold text-slate-700">✅ Approuvées</h2>
          <div className="grid gap-3">
            {approved.map((app) => (
              <ApplicationCard key={app.id} application={app} />
            ))}
          </div>
        </section>
      )}

      {applications.length === 0 && (
        <div className="text-center py-12 text-slate-400">
          <p className="text-lg">Aucune candidature reçue</p>
          <p className="text-sm mt-2">Partagez le lien de candidature avec les PME intéressées</p>
        </div>
      )}
    </div>
  )
}

function ApplicationCard({ application: app }: { application: any }) {
  async function approveApplication() {
    "use server"
    await prisma.partnerApplication.update({
      where: { id: app.id },
      data: { status: "APPROVED" },
    })
    revalidatePath("/dashboard/orchestrator/applications")
  }

  async function rejectApplication() {
    "use server"
    await prisma.partnerApplication.update({
      where: { id: app.id },
      data: { status: "REJECTED" },
    })
    revalidatePath("/dashboard/orchestrator/applications")
  }

  const isPending = ["SUBMITTED", "UNDER_REVIEW", "INTERVIEW"].includes(app.status)

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 hover:shadow-md transition-all">
      <Link href={`/dashboard/orchestrator/applications/${app.id}`} className="block">
        <div className="flex justify-between items-start">
          <div>
            <p className="font-medium text-slate-800">{app.companyName}</p>
            <p className="text-sm text-slate-500">{app.contactName} — {app.contactEmail}</p>
            {app.teamSize && (
              <p className="text-xs text-slate-400 mt-1">{app.teamSize} collecteurs prévus</p>
            )}
          </div>
          <div className="text-right">
            <ApplicationStatusBadge status={app.status} />
            <p className="text-xs text-slate-400 mt-1">
              {new Date(app.createdAt).toLocaleDateString("fr-FR")}
            </p>
          </div>
        </div>
        {app.motivation && (
          <p className="text-sm text-slate-500 mt-2 line-clamp-2">{app.motivation}</p>
        )}
      </Link>
      {isPending && (
        <div className="flex gap-2 mt-3 pt-3 border-t border-slate-100">
          <form action={approveApplication}>
            <SubmitButton
              pendingText="Acceptation..."
              className="px-4 py-2 rounded-lg bg-green-600 text-white text-sm font-medium hover:bg-green-700 transition-colors disabled:opacity-50"
            >
              ✓ Accepter
            </SubmitButton>
          </form>
          <form action={rejectApplication}>
            <SubmitButton
              pendingText="Refus..."
              className="px-4 py-2 rounded-lg bg-red-600 text-white text-sm font-medium hover:bg-red-700 transition-colors disabled:opacity-50"
            >
              ✗ Refuser
            </SubmitButton>
          </form>
        </div>
      )}
    </div>
  )
}

function ApplicationStatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    SUBMITTED: "bg-amber-100 text-amber-700",
    UNDER_REVIEW: "bg-blue-100 text-blue-700",
    INTERVIEW: "bg-indigo-100 text-indigo-700",
    APPROVED: "bg-emerald-100 text-emerald-700",
    ACTIVE: "bg-green-100 text-green-700",
    REJECTED: "bg-red-100 text-red-700",
  }
  const labels: Record<string, string> = {
    SUBMITTED: "Soumise",
    UNDER_REVIEW: "En examen",
    INTERVIEW: "Entretien",
    APPROVED: "Approuvée",
    ACTIVE: "Active",
    REJECTED: "Refusée",
  }
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${styles[status] || ""}`}>
      {labels[status] || status}
    </span>
  )
}

function StatCard({ label, value, color }: { label: string; value: number; color: string }) {
  const border: Record<string, string> = {
    amber: "border-l-amber-400",
    emerald: "border-l-emerald-400",
    red: "border-l-red-400",
    slate: "border-l-slate-400",
  }
  return (
    <div className={`bg-white rounded-xl border border-slate-200 border-l-4 p-4 shadow-sm ${border[color] || ""}`}>
      <p className="text-xs text-slate-500 uppercase">{label}</p>
      <p className="text-2xl font-bold text-slate-800 mt-1">{value}</p>
    </div>
  )
}

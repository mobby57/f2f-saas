import { prisma } from "@/lib/prisma"
import type { AccompanimentPhase } from "@prisma/client"
import { getTenantContext } from "@/lib/tenant"
import { redirect } from "next/navigation"
import Link from "next/link"
import { revalidatePath } from "next/cache"

async function updateStep(planId: string, stepId: string, status: string) {
  "use server"
  const updateData: Record<string, unknown> = { status }
  if (status === "DONE") updateData.completedAt = new Date()
  await prisma.accompanimentStep.update({ where: { id: stepId }, data: updateData })
  const plan = await prisma.accompanimentPlan.findUnique({ where: { id: planId }, include: { steps: true } })
  if (plan) {
    const total = plan.steps.length
    const done = plan.steps.filter((s) => s.status === "DONE").length
    await prisma.accompanimentPlan.update({
      where: { id: planId },
      data: { overallProgress: total > 0 ? Math.round((done / total) * 100) : 0 },
    })
  }
  revalidatePath(`/dashboard/orchestrator/accompaniment/${planId}`)
  revalidatePath("/dashboard/orchestrator/portfolio")
}

async function updatePlanPhase(planId: string, phase: string) {
  "use server"
  await prisma.accompanimentPlan.update({ where: { id: planId }, data: { phase: phase as AccompanimentPhase } })
  revalidatePath(`/dashboard/orchestrator/accompaniment/${planId}`)
  revalidatePath("/dashboard/orchestrator/portfolio")
}

async function updatePlanNotes(planId: string, notes: string) {
  "use server"
  await prisma.accompanimentPlan.update({ where: { id: planId }, data: { notes } })
  revalidatePath(`/dashboard/orchestrator/accompaniment/${planId}`)
}

async function addDocument(planId: string, stepId: string, fd: FormData) {
  "use server"
  const name = fd.get("name") as string
  const url = fd.get("url") as string
  const type = fd.get("type") as string
  if (!name || !url) return
  await prisma.stepDocument.create({ data: { stepId, name, url, type: type || null } })
  revalidatePath(`/dashboard/orchestrator/accompaniment/${planId}`)
}

async function validateDocument(planId: string, documentId: string, status: "VALIDATED" | "REJECTED") {
  "use server"
  await prisma.stepDocument.update({
    where: { id: documentId },
    data: { status, validatedAt: status === "VALIDATED" ? new Date() : undefined },
  })
  revalidatePath(`/dashboard/orchestrator/accompaniment/${planId}`)
}

async function deleteDocument(planId: string, documentId: string) {
  "use server"
  await prisma.stepDocument.delete({ where: { id: documentId } })
  revalidatePath(`/dashboard/orchestrator/accompaniment/${planId}`)
}

async function addComment(planId: string, authorId: string, authorName: string, authorRole: string, fd: FormData) {
  "use server"
  const body = (fd.get("body") as string)?.trim()
  if (!body) return
  await prisma.planComment.create({
    data: { planId, authorId, authorName, authorRole, body },
  })
  revalidatePath(`/dashboard/orchestrator/accompaniment/${planId}`)
}

export default async function AccompanimentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const ctx = await getTenantContext()
  if (!ctx || ctx.user.role !== "ADMIN") redirect("/dashboard")

  const plan = await prisma.accompanimentPlan.findUnique({
    where: { id },
    include: {
      organization: { select: { id: true, name: true, email: true } },
      steps: {
        orderBy: { order: "asc" },
        include: { documents: { orderBy: { createdAt: "desc" } } },
      },
      comments: { orderBy: { createdAt: "asc" } },
    },
  })

  if (!plan) redirect("/dashboard/orchestrator/accompaniment")

  const total = plan.steps.length
  const done = plan.steps.filter((s) => s.status === "DONE").length
  const planPct = total > 0 ? Math.round((done / total) * 100) : 0
  const phases = ["ONBOARDING", "TRAINING", "SUPERVISED", "AUTONOMOUS", "CERTIFIED"]
  const categories = Array.from(new Set(plan.steps.map((s) => s.category).filter(Boolean)))

  return (
    <div className="space-y-8 max-w-4xl">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <Link href="/dashboard/orchestrator/portfolio" className="text-xs text-slate-400 hover:text-slate-600 mb-2 inline-block">
            ← Portefeuille PME
          </Link>
          <h1 className="text-2xl font-bold text-slate-800">{plan.organization.name}</h1>
          <p className="text-slate-500 text-sm mt-0.5">Plan d&apos;accompagnement</p>
        </div>
        <div className="text-right">
          <p className="text-3xl font-bold text-slate-800">{planPct}%</p>
          <p className="text-xs text-slate-400">{done}/{total} étapes</p>
        </div>
      </div>

      {/* Barre globale */}
      <div className="w-full h-3 bg-slate-100 rounded-full">
        <div
          className={`h-full rounded-full transition-all ${planPct === 100 ? "bg-emerald-500" : planPct > 50 ? "bg-blue-500" : "bg-amber-500"}`}
          style={{ width: `${planPct}%` }}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Étapes */}
        <div className="lg:col-span-2 space-y-3">
          <h2 className="font-semibold text-slate-700">Étapes</h2>
          {plan.steps.map((step) => {
            const updateStepWithIds = updateStep.bind(null, plan.id, step.id)
            return (
              <div
                key={step.id}
                className={`bg-white rounded-xl border p-4 transition-colors ${
                  step.status === "DONE" ? "border-emerald-200 bg-emerald-50/30"
                  : step.status === "IN_PROGRESS" ? "border-blue-200 bg-blue-50/30"
                  : step.status === "SKIPPED" ? "border-slate-100 opacity-50"
                  : "border-slate-200"
                }`}
              >
                {/* Titre + actions */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <span className="text-lg mt-0.5">{stepIcon(step.status)}</span>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-slate-800 text-sm">{step.title}</p>
                      {step.description && <p className="text-xs text-slate-500 mt-0.5">{step.description}</p>}
                      <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                        {step.category && (
                          <span className="text-[10px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded">{step.category}</span>
                        )}
                        {step.completedAt && (
                          <span className="text-[10px] text-emerald-600">
                            ✓ {new Date(step.completedAt).toLocaleDateString("fr-FR")}
                          </span>
                        )}
                        {step.resourceUrl && (
                          <a href={step.resourceUrl} target="_blank" rel="noopener noreferrer" className="text-[10px] text-blue-500 hover:underline">
                            📎 Ressource
                          </a>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-1.5 shrink-0">
                    {step.status !== "IN_PROGRESS" && step.status !== "DONE" && (
                      <form action={updateStepWithIds.bind(null, "IN_PROGRESS")}>
                        <button type="submit" className="text-xs px-2.5 py-1 rounded-lg bg-blue-100 text-blue-700 hover:bg-blue-200">
                          En cours
                        </button>
                      </form>
                    )}
                    {step.status !== "DONE" && (
                      <form action={updateStepWithIds.bind(null, "DONE")}>
                        <button type="submit" className="text-xs px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-700 hover:bg-emerald-200">
                          ✓ Valider
                        </button>
                      </form>
                    )}
                    {step.status === "DONE" && (
                      <form action={updateStepWithIds.bind(null, "TODO")}>
                        <button type="submit" className="text-xs px-2.5 py-1 rounded-lg bg-slate-100 text-slate-500 hover:bg-slate-200">
                          Annuler
                        </button>
                      </form>
                    )}
                    {step.status !== "SKIPPED" && step.status !== "DONE" && (
                      <form action={updateStepWithIds.bind(null, "SKIPPED")}>
                        <button type="submit" className="text-xs px-2.5 py-1 rounded-lg bg-slate-100 text-slate-400 hover:bg-slate-200">
                          Ignorer
                        </button>
                      </form>
                    )}
                  </div>
                </div>

                {/* Documents existants */}
                {step.documents.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-slate-100 space-y-1.5">
                    {step.documents.map((doc) => {
                      const validateDoc = validateDocument.bind(null, plan.id, doc.id)
                      const deleteDoc = deleteDocument.bind(null, plan.id, doc.id)
                      return (
                        <div key={doc.id} className="flex items-center justify-between gap-2 text-xs">
                          <div className="flex items-center gap-2 min-w-0">
                            <span>{docIcon(doc.status)}</span>
                            <a href={doc.url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline truncate">
                              {doc.name}
                            </a>
                            {doc.type && (
                              <span className="text-[10px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded shrink-0">{doc.type}</span>
                            )}
                          </div>
                          <div className="flex gap-1 shrink-0">
                            {doc.status === "PENDING" && (
                              <>
                                <form action={validateDoc.bind(null, "VALIDATED")}>
                                  <button type="submit" className="text-emerald-600 hover:text-emerald-800 font-bold">✓</button>
                                </form>
                                <form action={validateDoc.bind(null, "REJECTED")}>
                                  <button type="submit" className="text-red-400 hover:text-red-600 font-bold">✗</button>
                                </form>
                              </>
                            )}
                            <form action={deleteDoc}>
                              <button type="submit" className="text-slate-300 hover:text-red-400">🗑</button>
                            </form>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}

                {/* Ajouter un document */}
                <details className="mt-2">
                  <summary className="text-xs text-slate-400 hover:text-slate-600 cursor-pointer select-none">
                    + Ajouter un document
                  </summary>
                  <form action={addDocument.bind(null, plan.id, step.id)} className="mt-2 space-y-1.5">
                    <input
                      name="name"
                      placeholder="Nom du document"
                      required
                      className="w-full text-xs border border-slate-200 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-blue-400"
                    />
                    <input
                      name="url"
                      placeholder="URL (https://...)"
                      required
                      className="w-full text-xs border border-slate-200 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-blue-400"
                    />
                    <select name="type" className="w-full text-xs border border-slate-200 rounded px-2 py-1 bg-white text-slate-600">
                      <option value="">Type (optionnel)</option>
                      <option value="kbis">Kbis</option>
                      <option value="contrat">Contrat</option>
                      <option value="attestation">Attestation</option>
                      <option value="bilan">Bilan</option>
                      <option value="formation">Formation</option>
                      <option value="autre">Autre</option>
                    </select>
                    <button type="submit" className="text-xs px-3 py-1 rounded bg-slate-800 text-white hover:bg-slate-700">
                      Ajouter
                    </button>
                  </form>
                </details>
              </div>
            )
          })}

          {plan.steps.length === 0 && (
            <p className="text-sm text-slate-400 text-center py-8">Aucune étape définie</p>
          )}
        </div>

        {/* Sidebar droite */}
        <div className="space-y-5">
          {/* Phase */}
          <section className="bg-white rounded-xl border border-slate-200 p-4">
            <h3 className="font-semibold text-slate-700 text-sm mb-3">Phase actuelle</h3>
            <PhaseBadge phase={plan.phase} />
            <div className="mt-3 space-y-1.5">
              {phases.filter((ph) => ph !== plan.phase).map((ph) => {
                const updatePhase = updatePlanPhase.bind(null, plan.id, ph)
                return (
                  <form key={ph} action={updatePhase}>
                    <button type="submit" className="w-full text-xs px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 text-left">
                      → Passer en {phaseLabel(ph)}
                    </button>
                  </form>
                )
              })}
            </div>
          </section>

          {/* Infos */}
          <section className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
            <h3 className="font-semibold text-slate-700 text-sm">Informations</h3>
            <div>
              <p className="text-xs text-slate-400">Démarré le</p>
              <p className="text-sm text-slate-700">{new Date(plan.startDate).toLocaleDateString("fr-FR")}</p>
            </div>
            {plan.targetDate && (
              <div>
                <p className="text-xs text-slate-400">Objectif autonomie</p>
                <p className="text-sm text-slate-700">{new Date(plan.targetDate).toLocaleDateString("fr-FR")}</p>
              </div>
            )}
            <div>
              <p className="text-xs text-slate-400">Contact</p>
              <p className="text-sm text-slate-700">{plan.organization.email ?? "—"}</p>
            </div>
          </section>

          {/* Notes */}
          <section className="bg-white rounded-xl border border-slate-200 p-4">
            <h3 className="font-semibold text-slate-700 text-sm mb-3">Notes mentor</h3>
            <form action={async (fd: FormData) => {
              "use server"
              await updatePlanNotes(plan.id, fd.get("notes") as string)
            }}>
              <textarea
                name="notes"
                defaultValue={plan.notes ?? ""}
                rows={4}
                placeholder="Notes internes sur ce partenaire..."
                className="w-full text-sm border border-slate-200 rounded-lg px-3 py-2 text-slate-700 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button type="submit" className="mt-2 w-full text-xs px-3 py-1.5 rounded-lg bg-slate-800 text-white hover:bg-slate-700">
                Enregistrer
              </button>
            </form>
          </section>

          {/* Stats par catégorie */}
          {categories.length > 0 && (
            <section className="bg-white rounded-xl border border-slate-200 p-4">
              <h3 className="font-semibold text-slate-700 text-sm mb-3">Par catégorie</h3>
              <div className="space-y-2">
                {categories.map((cat) => {
                  const catSteps = plan.steps.filter((s) => s.category === cat)
                  const catDone = catSteps.filter((s) => s.status === "DONE").length
                  const catPct = Math.round((catDone / catSteps.length) * 100)
                  return (
                    <div key={cat}>
                      <div className="flex justify-between text-xs text-slate-500 mb-1">
                        <span className="capitalize">{cat}</span>
                        <span>{catDone}/{catSteps.length}</span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-100 rounded-full">
                        <div className="h-full bg-blue-400 rounded-full" style={{ width: `${catPct}%` }} />
                      </div>
                    </div>
                  )
                })}
              </div>
            </section>
          )}
        </div>
      </div>

      {/* Fil de discussion */}
      <section className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
        <h2 className="font-semibold text-slate-700 mb-4">Discussion</h2>

        {/* Messages */}
        <div className="space-y-3 mb-5">
          {plan.comments.length === 0 && (
            <p className="text-sm text-slate-400 text-center py-4">Aucun message — démarrez la conversation</p>
          )}
          {plan.comments.map((c) => {
            const isAdmin = c.authorRole === "ADMIN"
            return (
              <div key={c.id} className={`flex gap-3 ${isAdmin ? "" : "flex-row-reverse"}`}>
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                  isAdmin ? "bg-slate-800 text-white" : "bg-blue-100 text-blue-700"
                }`}>
                  {c.authorName.charAt(0).toUpperCase()}
                </div>
                <div className={`max-w-[75%] ${isAdmin ? "" : "items-end flex flex-col"}`}>
                  <div className={`rounded-2xl px-4 py-2.5 text-sm ${
                    isAdmin ? "bg-slate-100 text-slate-800 rounded-tl-sm" : "bg-blue-600 text-white rounded-tr-sm"
                  }`}>
                    {c.body}
                  </div>
                  <p className="text-[10px] text-slate-400 mt-1 px-1">
                    {isAdmin ? "MS Conseil" : "Partenaire"} · {new Date(c.createdAt).toLocaleDateString("fr-FR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}
                  </p>
                </div>
              </div>
            )
          })}
        </div>

        {/* Formulaire */}
        <form action={addComment.bind(null, plan.id, ctx.user.id, ctx.user.name ?? ctx.user.email, ctx.user.role)} className="flex gap-2">
          <input
            name="body"
            placeholder="Écrire un message..."
            required
            className="flex-1 text-sm border border-slate-200 rounded-xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-slate-800 text-white text-sm hover:bg-slate-700 transition-colors shrink-0"
          >
            Envoyer
          </button>
        </form>
      </section>
    </div>
  )
}

function stepIcon(status: string): string {
  return ({ TODO: "⬜", IN_PROGRESS: "🔵", DONE: "✅", SKIPPED: "⏭️" } as Record<string, string>)[status] ?? "⬜"
}

function docIcon(status: string): string {
  return ({ PENDING: "🟡", VALIDATED: "🟢", REJECTED: "🔴" } as Record<string, string>)[status] ?? "📄"
}

function PhaseBadge({ phase }: { phase: string }) {
  const styles: Record<string, string> = {
    ONBOARDING: "bg-blue-100 text-blue-700",
    TRAINING: "bg-indigo-100 text-indigo-700",
    SUPERVISED: "bg-amber-100 text-amber-700",
    AUTONOMOUS: "bg-emerald-100 text-emerald-700",
    CERTIFIED: "bg-green-100 text-green-800",
  }
  return (
    <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${styles[phase] ?? ""}`}>
      {phaseLabel(phase)}
    </span>
  )
}

function phaseLabel(phase: string): string {
  return ({ ONBOARDING: "Intégration", TRAINING: "Formation", SUPERVISED: "Supervisé", AUTONOMOUS: "Autonome", CERTIFIED: "Certifié" } as Record<string, string>)[phase] ?? phase
}

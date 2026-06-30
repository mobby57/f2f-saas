import { getSession } from "@/lib/auth"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/prisma"
import Link from "next/link"

export default async function NewCampaignPage() {
  const session = await getSession()
  if (!session || (session.role !== "ADMIN" && session.role !== "MANAGER")) {
    redirect("/dashboard/campaigns")
  }

  async function createCampaign(formData: FormData) {
    "use server"

    const name = formData.get("name") as string
    const client = formData.get("client") as string
    const budget = parseFloat(formData.get("budget") as string)
    const startDate = formData.get("startDate") as string
    const endDate = formData.get("endDate") as string

    if (!name || !client || !budget || !startDate) {
      return
    }

    const campaign = await prisma.campaign.create({
      data: {
        name,
        client,
        budget,
        startDate: new Date(startDate),
        endDate: endDate ? new Date(endDate) : null,
        status: "ACTIVE",
      },
    })

    redirect(`/dashboard/campaigns/${campaign.id}`)
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Nouvelle campagne</h1>
        <p className="text-sm text-slate-500 mt-1">
          Configurez les paramètres de votre campagne terrain
        </p>
      </div>

      <form action={createCampaign} className="space-y-6">
        <div className="space-y-4 p-6 rounded-xl border border-slate-200 bg-white/[0.02]">
          <h2 className="text-sm font-medium text-slate-600">Informations générales</h2>

          <div className="space-y-2">
            <label htmlFor="name" className="block text-sm text-slate-500">
              Nom de la campagne
            </label>
            <input
              id="name"
              name="name"
              type="text"
              required
              placeholder="ex: Greenpeace France Q1 2027"
              className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="client" className="block text-sm text-slate-500">
              Client (ONG)
            </label>
            <input
              id="client"
              name="client"
              type="text"
              required
              placeholder="ex: Greenpeace France"
              className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="budget" className="block text-sm text-slate-500">
              Budget (€)
            </label>
            <input
              id="budget"
              name="budget"
              type="number"
              required
              min="0"
              step="100"
              placeholder="500000"
              className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50"
            />
          </div>
        </div>

        <div className="space-y-4 p-6 rounded-xl border border-slate-200 bg-white/[0.02]">
          <h2 className="text-sm font-medium text-slate-600">Dates</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label htmlFor="startDate" className="block text-sm text-slate-500">
                Date de début
              </label>
              <input
                id="startDate"
                name="startDate"
                type="date"
                required
                className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50"
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="endDate" className="block text-sm text-slate-500">
                Date de fin (optionnel)
              </label>
              <input
                id="endDate"
                name="endDate"
                type="date"
                className="w-full px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50"
              />
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="submit"
            className="px-5 py-2.5 rounded-lg bg-blue-600 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
          >
            Créer la campagne
          </button>
          <Link
            href="/dashboard/campaigns"
            className="px-5 py-2.5 rounded-lg border border-slate-200 text-sm text-slate-600 hover:bg-slate-50 transition-colors"
          >
            Annuler
          </Link>
        </div>
      </form>
    </div>
  )
}

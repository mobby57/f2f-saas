import { getSession } from "@/lib/auth"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/prisma"

export default async function NewAdhesionPage() {
  const session = await getSession()
  if (!session) redirect("/login")

  const campaigns = await prisma.campaign.findMany({
    where: { status: "ACTIVE" },
    orderBy: { name: "asc" },
  })

  async function createAdhesion(formData: FormData) {
    "use server"

    const currentSession = await getSession()
    if (!currentSession) return

    const campaignId = formData.get("campaignId") as string
    const donorFirstName = formData.get("donorFirstName") as string
    const donorLastName = formData.get("donorLastName") as string
    const donorEmail = formData.get("donorEmail") as string
    const donorPhone = formData.get("donorPhone") as string
    const donorAddress = formData.get("donorAddress") as string
    const iban = formData.get("iban") as string
    const monthlyAmount = parseFloat(formData.get("monthlyAmount") as string)

    if (!campaignId || !donorFirstName || !donorLastName || !donorEmail || !iban || !monthlyAmount) {
      return
    }

    // Basic IBAN format validation
    const ibanClean = iban.replace(/\s/g, "").toUpperCase()
    const ibanValid = /^[A-Z]{2}\d{2}[A-Z0-9]{4,30}$/.test(ibanClean)

    await prisma.adhesion.create({
      data: {
        campaignId,
        recruiterId: currentSession.id,
        donorFirstName,
        donorLastName,
        donorEmail,
        donorPhone: donorPhone || null,
        donorAddress: donorAddress || null,
        iban: ibanClean,
        ibanValid,
        monthlyAmount,
        status: "PENDING",
      },
    })

    redirect("/dashboard/adhesions")
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Nouvelle adhésion</h1>
        <p className="text-sm text-gray-400 mt-1">
          Enregistrer une nouvelle adhésion terrain
        </p>
      </div>

      <form action={createAdhesion} className="space-y-6">
        {/* Campaign */}
        <div className="space-y-4 p-6 rounded-xl border border-white/10 bg-white/[0.02]">
          <h2 className="text-sm font-medium text-gray-300">Campagne</h2>
          <div className="space-y-2">
            <label htmlFor="campaignId" className="block text-sm text-gray-400">
              Campagne active
            </label>
            <select
              id="campaignId"
              name="campaignId"
              required
              className="w-full px-3 py-2 rounded-lg bg-white/[0.05] border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
            >
              <option value="">Sélectionner...</option>
              {campaigns.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.client})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Donor info */}
        <div className="space-y-4 p-6 rounded-xl border border-white/10 bg-white/[0.02]">
          <h2 className="text-sm font-medium text-gray-300">Informations donateur</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label htmlFor="donorFirstName" className="block text-sm text-gray-400">Prénom</label>
              <input
                id="donorFirstName"
                name="donorFirstName"
                type="text"
                required
                className="w-full px-3 py-2 rounded-lg bg-white/[0.05] border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="donorLastName" className="block text-sm text-gray-400">Nom</label>
              <input
                id="donorLastName"
                name="donorLastName"
                type="text"
                required
                className="w-full px-3 py-2 rounded-lg bg-white/[0.05] border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="donorEmail" className="block text-sm text-gray-400">Email</label>
            <input
              id="donorEmail"
              name="donorEmail"
              type="email"
              required
              className="w-full px-3 py-2 rounded-lg bg-white/[0.05] border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label htmlFor="donorPhone" className="block text-sm text-gray-400">Téléphone (optionnel)</label>
              <input
                id="donorPhone"
                name="donorPhone"
                type="tel"
                className="w-full px-3 py-2 rounded-lg bg-white/[0.05] border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="donorAddress" className="block text-sm text-gray-400">Adresse (optionnel)</label>
              <input
                id="donorAddress"
                name="donorAddress"
                type="text"
                className="w-full px-3 py-2 rounded-lg bg-white/[0.05] border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
              />
            </div>
          </div>
        </div>

        {/* Payment */}
        <div className="space-y-4 p-6 rounded-xl border border-white/10 bg-white/[0.02]">
          <h2 className="text-sm font-medium text-gray-300">Paiement</h2>

          <div className="space-y-2">
            <label htmlFor="iban" className="block text-sm text-gray-400">IBAN</label>
            <input
              id="iban"
              name="iban"
              type="text"
              required
              placeholder="FR76 1234 5678 9012 3456 7890 123"
              className="w-full px-3 py-2 rounded-lg bg-white/[0.05] border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 font-mono"
            />
            <p className="text-xs text-gray-500">Format validé automatiquement</p>
          </div>

          <div className="space-y-2">
            <label htmlFor="monthlyAmount" className="block text-sm text-gray-400">
              Montant mensuel (€)
            </label>
            <input
              id="monthlyAmount"
              name="monthlyAmount"
              type="number"
              required
              min="1"
              step="1"
              placeholder="10"
              className="w-full px-3 py-2 rounded-lg bg-white/[0.05] border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
            />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="submit"
            className="px-5 py-2.5 rounded-lg bg-blue-600 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
          >
            Enregistrer l&apos;adhésion
          </button>
          <a
            href="/dashboard/adhesions"
            className="px-5 py-2.5 rounded-lg border border-white/10 text-sm text-gray-300 hover:bg-white/[0.05] transition-colors"
          >
            Annuler
          </a>
        </div>
      </form>
    </div>
  )
}

import { prisma } from "@/lib/prisma"
import { getSession } from "@/lib/auth"
import { redirect } from "next/navigation"
import { AdhesionForm } from "./adhesion-form"
import { getFormTemplate } from "@/lib/form-templates"

export default async function NewAdhesionPage() {
  const session = await getSession()
  if (!session) redirect("/login")

  // Charger les campagnes actives
  const campaigns = await prisma.campaign.findMany({
    where: { status: "ACTIVE" },
    select: { id: true, name: true, client: true },
    orderBy: { name: "asc" },
  })

  // Charger le template de formulaire applicable
  const formTemplate = await getFormTemplate(
    undefined, // pas de campagne sélectionnée encore
    session.organizationId ?? undefined
  )

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-xl font-bold">Nouvelle adhésion</h1>
        <p className="text-sm text-slate-500 mt-1">3 étapes — formulaire terrain rapide</p>
      </div>

      <AdhesionForm campaigns={campaigns} formTemplate={formTemplate} />
    </div>
  )
}

import { getSession } from "@/lib/auth"
import { redirect } from "next/navigation"
import { CampaignForm } from "./campaign-form"

export default async function NewCampaignPage() {
  const session = await getSession()
  if (!session || (session.role !== "ADMIN" && session.role !== "MANAGER")) {
    redirect("/dashboard/campaigns")
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Nouvelle campagne</h1>
        <p className="text-sm text-slate-500 mt-1">
          Configurez les paramètres de votre campagne terrain
        </p>
      </div>

      <CampaignForm />
    </div>
  )
}

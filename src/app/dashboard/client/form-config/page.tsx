import { prisma } from "@/lib/prisma"
import { getSession } from "@/lib/auth"
import { redirect } from "next/navigation"
import { FormTemplateEditor } from "./form-template-editor"

export default async function FormConfigPage() {
  const session = await getSession()
  if (!session) redirect("/login")
  if (session.role !== "CLIENT" && session.role !== "ADMIN" && session.role !== "MANAGER") {
    redirect("/dashboard")
  }

  // Charger les templates existants de l'organisation
  const templates = session.organizationId
    ? await prisma.formTemplate.findMany({
        where: { organizationId: session.organizationId },
        orderBy: { createdAt: "desc" },
      })
    : []

  // Charger les campagnes pour l'assignation
  const campaigns = session.organizationId
    ? await prisma.campaign.findMany({
        where: { organizationId: session.organizationId, status: "ACTIVE" },
        select: { id: true, name: true, client: true },
        orderBy: { name: "asc" },
      })
    : []

  const parsedTemplates = templates.map((t) => ({
    ...t,
    fieldsConfig: JSON.parse(t.fieldsConfig),
    createdAt: t.createdAt.toISOString(),
    updatedAt: t.updatedAt.toISOString(),
  }))

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-xl font-bold">Configuration des formulaires</h1>
        <p className="text-sm text-slate-500 mt-1">
          Personnalisez le formulaire d&apos;adhésion terrain selon vos besoins
        </p>
      </div>

      <FormTemplateEditor templates={parsedTemplates} campaigns={campaigns} />
    </div>
  )
}

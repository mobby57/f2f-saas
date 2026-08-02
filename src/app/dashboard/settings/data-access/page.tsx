import { prisma } from "@/lib/prisma"
import { getSession } from "@/lib/auth"
import { redirect } from "next/navigation"
import { DataAccessPolicyEditor } from "./policy-editor"
import { FORM_DATA_CATALOG, parseAllowedFormFieldIds } from "@/lib/form-data-catalog"

export default async function DataAccessSettingsPage() {
  const session = await getSession()
  if (!session) redirect("/login")
  if (session.role !== "ADMIN") redirect("/dashboard")

  const organizations = await prisma.organization.findMany({
    select: { id: true, name: true, allowedFormFieldIds: true },
    orderBy: { name: "asc" },
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold">Accès aux données des formulaires</h1>
        <p className="mt-1 text-sm text-slate-500">
          Activez les catégories que chaque client est autorisé à configurer dans ses formulaires.
        </p>
      </div>
      <DataAccessPolicyEditor
        organizations={organizations.map((organization) => ({
          ...organization,
          allowedFieldIds: parseAllowedFormFieldIds(organization.allowedFormFieldIds),
        }))}
        fields={FORM_DATA_CATALOG}
      />
    </div>
  )
}

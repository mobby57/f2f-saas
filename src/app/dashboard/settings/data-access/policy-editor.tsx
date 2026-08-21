"use client"

import { useState } from "react"
import type { FormDataField } from "@/lib/form-data-catalog"

type Organization = { id: string; name: string; allowedFieldIds: string[] }

export function DataAccessPolicyEditor({ organizations: initialOrganizations, fields }: { organizations: Organization[]; fields: FormDataField[] }) {
  const [organizations, setOrganizations] = useState(initialOrganizations)
  const [savingId, setSavingId] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)

  async function save(organization: Organization) {
    setSavingId(organization.id)
    setMessage(null)
    try {
      const response = await fetch(`/api/organizations/${organization.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ allowedFormFieldIds: organization.allowedFieldIds }),
      })
      if (!response.ok) {
        setMessage("La politique n’a pas pu être enregistrée.")
        return
      }
      setMessage(`Politique enregistrée pour ${organization.name}.`)
    } catch {
      setMessage("La politique n’a pas pu être enregistrée.")
    } finally {
      setSavingId(null)
    }
  }

  function toggle(organizationId: string, fieldId: string) {
    if (fieldId === "email" || fieldId === "iban") return
    setOrganizations((current) => current.map((organization) => {
      if (organization.id !== organizationId) return organization
      const allowedFieldIds = organization.allowedFieldIds.includes(fieldId)
        ? organization.allowedFieldIds.filter((id) => id !== fieldId)
        : [...organization.allowedFieldIds, fieldId]
      return { ...organization, allowedFieldIds }
    }))
  }

  return (
    <div className="space-y-4">
      {message && <p className="rounded-lg bg-slate-100 px-4 py-3 text-sm text-slate-700" role="status">{message}</p>}
      {organizations.map((organization) => (
        <section key={organization.id} className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="mb-4 flex items-center justify-between gap-4">
            <div>
              <h2 className="font-semibold text-slate-900">{organization.name}</h2>
              <p className="text-xs text-slate-500">{organization.allowedFieldIds.length} donnée(s) autorisée(s)</p>
            </div>
            <button type="button" onClick={() => save(organization)} disabled={savingId === organization.id} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-60">
              {savingId === organization.id ? "Enregistrement..." : "Enregistrer"}
            </button>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {fields.map((field) => (
              <label key={field.id} className="flex items-start gap-2 rounded-lg border border-slate-100 p-3 text-sm">
                <input type="checkbox" checked={organization.allowedFieldIds.includes(field.id)} onChange={() => toggle(organization.id, field.id)} disabled={field.id === "email" || field.id === "iban"} className="mt-0.5" />
                <span><span className="font-medium text-slate-800">{field.label}</span><span className="ml-1 text-xs text-slate-500">({field.category})</span></span>
              </label>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}

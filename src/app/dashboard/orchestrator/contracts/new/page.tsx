"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"

export default function NewContractPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setError("")

    const form = new FormData(e.currentTarget)
    const body = {
      clientName: form.get("clientName"),
      clientSiret: form.get("clientSiret") || undefined,
      clientContact: form.get("clientContact") || undefined,
      clientEmail: form.get("clientEmail") || undefined,
      clientPhone: form.get("clientPhone") || undefined,
      reference: form.get("reference"),
      description: form.get("description") || undefined,
      zones: form.get("zones") ? (form.get("zones") as string).split(",").map((z) => z.trim()) : undefined,
      volumeTarget: Number(form.get("volumeTarget")),
      monthlyTarget: form.get("monthlyTarget") ? Number(form.get("monthlyTarget")) : undefined,
      pricePerAdhesion: Number(form.get("pricePerAdhesion")) || 260,
      retrocession: Number(form.get("retrocession")) || 230,
      msMargin: Number(form.get("msMargin")) || 30,
      startDate: form.get("startDate"),
      endDate: form.get("endDate") || undefined,
      renewalDate: form.get("renewalDate") || undefined,
    }

    const res = await fetch("/api/contracts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    })

    if (!res.ok) {
      const data = await res.json()
      setError(data.error?.fieldErrors ? "Vérifiez les champs" : data.error || "Erreur")
      setLoading(false)
      return
    }

    router.push("/dashboard/orchestrator/contracts")
    router.refresh()
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Nouveau dossier contractuel</h1>
        <p className="text-slate-500 text-sm mt-1">Préparez le dossier avant revue, génération et signature du contrat.</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-6">
        <div className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-900">
          <strong>Brouillon interne.</strong> La création ne constitue pas un engagement : le dossier doit être revu avant toute génération contractuelle.
        </div>
        {error && (
          <div className="bg-red-50 text-red-700 px-4 py-2 rounded-lg text-sm">{error}</div>
        )}

        {/* ONG */}
        <fieldset className="space-y-4">
          <legend className="text-sm font-semibold text-slate-700 uppercase tracking-wide">1. Partie cocontractante (ONG)</legend>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Nom *" name="clientName" required />
            <Field label="SIRET *" name="clientSiret" placeholder="123 456 789 00001" required />
            <Field label="Contact habilité *" name="clientContact" required />
            <Field label="Email opérationnel *" name="clientEmail" type="email" required />
            <Field label="Téléphone direct *" name="clientPhone" type="tel" required />
          </div>
        </fieldset>

        {/* Contrat */}
        <fieldset className="space-y-4">
          <legend className="text-sm font-semibold text-slate-700 uppercase tracking-wide">2. Périmètre de la mission</legend>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Référence *" name="reference" placeholder="CTR-2026-001" required />
            <Field label="Zones d'intervention *" name="zones" placeholder="IDF, Lyon, Marseille" required />
            <Field label="Volume cible (adhésions) *" name="volumeTarget" type="number" required />
            <Field label="Objectif mensuel" name="monthlyTarget" type="number" />
            <Field label="Date début *" name="startDate" type="date" required />
            <Field label="Date fin" name="endDate" type="date" />
            <Field label="Date de renouvellement" name="renewalDate" type="date" />
          </div>
          <div className="col-span-2">
            <label className="block text-sm text-slate-600 mb-1">Objet et modalités de la mission *</label>
            <textarea
              name="description"
              rows={3}
              minLength={20}
              required
              placeholder="Objectifs, type de collecte, contraintes, livrables et modalités de pilotage."
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </fieldset>

        {/* Financier */}
        <fieldset className="space-y-4">
          <legend className="text-sm font-semibold text-slate-700 uppercase tracking-wide">3. Conditions financières</legend>
          <div className="grid grid-cols-3 gap-4">
            <Field label="Prix/adhésion (€)" name="pricePerAdhesion" type="number" defaultValue="260" />
            <Field label="Rétrocession PME (€)" name="retrocession" type="number" defaultValue="230" />
            <Field label="Marge MS (€)" name="msMargin" type="number" defaultValue="30" />
          </div>
        </fieldset>

        <div className="flex gap-3 pt-4">
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition"
          >
            {loading ? "Création..." : "Créer le brouillon contractuel"}
          </button>
          <button
            type="button"
            onClick={() => router.back()}
            className="px-6 py-2 bg-slate-100 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-200 transition"
          >
            Annuler
          </button>
        </div>
      </form>
    </div>
  )
}

function Field({
  label,
  name,
  type = "text",
  placeholder,
  required,
  defaultValue,
}: {
  label: string
  name: string
  type?: string
  placeholder?: string
  required?: boolean
  defaultValue?: string
}) {
  return (
    <div>
      <label className="block text-sm text-slate-600 mb-1">{label}</label>
      <input
        name={name}
        type={type}
        placeholder={placeholder}
        required={required}
        defaultValue={defaultValue}
        className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
    </div>
  )
}

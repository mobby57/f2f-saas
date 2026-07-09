"use client"

import { useState } from "react"

export default function PartnerApplyPage() {
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    setError("")

    const form = new FormData(e.currentTarget)
    const body = {
      companyName: form.get("companyName"),
      siret: form.get("siret") || undefined,
      legalForm: form.get("legalForm") || undefined,
      address: form.get("address") || undefined,
      website: form.get("website") || undefined,
      contactName: form.get("contactName"),
      contactEmail: form.get("contactEmail"),
      contactPhone: form.get("contactPhone") || undefined,
      experience: form.get("experience") || undefined,
      teamSize: form.get("teamSize") ? Number(form.get("teamSize")) : undefined,
      zones: form.get("zones") ? (form.get("zones") as string).split(",").map((z) => z.trim()) : undefined,
      motivation: form.get("motivation") || undefined,
    }

    const res = await fetch("/api/partners/applications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    })

    if (!res.ok) {
      const data = await res.json()
      setError(data.error || "Erreur lors de l'envoi")
      setLoading(false)
      return
    }

    setSubmitted(true)
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white flex items-center justify-center p-6">
        <div className="max-w-md text-center space-y-4">
          <div className="text-5xl">🎉</div>
          <h1 className="text-2xl font-bold text-slate-800">Candidature envoyée !</h1>
          <p className="text-slate-600">
            Merci pour votre intérêt. Notre équipe examine votre dossier et vous recontacte
            sous 48h ouvrées.
          </p>
          <p className="text-sm text-slate-400">
            Vous recevrez un email de confirmation à l'adresse indiquée.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white py-12 px-6">
      <div className="max-w-2xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-3">
          <h1 className="text-3xl font-bold text-slate-800">
            Rejoignez le réseau MS Conseil
          </h1>
          <p className="text-lg text-slate-600 max-w-lg mx-auto">
            Vous êtes une PME de collecte ou vous souhaitez vous lancer sur le marché du
            face-à-face ? Nous vous accompagnons.
          </p>
        </div>

        {/* Avantages */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Benefit icon="📈" title="Accès au marché" text="Contrats ONG sécurisés, attribution progressive" />
          <Benefit icon="🎓" title="Accompagnement" text="Formation, outils, méthodologie éprouvée" />
          <Benefit icon="🏅" title="Label qualité" text="Certification mesurable (Bronze → Platinum)" />
        </div>

        {/* Formulaire */}
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200 shadow-lg p-8 space-y-6">
          {error && (
            <div className="bg-red-50 text-red-700 px-4 py-3 rounded-lg text-sm">{error}</div>
          )}

          <fieldset className="space-y-4">
            <legend className="text-sm font-semibold text-slate-700 uppercase tracking-wide mb-2">
              Votre entreprise
            </legend>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Nom de l'entreprise *" name="companyName" required />
              <Field label="SIRET" name="siret" placeholder="123 456 789 00001" />
              <Field label="Forme juridique" name="legalForm" placeholder="SAS, SARL, EI..." />
              <Field label="Adresse" name="address" />
              <Field label="Site web" name="website" type="url" placeholder="https://..." />
            </div>
          </fieldset>

          <fieldset className="space-y-4">
            <legend className="text-sm font-semibold text-slate-700 uppercase tracking-wide mb-2">
              Contact principal
            </legend>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Nom complet *" name="contactName" required />
              <Field label="Email *" name="contactEmail" type="email" required />
              <Field label="Téléphone" name="contactPhone" type="tel" />
            </div>
          </fieldset>

          <fieldset className="space-y-4">
            <legend className="text-sm font-semibold text-slate-700 uppercase tracking-wide mb-2">
              Votre projet
            </legend>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Taille d'équipe prévue" name="teamSize" type="number" placeholder="5" />
              <Field label="Zones géographiques" name="zones" placeholder="IDF, Lyon, Lille..." />
            </div>
            <div>
              <label className="block text-sm text-slate-600 mb-1">
                Expérience en collecte de fonds
              </label>
              <textarea
                name="experience"
                rows={3}
                placeholder="Décrivez votre expérience dans le secteur (ou indiquez si vous débutez)"
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm text-slate-600 mb-1">
                Motivation
              </label>
              <textarea
                name="motivation"
                rows={3}
                placeholder="Pourquoi souhaitez-vous rejoindre le réseau MS Conseil ?"
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </fieldset>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 transition text-sm"
          >
            {loading ? "Envoi en cours..." : "Envoyer ma candidature"}
          </button>

          <p className="text-xs text-slate-400 text-center">
            En soumettant ce formulaire, vous acceptez que MS Conseil traite vos données pour
            étudier votre candidature.{" "}
            <a href="/legal/privacy" className="underline">
              Politique de confidentialité
            </a>
          </p>
        </form>
      </div>
    </div>
  )
}

function Field({
  label,
  name,
  type = "text",
  placeholder,
  required,
}: {
  label: string
  name: string
  type?: string
  placeholder?: string
  required?: boolean
}) {
  return (
    <div>
      <label className="block text-sm text-slate-600 mb-1">{label}</label>
      <input
        name={name}
        type={type}
        placeholder={placeholder}
        required={required}
        className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
    </div>
  )
}

function Benefit({ icon, title, text }: { icon: string; title: string; text: string }) {
  return (
    <div className="bg-blue-50/50 rounded-xl p-4 text-center border border-blue-100">
      <div className="text-2xl mb-2">{icon}</div>
      <p className="font-semibold text-slate-800 text-sm">{title}</p>
      <p className="text-xs text-slate-500 mt-1">{text}</p>
    </div>
  )
}

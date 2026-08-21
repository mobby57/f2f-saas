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
      kbisUrl: form.get("kbisUrl") || undefined,
      insuranceUrl: form.get("insuranceUrl") || undefined,
      referencesUrl: form.get("referencesUrl") || undefined,
    }

    try {
      const res = await fetch("/api/partners/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })

      if (!res.ok) {
        const data = await res.json()
        setError(typeof data.error === "string" ? data.error : "Veuillez vérifier les informations renseignées.")
        return
      }

      setSubmitted(true)
    } catch {
      setError("La candidature n'a pas pu être envoyée. Vérifiez votre connexion et réessayez.")
    } finally {
      setLoading(false)
    }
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
            Vous recevrez un email de confirmation à l&apos;adresse indiquée.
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
          <p className="text-lg text-slate-600 max-w-xl mx-auto">
            Déposez votre dossier de préqualification. Nous évaluons la solidité juridique,
            la capacité terrain et l&apos;adéquation de votre projet avec le réseau.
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
              1. Identité juridique
            </legend>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Nom de l&apos;entreprise *" name="companyName" required />
              <Field label="SIRET *" name="siret" placeholder="123 456 789 00001" required />
              <div>
                <label htmlFor="legalForm" className="block text-sm text-slate-600 mb-1">Forme juridique *</label>
                <select id="legalForm" name="legalForm" required className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="">Sélectionner</option>
                  {["SAS", "SASU", "SARL", "EURL", "SA", "EI", "Association", "Autre"].map((legalForm) => (
                    <option key={legalForm} value={legalForm}>{legalForm}</option>
                  ))}
                </select>
              </div>
              <Field label="Adresse du siège *" name="address" required />
              <Field label="Site web" name="website" type="url" placeholder="https://..." />
            </div>
          </fieldset>

          <fieldset className="space-y-4">
            <legend className="text-sm font-semibold text-slate-700 uppercase tracking-wide mb-2">
              2. Contact décisionnaire
            </legend>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Nom complet *" name="contactName" required />
              <Field label="Email *" name="contactEmail" type="email" required />
              <Field label="Téléphone direct *" name="contactPhone" type="tel" required />
            </div>
          </fieldset>

          <fieldset className="space-y-4">
            <legend className="text-sm font-semibold text-slate-700 uppercase tracking-wide mb-2">
              3. Capacité et projet terrain
            </legend>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Collecteurs mobilisables *" name="teamSize" type="number" placeholder="5" required />
              <Field label="Zones d'intervention *" name="zones" placeholder="IDF, Lyon, Lille..." required />
            </div>
            <div>
              <label htmlFor="experience" className="block text-sm text-slate-600 mb-1">
                Expérience en collecte face-à-face *
              </label>
              <textarea
                id="experience"
                name="experience"
                rows={3}
                required
                minLength={40}
                placeholder="Décrivez vos campagnes, donneurs d'ordre, volumes, méthodes de supervision et résultats."
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label htmlFor="motivation" className="block text-sm text-slate-600 mb-1">
                Projet avec le réseau *
              </label>
              <textarea
                id="motivation"
                name="motivation"
                rows={3}
                required
                minLength={40}
                placeholder="Précisez votre calendrier de démarrage, vos objectifs et les besoins d'accompagnement identifiés."
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </fieldset>

          <fieldset className="space-y-4">
            <legend className="text-sm font-semibold text-slate-700 uppercase tracking-wide mb-2">
              4. Pièces de préqualification
            </legend>
            <p className="text-xs text-slate-500">
              Facultatif à ce stade. Partagez des liens sécurisés vers les documents disponibles ;
              les pièces manquantes seront demandées après le premier échange.
            </p>
            <div className="grid grid-cols-1 gap-4">
              <Field label="Extrait Kbis ou justificatif d'immatriculation" name="kbisUrl" type="url" placeholder="https://..." />
              <Field label="Attestation d'assurance responsabilité civile professionnelle" name="insuranceUrl" type="url" placeholder="https://..." />
              <Field label="Références, présentation ou portfolio" name="referencesUrl" type="url" placeholder="https://..." />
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
            Les champs marqués d&apos;un * sont requis pour l&apos;étude du dossier. En soumettant ce
            formulaire, vous acceptez que MS Conseil traite vos données pour étudier votre candidature.{" "}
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

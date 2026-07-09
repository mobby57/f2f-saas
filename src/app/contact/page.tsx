"use client"

import { useState } from "react"
import Link from "next/link"

export default function ContactONGPage() {
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)

    const form = new FormData(e.currentTarget)
    const body = {
      organizationName: form.get("organizationName"),
      contactName: form.get("contactName"),
      email: form.get("email"),
      phone: form.get("phone") || undefined,
      annualDonors: form.get("annualDonors") || undefined,
      currentProvider: form.get("currentProvider") || undefined,
      message: form.get("message") || undefined,
    }

    // Envoyer via une API interne (ou webhook)
    try {
      await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })
    } catch {
      // On affiche quand même la confirmation
    }

    setSubmitted(true)
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white flex items-center justify-center p-6">
        <div className="max-w-md text-center space-y-4">
          <div className="text-5xl">✅</div>
          <h1 className="text-2xl font-bold text-slate-800">Demande envoyée !</h1>
          <p className="text-slate-600">
            Merci pour votre intérêt. Notre équipe vous recontacte sous 24h ouvrées
            pour comprendre vos besoins et vous proposer un accompagnement adapté.
          </p>
          <Link href="/" className="text-blue-600 hover:underline text-sm inline-block mt-4">
            ← Retour à l'accueil
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      {/* Header */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-6 py-4 flex justify-between items-center">
          <Link href="/" className="text-lg font-bold text-slate-800">
            F2F<span className="text-blue-600">Manager</span>
          </Link>
          <Link href="/login" className="text-sm text-slate-500 hover:text-slate-700">
            Se connecter
          </Link>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Gauche : arguments */}
          <div className="space-y-8">
            <div>
              <p className="text-sm font-medium text-blue-600 uppercase tracking-wide mb-2">
                Pour les associations
              </p>
              <h1 className="text-3xl font-bold text-slate-800">
                Externalisez votre collecte face-à-face en toute confiance
              </h1>
              <p className="text-slate-600 mt-3">
                Un interlocuteur unique. Des partenaires certifiés. Une qualité mesurée en temps réel.
                Concentrez-vous sur votre mission, on s'occupe du reste.
              </p>
            </div>

            <div className="space-y-4">
              <Argument
                icon="📄"
                title="Un seul contrat"
                text="Vous signez avec MS Conseil. Nous sélectionnons et supervistons les meilleures PME pour vous."
              />
              <Argument
                icon="✅"
                title="Qualité garantie"
                text="Scoring objectif à M1, M3, M6, M12. Bonus si les donateurs restent, malus sinon."
              />
              <Argument
                icon="📊"
                title="Transparence totale"
                text="Portail client temps réel : KPIs, adhésions, qualité, exports — visible 24/7."
              />
              <Argument
                icon="🏅"
                title="Partenaires labellisés"
                text="Bronze → Platinum. Certification basée sur les données, pas sur les déclarations."
              />
              <Argument
                icon="💰"
                title="Prix simple"
                text="260€ par adhésion validée (tout inclus : terrain, plateforme, qualité, RGPD)."
              />
              <Argument
                icon="🔒"
                title="RGPD intégré"
                text="DPA, audit trail, isolation des données, notification violations 24h."
              />
            </div>

            {/* Social proof */}
            <div className="bg-slate-50 rounded-xl p-5 border border-slate-200">
              <p className="text-sm text-slate-500 mb-2">Nos atouts</p>
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <p className="text-2xl font-bold text-slate-800">10 ans</p>
                  <p className="text-xs text-slate-400">d'expérience terrain</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-800">500+</p>
                  <p className="text-xs text-slate-400">tests automatisés</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-800">Factur-X</p>
                  <p className="text-xs text-slate-400">conforme EN 16931</p>
                </div>
              </div>
            </div>
          </div>

          {/* Droite : formulaire */}
          <div>
            <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200 shadow-lg p-8 space-y-5 sticky top-8">
              <h2 className="text-lg font-bold text-slate-800">Demander une présentation</h2>
              <p className="text-sm text-slate-500">
                Remplissez ce formulaire et nous vous recontactons sous 24h.
              </p>

              <Field label="Nom de l'association *" name="organizationName" required />
              <Field label="Votre nom *" name="contactName" required />
              <Field label="Email professionnel *" name="email" type="email" required />
              <Field label="Téléphone" name="phone" type="tel" />

              <div>
                <label className="block text-sm text-slate-600 mb-1">Donateurs réguliers recrutés/an</label>
                <select
                  name="annualDonors"
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">— Sélectionnez —</option>
                  <option value="<500">Moins de 500</option>
                  <option value="500-2000">500 — 2 000</option>
                  <option value="2000-5000">2 000 — 5 000</option>
                  <option value="5000-10000">5 000 — 10 000</option>
                  <option value=">10000">Plus de 10 000</option>
                  <option value="start">Nous n'avons pas encore de F2F</option>
                </select>
              </div>

              <div>
                <label className="block text-sm text-slate-600 mb-1">Prestataire actuel (si applicable)</label>
                <input
                  name="currentProvider"
                  placeholder="Nom de l'agence actuelle"
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm text-slate-600 mb-1">Message (optionnel)</label>
                <textarea
                  name="message"
                  rows={3}
                  placeholder="Décrivez votre besoin ou posez une question"
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 transition text-sm"
              >
                {loading ? "Envoi..." : "Demander une présentation"}
              </button>

              <p className="text-xs text-slate-400 text-center">
                Sans engagement. Vos données sont traitées conformément à notre{" "}
                <Link href="/legal/privacy" className="underline">politique de confidentialité</Link>.
              </p>
            </form>
          </div>
        </div>
      </main>
    </div>
  )
}

function Field({ label, name, type = "text", required, placeholder }: {
  label: string; name: string; type?: string; required?: boolean; placeholder?: string
}) {
  return (
    <div>
      <label className="block text-sm text-slate-600 mb-1">{label}</label>
      <input
        name={name}
        type={type}
        required={required}
        placeholder={placeholder}
        className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
    </div>
  )
}

function Argument({ icon, title, text }: { icon: string; title: string; text: string }) {
  return (
    <div className="flex gap-3">
      <span className="text-xl flex-shrink-0">{icon}</span>
      <div>
        <p className="font-semibold text-slate-800 text-sm">{title}</p>
        <p className="text-xs text-slate-500 mt-0.5">{text}</p>
      </div>
    </div>
  )
}

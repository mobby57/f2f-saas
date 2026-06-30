"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useOnlineStatus, saveAdhesionOffline } from "@/lib/offline"

interface Campaign {
  id: string
  name: string
  client: string
}

export function AdhesionForm({ campaigns }: { campaigns: Campaign[] }) {
  const router = useRouter()
  const isOnline = useOnlineStatus()
  const [step, setStep] = useState<1 | 2 | 3>(1)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<{ success: boolean; error?: string; offline?: boolean } | null>(null)

  // Form state
  const [form, setForm] = useState({
    campaignId: campaigns[0]?.id ?? "",
    donorFirstName: "",
    donorLastName: "",
    donorEmail: "",
    donorPhone: "",
    iban: "",
    monthlyAmount: 15,
  })

  const update = (field: string, value: string | number) => {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  // Validation par étape
  const canGoStep2 = form.campaignId && form.donorFirstName && form.donorLastName && form.donorEmail
  const canGoStep3 = form.iban.length >= 14 && form.monthlyAmount >= 1

  async function handleSubmit() {
    setLoading(true)
    setResult(null)

    // Mode offline : sauvegarder localement
    if (!isOnline) {
      try {
        await saveAdhesionOffline(form)
        setResult({ success: true, offline: true })
        setTimeout(() => {
          setStep(1)
          setForm((prev) => ({
            ...prev,
            donorFirstName: "",
            donorLastName: "",
            donorEmail: "",
            donorPhone: "",
            iban: "",
            monthlyAmount: 15,
          }))
          setResult(null)
        }, 2500)
      } catch {
        setResult({ success: false, error: "Erreur sauvegarde locale" })
      } finally {
        setLoading(false)
      }
      return
    }

    try {
      const res = await fetch("/api/adhesions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      })

      const data = await res.json()

      if (res.ok) {
        setResult({ success: true })
        // Reset pour prochaine adhésion
        setTimeout(() => {
          setStep(1)
          setForm((prev) => ({
            ...prev,
            donorFirstName: "",
            donorLastName: "",
            donorEmail: "",
            donorPhone: "",
            iban: "",
            monthlyAmount: 15,
          }))
          setResult(null)
        }, 2000)
      } else {
        setResult({ success: false, error: data.error || data.ibanError })
      }
    } catch {
      // Network failed — fallback offline
      try {
        await saveAdhesionOffline(form)
        setResult({ success: true, offline: true })
        setTimeout(() => {
          setStep(1)
          setForm((prev) => ({
            ...prev,
            donorFirstName: "",
            donorLastName: "",
            donorEmail: "",
            donorPhone: "",
            iban: "",
            monthlyAmount: 15,
          }))
          setResult(null)
        }, 2500)
      } catch {
        setResult({ success: false, error: "Erreur réseau et sauvegarde locale impossible" })
      }
    } finally {
      setLoading(false)
    }
  }

  // Résultat feedback
  if (result?.success) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center" role="alert">
        <div className={`w-16 h-16 rounded-full flex items-center justify-center text-3xl mb-4 ${result.offline ? "bg-yellow-500/20" : "bg-green-500/20"}`}>
          {result.offline ? "📡" : "✓"}
        </div>
        <h2 className={`text-xl font-bold ${result.offline ? "text-yellow-400" : "text-green-400"}`}>
          {result.offline ? "Sauvegardée hors-ligne" : "Adhésion validée !"}
        </h2>
        <p className="text-sm text-slate-500 mt-2">
          {result.offline ? "Sera synchronisée au retour du réseau" : "Prochaine adhésion dans 2s..."}
        </p>
      </div>
    )
  }

  return (
    <div className="max-w-lg mx-auto">
      {/* Progress */}
      <div className="flex items-center gap-2 mb-8" role="progressbar" aria-valuenow={step} aria-valuemin={1} aria-valuemax={3}>
        {[1, 2, 3].map((s) => (
          <div key={s} className="flex-1 flex items-center gap-2">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                s <= step ? "bg-blue-500 text-slate-800" : "bg-slate-100 text-slate-400"
              }`}
            >
              {s}
            </div>
            {s < 3 && (
              <div className={`flex-1 h-0.5 ${s < step ? "bg-blue-500" : "bg-slate-100"}`} />
            )}
          </div>
        ))}
      </div>

      {/* Step labels */}
      <div className="flex justify-between text-xs text-slate-400 mb-6 -mt-4 px-1">
        <span>Donateur</span>
        <span>Paiement</span>
        <span>Confirmation</span>
      </div>

      {/* Error */}
      {result?.error && (
        <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm" role="alert">
          {result.error}
        </div>
      )}

      {/* STEP 1 — Donateur */}
      {step === 1 && (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">Informations donateur</h2>

          <div>
            <label htmlFor="campaignId" className="block text-sm text-slate-500 mb-1">Campagne</label>
            <select
              id="campaignId"
              value={form.campaignId}
              onChange={(e) => update("campaignId", e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg bg-white/[0.06] border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
            >
              {campaigns.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} — {c.client}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="donorFirstName" className="block text-sm text-slate-500 mb-1">Prénom</label>
              <input
                id="donorFirstName"
                type="text"
                value={form.donorFirstName}
                onChange={(e) => update("donorFirstName", e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg bg-white/[0.06] border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                placeholder="Jean"
                autoComplete="off"
              />
            </div>
            <div>
              <label htmlFor="donorLastName" className="block text-sm text-slate-500 mb-1">Nom</label>
              <input
                id="donorLastName"
                type="text"
                value={form.donorLastName}
                onChange={(e) => update("donorLastName", e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg bg-white/[0.06] border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                placeholder="Dupont"
                autoComplete="off"
              />
            </div>
          </div>

          <div>
            <label htmlFor="donorEmail" className="block text-sm text-slate-500 mb-1">Email</label>
            <input
              id="donorEmail"
              type="email"
              value={form.donorEmail}
              onChange={(e) => update("donorEmail", e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg bg-white/[0.06] border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
              placeholder="jean.dupont@email.com"
              autoComplete="off"
            />
          </div>

          <div>
            <label htmlFor="donorPhone" className="block text-sm text-slate-500 mb-1">Téléphone <span className="text-slate-400">(optionnel)</span></label>
            <input
              id="donorPhone"
              type="tel"
              value={form.donorPhone}
              onChange={(e) => update("donorPhone", e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg bg-white/[0.06] border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
              placeholder="06 12 34 56 78"
              autoComplete="off"
            />
          </div>

          <button
            onClick={() => setStep(2)}
            disabled={!canGoStep2}
            className="w-full mt-4 py-3 rounded-lg bg-blue-500 text-slate-800 font-medium text-sm disabled:opacity-40 disabled:cursor-not-allowed hover:bg-blue-600 transition-colors"
          >
            Suivant →
          </button>
        </div>
      )}

      {/* STEP 2 — Paiement */}
      {step === 2 && (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">Paiement</h2>

          <div>
            <label htmlFor="iban" className="block text-sm text-slate-500 mb-1">IBAN</label>
            <input
              id="iban"
              type="text"
              value={form.iban}
              onChange={(e) => update("iban", e.target.value.toUpperCase())}
              className="w-full px-3 py-2.5 rounded-lg bg-white/[0.06] border border-slate-200 text-sm font-mono tracking-wide focus:outline-none focus:ring-2 focus:ring-blue-500/50"
              placeholder="FR76 3000 6000 0112 3456 7890 189"
              autoComplete="off"
            />
            <p className="text-xs text-slate-400 mt-1">Format : FR76 suivi de 23 chiffres</p>
          </div>

          <div>
            <label htmlFor="monthlyAmount" className="block text-sm text-slate-500 mb-1">Montant mensuel (€)</label>
            <div className="grid grid-cols-4 gap-2 mb-2">
              {[10, 15, 20, 30].map((amount) => (
                <button
                  key={amount}
                  type="button"
                  onClick={() => update("monthlyAmount", amount)}
                  className={`py-2 rounded-lg text-sm font-medium transition-colors ${
                    form.monthlyAmount === amount
                      ? "bg-blue-500 text-slate-800"
                      : "bg-white/[0.06] border border-slate-200 text-slate-600 hover:bg-white/[0.1]"
                  }`}
                >
                  {amount}€
                </button>
              ))}
            </div>
            <input
              id="monthlyAmount"
              type="number"
              min={1}
              value={form.monthlyAmount}
              onChange={(e) => update("monthlyAmount", parseInt(e.target.value) || 0)}
              className="w-full px-3 py-2.5 rounded-lg bg-white/[0.06] border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
            />
          </div>

          <div className="flex gap-3 mt-4">
            <button
              onClick={() => setStep(1)}
              className="flex-1 py-3 rounded-lg border border-slate-200 text-sm font-medium hover:bg-white/[0.04] transition-colors"
            >
              ← Retour
            </button>
            <button
              onClick={() => setStep(3)}
              disabled={!canGoStep3}
              className="flex-1 py-3 rounded-lg bg-blue-500 text-slate-800 font-medium text-sm disabled:opacity-40 disabled:cursor-not-allowed hover:bg-blue-600 transition-colors"
            >
              Suivant →
            </button>
          </div>
        </div>
      )}

      {/* STEP 3 — Confirmation */}
      {step === 3 && (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">Confirmer l&apos;adhésion</h2>

          <div className="p-4 rounded-lg bg-white/[0.04] border border-slate-200 space-y-3">
            <SummaryRow label="Donateur" value={`${form.donorFirstName} ${form.donorLastName}`} />
            <SummaryRow label="Email" value={form.donorEmail} />
            <SummaryRow label="IBAN" value={form.iban.slice(0, 8) + "••••" + form.iban.slice(-4)} />
            <SummaryRow label="Montant" value={`${form.monthlyAmount} €/mois`} />
            <SummaryRow label="Campagne" value={campaigns.find((c) => c.id === form.campaignId)?.name ?? ""} />
          </div>

          <div className="flex gap-3 mt-4">
            <button
              onClick={() => setStep(2)}
              className="flex-1 py-3 rounded-lg border border-slate-200 text-sm font-medium hover:bg-white/[0.04] transition-colors"
            >
              ← Retour
            </button>
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="flex-1 py-3 rounded-lg bg-green-500 text-slate-800 font-medium text-sm disabled:opacity-60 hover:bg-green-600 transition-colors"
            >
              {loading ? "Envoi..." : "✓ Valider l'adhésion"}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between text-sm">
      <span className="text-slate-500">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  )
}

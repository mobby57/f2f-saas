"use client"

import { useEffect, useState } from "react"
import type { PricingSettings, RetrocessionTierConfig } from "@/lib/settings.service"

export default function PricingSettingsPage() {
  const [settings, setSettings] = useState<PricingSettings | null>(null)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    fetch("/api/settings/pricing")
      .then((r) => r.json())
      .then(setSettings)
      .catch(() => setError("Impossible de charger les tarifs"))
  }, [])

  function updateTier(index: number, field: keyof RetrocessionTierConfig, value: string | number) {
    if (!settings) return
    const tiers = [...settings.tiers]
    tiers[index] = { ...tiers[index], [field]: value }
    setSettings({ ...settings, tiers })
  }

  async function handleSave() {
    if (!settings) return
    setError("")
    const res = await fetch("/api/settings/pricing", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    })
    const data = await res.json()
    if (!res.ok) {
      setError(data.error || "Erreur de sauvegarde")
      return
    }
    setSettings(data)
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  if (!settings) {
    return <p className="text-slate-500 text-sm">Chargement…</p>
  }

  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Tarification</h1>
        <p className="text-slate-500 text-sm mt-1">
          Prix facturé aux ONG et grille de rétrocession progressive aux partenaires.
        </p>
      </div>

      <section className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
        <h2 className="font-semibold text-slate-800">Prix par adhésion</h2>
        <div className="grid grid-cols-3 gap-4">
          <NumField label="Prix ONG" value={settings.revenuePerAdhesion} unit="€"
            onChange={(v) => setSettings({ ...settings, revenuePerAdhesion: v })} />
          <NumField label="Part partenaire" value={settings.orgShare} unit="€"
            onChange={(v) => setSettings({ ...settings, orgShare: v })} />
          <NumField label="Marge MS Conseil" value={settings.agencyShare} unit="€"
            onChange={(v) => setSettings({ ...settings, agencyShare: v })} />
        </div>
        <p className="text-xs text-slate-400">
          Total : {settings.orgShare + settings.agencyShare} €
          {settings.revenuePerAdhesion !== settings.orgShare + settings.agencyShare && (
            <span className="text-red-500 ml-2">— doit égaler le prix ONG</span>
          )}
        </p>
      </section>

      <section className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
        <h2 className="font-semibold text-slate-800">Paliers de rétrocession</h2>
        <div className="space-y-3">
          {settings.tiers.map((tier, i) => (
            <div key={tier.tier} className="grid grid-cols-3 gap-3 p-3 bg-slate-50 rounded-lg items-end">
              <div>
                <label className="block text-xs text-slate-600 mb-1">Palier</label>
                <p className="text-sm font-medium text-slate-800">{tier.tier}</p>
              </div>
              <NumField label="Volume min/mois" value={tier.minVolume} unit="PA"
                onChange={(v) => updateTier(i, "minVolume", v)} />
              <NumField label="Rétrocession" value={tier.rate} unit="€/PA"
                onChange={(v) => updateTier(i, "rate", v)} />
            </div>
          ))}
        </div>
      </section>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="flex items-center gap-3">
        <button onClick={handleSave} className="px-6 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition">
          Enregistrer
        </button>
        {saved && <span className="text-sm text-green-600 font-medium">✓ Sauvegardé</span>}
      </div>
    </div>
  )
}

function NumField({ label, value, unit, onChange }: { label: string; value: number; unit: string; onChange: (v: number) => void }) {
  return (
    <div>
      <label className="block text-xs text-slate-600 mb-1">{label}</label>
      <div className="flex items-center gap-2">
        <input type="number" value={value} onChange={(e) => onChange(Number(e.target.value))}
          className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
        <span className="text-xs text-slate-400 whitespace-nowrap">{unit}</span>
      </div>
    </div>
  )
}

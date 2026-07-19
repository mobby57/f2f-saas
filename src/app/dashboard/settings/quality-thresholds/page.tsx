"use client"

import { useEffect, useState } from "react"
import type { QualityThresholdSettings } from "@/lib/settings.service"

/**
 * Configuration des seuils qualité — ADMIN
 */
export default function QualityThresholdsPage() {
  const [thresholds, setThresholds] = useState<QualityThresholdSettings | null>(null)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    fetch("/api/settings/quality").then((r) => r.json()).then(setThresholds)
  }, [])

  function updateField(key: keyof QualityThresholdSettings, value: number | string) {
    if (!thresholds) return
    setThresholds((prev) => prev ? { ...prev, [key]: value } : prev)
  }

  async function handleSave() {
    if (!thresholds) return
    setError("")
    const res = await fetch("/api/settings/quality", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(thresholds),
    })
    if (!res.ok) {
      const data = await res.json()
      setError(data.error || "Erreur de sauvegarde")
      return
    }
    setThresholds(await res.json())
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  if (!thresholds) return <p className="text-slate-500 text-sm">Chargement…</p>

  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Seuils qualité & certification</h1>
        <p className="text-slate-500 text-sm mt-1">
          Configurez les seuils qui pilotent la certification, les bonus/malus et les alertes.
          Toute modification prend effet au prochain calcul mensuel.
        </p>
      </div>

      {/* Certification */}
      <Section title="🏅 Certification">
        <div className="grid grid-cols-3 gap-4">
          <ThresholdGroup title="Bronze" fields={[
            { label: "Survie M3 ≥", key: "bronze_m3", unit: "%" },
            { label: "Audit ≥", key: "bronze_audit", unit: "/100" },
            { label: "Conformité ≥", key: "bronze_compliance", unit: "%" },
          ]} thresholds={thresholds} onChange={updateField} />
          <ThresholdGroup title="Silver" fields={[
            { label: "Survie M3 ≥", key: "silver_m3", unit: "%" },
            { label: "Survie M6 ≥", key: "silver_m6", unit: "%" },
            { label: "Audit ≥", key: "silver_audit", unit: "/100" },
          ]} thresholds={thresholds} onChange={updateField} />
          <ThresholdGroup title="Gold" fields={[
            { label: "Survie M6 ≥", key: "gold_m6", unit: "%" },
            { label: "Survie M12 ≥", key: "gold_m12", unit: "%" },
            { label: "Audit ≥", key: "gold_audit", unit: "/100" },
          ]} thresholds={thresholds} onChange={updateField} />
        </div>
        <div className="mt-4 p-3 bg-slate-50 rounded-lg">
          <p className="text-xs text-slate-500 font-medium mb-2">Platinum</p>
          <div className="grid grid-cols-3 gap-3">
            <Field label="Survie M12 ≥" value={thresholds.platinum_m12} unit="%" onChange={(v) => updateField("platinum_m12", v)} />
            <Field label="Audit ≥" value={thresholds.platinum_audit} unit="/100" onChange={(v) => updateField("platinum_audit", v)} />
            <Field label="Ancienneté ≥" value={thresholds.platinum_months} unit="mois" onChange={(v) => updateField("platinum_months", v)} />
          </div>
        </div>
      </Section>

      {/* Bonus */}
      <Section title="🟢 Bonus qualité">
        <div className="space-y-3">
          <BonusRow label="Bonus M3" thresholdKey="bonus_m3_threshold" amountKey="bonus_m3_amount" thresholds={thresholds} onChange={updateField} />
          <BonusRow label="Bonus M6" thresholdKey="bonus_m6_threshold" amountKey="bonus_m6_amount" thresholds={thresholds} onChange={updateField} />
          <BonusRow label="Bonus M12" thresholdKey="bonus_m12_threshold" amountKey="bonus_m12_amount" thresholds={thresholds} onChange={updateField} />
        </div>
      </Section>

      {/* Malus */}
      <Section title="🔴 Malus attrition">
        <div className="space-y-3">
          <BonusRow label="Malus M1" thresholdKey="malus_m1_threshold" amountKey="malus_m1_amount" thresholds={thresholds} onChange={updateField} isMalus />
          <BonusRow label="Malus M3" thresholdKey="malus_m3_threshold" amountKey="malus_m3_amount" thresholds={thresholds} onChange={updateField} isMalus />
          <BonusRow label="Malus M6" thresholdKey="malus_m6_threshold" amountKey="malus_m6_amount" thresholds={thresholds} onChange={updateField} isMalus />
        </div>
        <p className="text-xs text-slate-400 mt-2">Les malus ne sont pas cumulables — seul le plus sévère s&apos;applique.</p>
      </Section>

      {/* EWS */}
      <Section title="⚠️ Early Warning System">
        <div className="grid grid-cols-2 gap-4">
          <Field label="Baisse volume déclencheur" value={thresholds.ews_volume_decline} unit="%" onChange={(v) => updateField("ews_volume_decline", v)} />
          <Field label="Hausse rejet déclencheur" value={thresholds.ews_reject_spike} unit="pts" onChange={(v) => updateField("ews_reject_spike", v)} />
          <Field label="Survie M1 minimum" value={thresholds.ews_survival_m1_min} unit="%" onChange={(v) => updateField("ews_survival_m1_min", v)} />
          <Field label="Saisie tardive maximum" value={thresholds.ews_late_entry_max} unit="%" onChange={(v) => updateField("ews_late_entry_max", v)} />
        </div>
      </Section>

      {/* Attribution */}
      <Section title="🎯 Règles d'attribution">
        <div className="grid grid-cols-2 gap-4">
          <Field label="Volume max par partenaire" value={thresholds.max_volume_share} unit="%" onChange={(v) => updateField("max_volume_share", v)} />
          <div>
            <label className="block text-xs text-slate-600 mb-1">Certif minimum contrats premium</label>
            <select
              value={thresholds.min_cert_for_premium}
              onChange={(e) => updateField("min_cert_for_premium", e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
            >
              <option value="BRONZE">Bronze</option>
              <option value="SILVER">Silver</option>
              <option value="GOLD">Gold</option>
              <option value="PLATINUM">Platinum</option>
            </select>
          </div>
        </div>
      </Section>

      {/* Save */}
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="flex items-center gap-3 pt-4">
        <button onClick={handleSave} className="px-6 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition">
          Enregistrer les modifications
        </button>
        {saved && <span className="text-sm text-green-600 font-medium">✓ Sauvegardé</span>}
      </div>
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6">
      <h2 className="text-lg font-semibold text-slate-800 mb-4">{title}</h2>
      {children}
    </div>
  )
}

function Field({ label, value, unit, onChange }: { label: string; value: number; unit: string; onChange: (v: number) => void }) {
  return (
    <div>
      <label className="block text-xs text-slate-600 mb-1">{label}</label>
      <div className="flex items-center gap-2">
        <input
          type="number"
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm"
        />
        <span className="text-xs text-slate-400 whitespace-nowrap">{unit}</span>
      </div>
    </div>
  )
}

function ThresholdGroup({ title, fields, thresholds, onChange }: {
  title: string; fields: { label: string; key: keyof QualityThresholdSettings; unit: string }[]
  thresholds: QualityThresholdSettings; onChange: (key: keyof QualityThresholdSettings, value: number) => void
}) {
  return (
    <div className="p-3 bg-slate-50 rounded-lg">
      <p className="text-xs text-slate-500 font-medium mb-2">{title}</p>
      <div className="space-y-2">
        {fields.map((f) => (
          <Field key={f.key} label={f.label} value={thresholds[f.key] as number} unit={f.unit} onChange={(v) => onChange(f.key, v)} />
        ))}
      </div>
    </div>
  )
}

function BonusRow({ label, thresholdKey, amountKey, thresholds, onChange, isMalus }: {
  label: string; thresholdKey: keyof QualityThresholdSettings; amountKey: keyof QualityThresholdSettings
  thresholds: QualityThresholdSettings; onChange: (key: keyof QualityThresholdSettings, value: number) => void; isMalus?: boolean
}) {
  return (
    <div className="flex items-center gap-4 p-3 bg-slate-50 rounded-lg">
      <span className="text-sm font-medium text-slate-700 w-24">{label}</span>
      <div className="flex items-center gap-2 flex-1">
        <span className="text-xs text-slate-500">Survie {isMalus ? "<" : ">"}</span>
        <input
          type="number"
          value={thresholds[thresholdKey]}
          onChange={(e) => onChange(thresholdKey, Number(e.target.value))}
          className="w-16 border border-slate-300 rounded px-2 py-1 text-sm text-center"
        />
        <span className="text-xs text-slate-400">%</span>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-xs text-slate-500">{isMalus ? "−" : "+"}</span>
        <input
          type="number"
          value={thresholds[amountKey]}
          onChange={(e) => onChange(amountKey, Number(e.target.value))}
          className="w-16 border border-slate-300 rounded px-2 py-1 text-sm text-center"
        />
        <span className="text-xs text-slate-400">€</span>
      </div>
    </div>
  )
}

"use client"

import { useState } from "react"

/**
 * Configuration des seuils qualité — ADMIN
 * 
 * Permet de modifier les seuils de certification, bonus/malus, et alertes
 * sans toucher au code.
 */
export default function QualityThresholdsPage() {
  const [thresholds, setThresholds] = useState({
    // Certification
    bronze_m3: 70,
    bronze_audit: 60,
    bronze_compliance: 80,
    silver_m3: 78,
    silver_m6: 65,
    silver_audit: 70,
    gold_m6: 75,
    gold_m12: 60,
    gold_audit: 80,
    platinum_m12: 70,
    platinum_audit: 90,
    platinum_months: 12,

    // Bonus
    bonus_m3_threshold: 80,
    bonus_m3_amount: 10,
    bonus_m6_threshold: 70,
    bonus_m6_amount: 15,
    bonus_m12_threshold: 60,
    bonus_m12_amount: 20,

    // Malus
    malus_m1_threshold: 85,
    malus_m1_amount: 20,
    malus_m3_threshold: 65,
    malus_m3_amount: 30,
    malus_m6_threshold: 55,
    malus_m6_amount: 50,

    // EWS
    ews_volume_decline: 25,
    ews_reject_spike: 10,
    ews_survival_m1_min: 80,
    ews_late_entry_max: 20,

    // Attribution
    max_volume_share: 40,
    min_cert_for_premium: "GOLD",
  })

  const [saved, setSaved] = useState(false)

  function updateField(key: string, value: number | string) {
    setThresholds((prev) => ({ ...prev, [key]: value }))
  }

  async function handleSave() {
    // TODO: sauvegarder via API /api/settings/quality
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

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
        <p className="text-xs text-slate-400 mt-2">Les malus ne sont pas cumulables — seul le plus sévère s'applique.</p>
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
  title: string; fields: { label: string; key: string; unit: string }[]
  thresholds: any; onChange: (key: string, value: number) => void
}) {
  return (
    <div className="p-3 bg-slate-50 rounded-lg">
      <p className="text-xs text-slate-500 font-medium mb-2">{title}</p>
      <div className="space-y-2">
        {fields.map((f) => (
          <Field key={f.key} label={f.label} value={thresholds[f.key]} unit={f.unit} onChange={(v) => onChange(f.key, v)} />
        ))}
      </div>
    </div>
  )
}

function BonusRow({ label, thresholdKey, amountKey, thresholds, onChange, isMalus }: {
  label: string; thresholdKey: string; amountKey: string
  thresholds: any; onChange: (key: string, value: number) => void; isMalus?: boolean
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

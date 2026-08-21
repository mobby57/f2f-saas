"use client"

import { useState } from "react"

/**
 * Configuration des objectifs — MANAGER
 * Définir les objectifs terrain par collecteur / par jour / par semaine
 */
export default function ObjectivesSettingsPage() {
  const [objectives, setObjectives] = useState({
    dailyTarget: 4,
    weeklyTarget: 18,
    monthlyTarget: 70,
    minQualityScore: 70,
    maxRejectRate: 15,
    minHoursPerDay: 6,
    alertIfBelow: 50, // % de l'objectif
  })

  const [saved, setSaved] = useState(false)

  function update(key: string, value: number) {
    setObjectives((prev) => ({ ...prev, [key]: value }))
  }

  return (
    <div className="max-w-2xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Objectifs terrain</h1>
        <p className="text-slate-500 text-sm mt-1">
          Définissez les objectifs de votre équipe. Les collecteurs verront ces objectifs
          dans leur interface "Ma journée".
        </p>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-6">
        <h2 className="font-semibold text-slate-800">Objectifs d'adhésions</h2>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-xs text-slate-600 mb-1">Par jour</label>
            <input type="number" value={objectives.dailyTarget} onChange={(e) => update("dailyTarget", +e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
            <p className="text-xs text-slate-400 mt-1">adhésions/collecteur/jour</p>
          </div>
          <div>
            <label className="block text-xs text-slate-600 mb-1">Par semaine</label>
            <input type="number" value={objectives.weeklyTarget} onChange={(e) => update("weeklyTarget", +e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs text-slate-600 mb-1">Par mois</label>
            <input type="number" value={objectives.monthlyTarget} onChange={(e) => update("monthlyTarget", +e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-6">
        <h2 className="font-semibold text-slate-800">Seuils de qualité</h2>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-slate-600 mb-1">Score qualité minimum</label>
            <div className="flex items-center gap-2">
              <input type="number" value={objectives.minQualityScore} onChange={(e) => update("minQualityScore", +e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
              <span className="text-xs text-slate-400">/100</span>
            </div>
          </div>
          <div>
            <label className="block text-xs text-slate-600 mb-1">Taux de rejet maximum</label>
            <div className="flex items-center gap-2">
              <input type="number" value={objectives.maxRejectRate} onChange={(e) => update("maxRejectRate", +e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
              <span className="text-xs text-slate-400">%</span>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-6">
        <h2 className="font-semibold text-slate-800">Alertes</h2>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-slate-600 mb-1">Heures terrain minimum/jour</label>
            <div className="flex items-center gap-2">
              <input type="number" value={objectives.minHoursPerDay} onChange={(e) => update("minHoursPerDay", +e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
              <span className="text-xs text-slate-400">h</span>
            </div>
          </div>
          <div>
            <label className="block text-xs text-slate-600 mb-1">Alerte si objectif atteint à moins de</label>
            <div className="flex items-center gap-2">
              <input type="number" value={objectives.alertIfBelow} onChange={(e) => update("alertIfBelow", +e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
              <span className="text-xs text-slate-400">%</span>
            </div>
            <p className="text-xs text-slate-400 mt-1">Vous serez alerté si un collecteur est sous ce seuil à mi-journée</p>
          </div>
        </div>
      </div>

      <button
        onClick={() => { setSaved(true); setTimeout(() => setSaved(false), 3000) }}
        className="px-6 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition"
      >
        Enregistrer
      </button>
      {saved && <span className="text-sm text-green-600 font-medium ml-3">✓ Sauvegardé</span>}
    </div>
  )
}

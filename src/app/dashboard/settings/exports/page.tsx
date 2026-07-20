"use client"

import { useEffect, useState } from "react"
import type { ExportSettings } from "@/lib/settings.service"

export default function ExportsSettingsPage() {
  const [settings, setSettings] = useState<ExportSettings | null>(null)
  const [saved, setSaved] = useState(false)
  const [testResult, setTestResult] = useState("")

  useEffect(() => {
    fetch("/api/settings/exports").then((r) => r.json()).then(setSettings)
  }, [])

  async function handleSave() {
    if (!settings) return
    const res = await fetch("/api/settings/exports", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    })
    if (res.ok) {
      setSettings(await res.json())
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    }
  }

  async function testWebhook() {
    if (!settings?.webhookUrl) {
      setTestResult("URL webhook requise")
      return
    }
    setTestResult("Test en cours…")
    try {
      const res = await fetch(settings.webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "export.test",
          timestamp: new Date().toISOString(),
          message: "Test de connexion F2F Manager",
        }),
      })
      setTestResult(res.ok ? `✓ Connexion OK (${res.status})` : `✗ Erreur ${res.status}`)
    } catch {
      setTestResult("✗ Impossible de joindre l'URL")
    }
  }

  if (!settings) return <p className="text-slate-500 text-sm">Chargement…</p>

  return (
    <div className="max-w-2xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Exports automatiques</h1>
        <p className="text-slate-500 text-sm mt-1">
          Configurez les exports périodiques vers votre CRM ou système interne.
        </p>
      </div>

      <section className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-slate-600 mb-1">Format</label>
            <select value={settings.format} onChange={(e) => setSettings({ ...settings, format: e.target.value as ExportSettings["format"] })}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm">
              <option value="CSV">CSV</option>
              <option value="JSON">JSON</option>
              <option value="IRAISER">iRaiser</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-slate-600 mb-1">Fréquence</label>
            <select value={settings.frequency} onChange={(e) => setSettings({ ...settings, frequency: e.target.value as ExportSettings["frequency"] })}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm">
              <option value="DAILY">Quotidien</option>
              <option value="WEEKLY">Hebdomadaire</option>
              <option value="MONTHLY">Mensuel</option>
            </select>
          </div>
        </div>

        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input type="checkbox" checked={settings.includeCustomFields}
            onChange={(e) => setSettings({ ...settings, includeCustomFields: e.target.checked })} />
          Inclure les champs personnalisés
        </label>
      </section>

      <section className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
        <h2 className="font-semibold text-slate-800">Webhook CRM</h2>
        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input type="checkbox" checked={settings.webhookEnabled}
            onChange={(e) => setSettings({ ...settings, webhookEnabled: e.target.checked })} />
          Activer le push webhook
        </label>
        <div>
          <label className="block text-xs text-slate-600 mb-1">URL webhook</label>
          <input type="url" value={settings.webhookUrl} placeholder="https://crm.example.com/webhook/f2f"
            onChange={(e) => setSettings({ ...settings, webhookUrl: e.target.value })}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
        </div>
        <button type="button" onClick={testWebhook}
          className="px-4 py-2 border border-slate-300 rounded-lg text-sm hover:bg-slate-50">
          Tester la connexion
        </button>
        {testResult && <p className="text-sm text-slate-600">{testResult}</p>}
      </section>

      <div className="flex items-center gap-3">
        <button onClick={handleSave} className="px-6 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition">
          Enregistrer
        </button>
        {saved && <span className="text-sm text-green-600 font-medium">✓ Sauvegardé</span>}
      </div>
    </div>
  )
}

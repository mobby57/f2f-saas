"use client"

import { useEffect, useState } from "react"
import type { NotificationSettings, NotificationChannelSettings } from "@/lib/settings.service"

const NOTIF_TYPES: { key: keyof Pick<NotificationSettings, "qualityAlerts" | "missionReminders" | "invoiceIssued" | "certificationChanges" | "ewsAlerts">; label: string }[] = [
  { key: "qualityAlerts", label: "Alertes qualité" },
  { key: "missionReminders", label: "Rappels missions" },
  { key: "invoiceIssued", label: "Factures émises" },
  { key: "certificationChanges", label: "Changements certification" },
  { key: "ewsAlerts", label: "Early Warning System" },
]

export default function NotificationsSettingsPage() {
  const [settings, setSettings] = useState<NotificationSettings | null>(null)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    fetch("/api/settings/notifications").then((r) => r.json()).then(setSettings)
  }, [])

  function updateChannel(
    type: typeof NOTIF_TYPES[number]["key"],
    channel: keyof NotificationChannelSettings,
    value: boolean
  ) {
    if (!settings) return
    setSettings({
      ...settings,
      [type]: { ...settings[type], [channel]: value },
    })
  }

  async function handleSave() {
    if (!settings) return
    const res = await fetch("/api/settings/notifications", {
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

  if (!settings) return <p className="text-slate-500 text-sm">Chargement…</p>

  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Notifications</h1>
        <p className="text-slate-500 text-sm mt-1">
          Choisissez quelles alertes recevoir et par quel canal.
        </p>
      </div>

      <section className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
        <h2 className="font-semibold text-slate-800">Canaux par type d&apos;alerte</h2>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b text-slate-500">
              <th className="text-left py-2">Type</th>
              <th className="text-center py-2">Email</th>
              <th className="text-center py-2">SMS</th>
              <th className="text-center py-2">In-app</th>
            </tr>
          </thead>
          <tbody>
            {NOTIF_TYPES.map(({ key, label }) => (
              <tr key={key} className="border-b border-slate-100">
                <td className="py-3 text-slate-700">{label}</td>
                {(["email", "sms", "inApp"] as const).map((ch) => (
                  <td key={ch} className="text-center py-3">
                    <input type="checkbox" checked={settings[key][ch]}
                      onChange={(e) => updateChannel(key, ch, e.target.checked)} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
        <h2 className="font-semibold text-slate-800">Seuils d&apos;alerte personnalisés</h2>
        <div className="grid grid-cols-3 gap-4">
          <NumField label="Survie M1 minimum" value={settings.qualityM1Min} unit="%"
            onChange={(v) => setSettings({ ...settings, qualityM1Min: v })} />
          <NumField label="Survie M3 minimum" value={settings.qualityM3Min} unit="%"
            onChange={(v) => setSettings({ ...settings, qualityM3Min: v })} />
          <NumField label="Taux rejet max" value={settings.rejectRateMax} unit="%"
            onChange={(v) => setSettings({ ...settings, rejectRateMax: v })} />
        </div>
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

function NumField({ label, value, unit, onChange }: { label: string; value: number; unit: string; onChange: (v: number) => void }) {
  return (
    <div>
      <label className="block text-xs text-slate-600 mb-1">{label}</label>
      <div className="flex items-center gap-2">
        <input type="number" value={value} onChange={(e) => onChange(Number(e.target.value))}
          className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
        <span className="text-xs text-slate-400">{unit}</span>
      </div>
    </div>
  )
}

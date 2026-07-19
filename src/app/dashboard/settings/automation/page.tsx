"use client"

import { useEffect, useState } from "react"
import type { CronJobSettings } from "@/lib/settings.service"

interface CronRunResult {
  cronId: string
  ok: boolean
  status: number
  executedAt: string
  result?: unknown
}

export default function AutomationSettingsPage() {
  const [jobs, setJobs] = useState<CronJobSettings[]>([])
  const [running, setRunning] = useState<string | null>(null)
  const [lastRun, setLastRun] = useState<Record<string, CronRunResult>>({})
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    fetch("/api/settings/crons").then((r) => r.json()).then((d) => setJobs(d.jobs || []))
  }, [])

  function toggleJob(id: string) {
    setJobs((prev) => prev.map((j) => (j.id === id ? { ...j, enabled: !j.enabled } : j)))
  }

  async function saveJobs() {
    const res = await fetch("/api/settings/crons", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jobs: jobs.map((j) => ({ id: j.id, enabled: j.enabled })) }),
    })
    if (res.ok) {
      const data = await res.json()
      setJobs(data.jobs)
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    }
  }

  async function runNow(id: string) {
    setRunning(id)
    const res = await fetch("/api/settings/crons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cronId: id }),
    })
    const data = await res.json()
    setLastRun((prev) => ({ ...prev, [id]: data }))
    setRunning(null)
  }

  return (
    <div className="max-w-4xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Automation & crons</h1>
        <p className="text-slate-500 text-sm mt-1">
          Activez ou désactivez les tâches planifiées et déclenchez-les manuellement.
        </p>
      </div>

      <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-slate-600">Tâche</th>
              <th className="text-left px-4 py-3 font-medium text-slate-600">Fréquence</th>
              <th className="text-center px-4 py-3 font-medium text-slate-600">Actif</th>
              <th className="text-center px-4 py-3 font-medium text-slate-600">Action</th>
              <th className="text-left px-4 py-3 font-medium text-slate-600">Dernier run</th>
            </tr>
          </thead>
          <tbody>
            {jobs.map((job) => {
              const run = lastRun[job.id]
              return (
                <tr key={job.id} className="border-b border-slate-100">
                  <td className="px-4 py-3 text-slate-800">{job.label}</td>
                  <td className="px-4 py-3 text-slate-500">{job.frequency}</td>
                  <td className="px-4 py-3 text-center">
                    <input type="checkbox" checked={job.enabled} onChange={() => toggleJob(job.id)} />
                  </td>
                  <td className="px-4 py-3 text-center">
                    <button type="button" disabled={!job.enabled || running === job.id}
                      onClick={() => runNow(job.id)}
                      className="text-xs px-3 py-1.5 bg-slate-100 rounded hover:bg-slate-200 disabled:opacity-50">
                      {running === job.id ? "…" : "Exécuter"}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-500">
                    {run ? (
                      <span className={run.ok ? "text-green-600" : "text-red-600"}>
                        {run.ok ? "OK" : `Erreur ${run.status}`} — {new Date(run.executedAt).toLocaleTimeString("fr-FR")}
                      </span>
                    ) : "—"}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </section>

      <div className="flex items-center gap-3">
        <button onClick={saveJobs} className="px-6 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition">
          Enregistrer la configuration
        </button>
        {saved && <span className="text-sm text-green-600 font-medium">✓ Sauvegardé</span>}
      </div>
    </div>
  )
}

"use client"

import { useState } from "react"

export function ContestButton({ adjustmentId }: { adjustmentId: string }) {
  const [open, setOpen] = useState(false)
  const [reason, setReason] = useState("")
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)
  const [error, setError] = useState("")

  async function submit() {
    setLoading(true)
    setError("")
    const res = await fetch(`/api/quality-adjustments/${adjustmentId}/contest`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reason }),
    })
    setLoading(false)
    if (!res.ok) {
      const data = await res.json()
      setError(data.error || "Erreur")
      return
    }
    setDone(true)
    setOpen(false)
  }

  if (done) {
    return <span className="text-xs text-red-600 font-medium">Contesté</span>
  }

  return (
    <>
      <button type="button" onClick={() => setOpen(true)}
        className="text-xs px-2 py-1 border border-amber-300 text-amber-700 rounded hover:bg-amber-50">
        Contester
      </button>
      {open && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 max-w-md w-full space-y-4 shadow-xl">
            <h3 className="font-semibold text-slate-800">Contester cet ajustement</h3>
            <p className="text-sm text-slate-500">Vous disposez de 15 jours pour contester. L&apos;admin sera notifié.</p>
            <textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={3}
              placeholder="Motif de contestation (optionnel)"
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm" />
            {error && <p className="text-sm text-red-600">{error}</p>}
            <div className="flex gap-2 justify-end">
              <button type="button" onClick={() => setOpen(false)} className="px-4 py-2 text-sm text-slate-600">Annuler</button>
              <button type="button" onClick={submit} disabled={loading}
                className="px-4 py-2 text-sm bg-amber-600 text-white rounded-lg hover:bg-amber-700 disabled:opacity-50">
                {loading ? "Envoi…" : "Envoyer"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

interface Props {
  contractId: string
  volumeNeeded: number
  candidateCount: number
}

export function AutoAssignButton({ contractId, volumeNeeded, candidateCount }: Props) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<{
    success: boolean
    message: string
    assignments?: { organizationName: string; volumeAssigned: number }[]
  } | null>(null)

  async function handleAutoAssign() {
    if (!confirm(`Attribuer automatiquement ${volumeNeeded} adhésions à ${candidateCount} partenaires éligibles ?`)) {
      return
    }

    setLoading(true)
    setResult(null)

    try {
      const res = await fetch(`/api/contracts/${contractId}/auto-assign`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'auto' }),
      })

      const data = await res.json()

      if (!res.ok) {
        setResult({ success: false, message: data.error || 'Erreur lors de l\'attribution' })
        return
      }

      setResult({
        success: true,
        message: `Attribution réussie — ${data.assignments?.length || 0} partenaires affectés`,
        assignments: data.assignments,
      })

      // Refresh après 2s
      setTimeout(() => {
        router.refresh()
      }, 2000)
    } catch {
      setResult({ success: false, message: 'Erreur réseau' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-3">
      <button
        onClick={handleAutoAssign}
        disabled={loading || candidateCount === 0}
        className="px-5 py-2.5 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
      >
        {loading ? '⏳ Attribution en cours...' : `⚡ Auto-attribuer (${volumeNeeded} PA → ${candidateCount} partenaires)`}
      </button>

      {result && (
        <div className={`p-3 rounded-lg text-sm ${
          result.success
            ? 'bg-green-50 border border-green-200 text-green-800'
            : 'bg-red-50 border border-red-200 text-red-800'
        }`}>
          <p className="font-medium">{result.message}</p>
          {result.success && result.assignments && (
            <ul className="mt-2 space-y-1">
              {result.assignments.map((a, i) => (
                <li key={i} className="text-xs">
                  ✓ {a.organizationName} → {a.volumeAssigned} adhésions
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}

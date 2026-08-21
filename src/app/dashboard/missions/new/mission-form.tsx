'use client'

import { useState, useTransition } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'

interface Team {
  id: string
  name: string
}

interface Campaign {
  id: string
  name: string
  client: string
}

interface Props {
  teams: Team[]
  campaigns: Campaign[]
}

export function MissionForm({ teams, campaigns }: Props) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const [date, setDate] = useState('')

  // Generate next 7 days for quick date selection
  const nextDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() + i)
    return d
  })

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)

    const formData = new FormData(e.currentTarget)
    const payload = {
      date: formData.get('date') as string,
      location: formData.get('location') as string,
      teamId: formData.get('teamId') as string,
      campaignId: formData.get('campaignId') as string,
      capacity: parseInt(formData.get('capacity') as string, 10),
    }

    if (!payload.date || !payload.location || !payload.teamId || !payload.campaignId) {
      setError('Tous les champs obligatoires doivent être remplis.')
      return
    }

    if (!Number.isInteger(payload.capacity) || payload.capacity <= 0) {
      setError('La capacité doit être un nombre entier positif.')
      return
    }

    startTransition(async () => {
      try {
        const res = await fetch('/api/missions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })

        if (!res.ok) {
          const data = await res.json().catch(() => ({}))
          setError(data.error || `Erreur serveur (${res.status})`)
          return
        }

        router.push('/dashboard/missions')
        router.refresh()
      } catch {
        setError('Erreur réseau. Vérifiez votre connexion et réessayez.')
      }
    })
  }

  function selectDate(d: Date) {
    const formatted = d.toISOString().split('T')[0]
    setDate(formatted)
  }

  return (
    <>
      {error && (
        <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm" role="alert">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Date & Location */}
        <div className="space-y-4 p-6 rounded-xl border border-slate-200 bg-white">
          <h2 className="text-sm font-medium text-slate-600">Quand & Où</h2>

          <div>
            <Input
              label="Date"
              name="date"
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
            {/* Quick date chips */}
            <div className="flex flex-wrap gap-2 mt-2">
              {nextDays.map((d) => {
                const formatted = d.toISOString().split('T')[0]
                const isSelected = date === formatted
                return (
                  <button
                    key={formatted}
                    type="button"
                    className={`px-2 py-1 text-xs rounded-md border transition-colors ${
                      isSelected
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-slate-50 border-slate-200 text-slate-500 hover:text-slate-900 hover:border-blue-400'
                    }`}
                    onClick={() => selectDate(d)}
                  >
                    {d.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric' })}
                  </button>
                )
              })}
            </div>
          </div>

          <Input
            label="Lieu"
            name="location"
            type="text"
            required
            placeholder="ex: Centre commercial Les Halles, Paris"
          />
        </div>

        {/* Team & Campaign */}
        <div className="space-y-4 p-6 rounded-xl border border-slate-200 bg-white">
          <h2 className="text-sm font-medium text-slate-600">Affectation</h2>

          <Select label="Équipe" name="teamId" required>
            <option value="">Sélectionner une équipe...</option>
            {teams.map((team) => (
              <option key={team.id} value={team.id}>{team.name}</option>
            ))}
          </Select>

          <Select label="Campagne" name="campaignId" required>
            <option value="">Sélectionner une campagne...</option>
            {campaigns.map((c) => (
              <option key={c.id} value={c.id}>{c.name} ({c.client})</option>
            ))}
          </Select>

          <Input
            label="Capacité (nombre max de collecteurs)"
            name="capacity"
            type="number"
            required
            min={1}
            step={1}
            defaultValue={8}
            placeholder="ex: 8"
          />
        </div>

        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={isPending}
            className="px-5 py-2.5 rounded-lg bg-blue-600 text-sm font-medium text-white hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isPending ? 'Création en cours...' : 'Planifier la mission'}
          </button>
          <Link
            href="/dashboard/missions"
            className="px-5 py-2.5 rounded-lg border border-slate-200 text-sm text-slate-600 hover:bg-slate-50 transition-colors"
          >
            Annuler
          </Link>
        </div>
      </form>
    </>
  )
}

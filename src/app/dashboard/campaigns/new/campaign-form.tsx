'use client'

import { useState, useTransition } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Input } from '@/components/ui/Input'

export function CampaignForm() {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)

    const formData = new FormData(e.currentTarget)
    const payload = {
      name: (formData.get('name') as string).trim(),
      client: (formData.get('client') as string).trim(),
      budget: parseFloat(formData.get('budget') as string),
      startDate: formData.get('startDate') as string,
      endDate: (formData.get('endDate') as string) || null,
    }

    if (!payload.name || !payload.client || !payload.startDate) {
      setError('Tous les champs obligatoires doivent être remplis.')
      return
    }

    if (isNaN(payload.budget) || payload.budget < 0) {
      setError('Le budget doit être un nombre positif.')
      return
    }

    startTransition(async () => {
      try {
        const res = await fetch('/api/campaigns', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })

        if (!res.ok) {
          const data = await res.json().catch(() => ({}))
          setError(data.error || `Erreur serveur (${res.status})`)
          return
        }

        const data = await res.json()
        router.push(`/dashboard/campaigns/${data.id}`)
        router.refresh()
      } catch {
        setError('Erreur réseau. Vérifiez votre connexion et réessayez.')
      }
    })
  }

  return (
    <>
      {error && (
        <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm" role="alert">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-4 p-6 rounded-xl border border-slate-200 bg-white">
          <h2 className="text-sm font-medium text-slate-600">Informations générales</h2>

          <Input
            label="Nom de la campagne"
            name="name"
            type="text"
            required
            placeholder="ex: Greenpeace France Q1 2027"
          />

          <Input
            label="Client (ONG)"
            name="client"
            type="text"
            required
            placeholder="ex: Greenpeace France"
          />

          <Input
            label="Budget (€)"
            name="budget"
            type="number"
            required
            min={0}
            step={100}
            placeholder="500000"
          />
        </div>

        <div className="space-y-4 p-6 rounded-xl border border-slate-200 bg-white">
          <h2 className="text-sm font-medium text-slate-600">Dates</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Date de début"
              name="startDate"
              type="date"
              required
            />
            <Input
              label="Date de fin (optionnel)"
              name="endDate"
              type="date"
            />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={isPending}
            className="px-5 py-2.5 rounded-lg bg-blue-600 text-sm font-medium text-white hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isPending ? 'Création en cours...' : 'Créer la campagne'}
          </button>
          <Link
            href="/dashboard/campaigns"
            className="px-5 py-2.5 rounded-lg border border-slate-200 text-sm text-slate-600 hover:bg-slate-50 transition-colors"
          >
            Annuler
          </Link>
        </div>
      </form>
    </>
  )
}

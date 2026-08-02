'use client'

import { useState, useTransition } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'

interface User {
  id: string
  name: string
  email: string
}

interface Organization {
  id: string
  name: string
}

interface Props {
  availableUsers: User[]
  organizations: Organization[]
}

export function TeamForm({ availableUsers, organizations }: Props) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const [selectedMembers, setSelectedMembers] = useState<Set<string>>(new Set())
  const [capacity, setCapacity] = useState(10)

  function toggleMember(userId: string) {
    setSelectedMembers((prev) => {
      const next = new Set(prev)
      if (next.has(userId)) {
        next.delete(userId)
      } else {
        next.add(userId)
      }
      return next
    })
  }

  const membersOverCapacity = selectedMembers.size > capacity

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)

    const formData = new FormData(e.currentTarget)
    const name = (formData.get('name') as string).trim()
    const organizationId = formData.get('organizationId') as string

    if (!name || !organizationId) {
      setError('Le nom et l\'organisation sont obligatoires.')
      return
    }

    if (!Number.isInteger(capacity) || capacity <= 0) {
      setError('La capacité doit être un nombre entier positif.')
      return
    }

    if (selectedMembers.size > capacity) {
      setError(`Nombre de membres (${selectedMembers.size}) dépasse la capacité (${capacity}).`)
      return
    }

    const payload = {
      name,
      organizationId,
      capacity,
      memberIds: Array.from(selectedMembers),
    }

    startTransition(async () => {
      try {
        const res = await fetch('/api/teams', {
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
        router.push(`/dashboard/teams/${data.id}`)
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
          <h2 className="text-sm font-medium text-slate-600">Informations</h2>

          <Input
            label="Nom de l'équipe"
            name="name"
            type="text"
            required
            placeholder="ex: Équipe Paris Nord"
          />

          <Select label="Organisation" name="organizationId" required>
            <option value="">Sélectionner...</option>
            {organizations.map((org) => (
              <option key={org.id} value={org.id}>
                {org.name}
              </option>
            ))}
          </Select>

          <Input
            label="Capacité (nombre max de membres)"
            name="capacity"
            type="number"
            required
            min={1}
            step={1}
            value={capacity}
            onChange={(e) => setCapacity(parseInt(e.target.value, 10) || 1)}
            placeholder="ex: 10"
          />
        </div>

        {/* Members selection */}
        <div className="space-y-4 p-6 rounded-xl border border-slate-200 bg-white">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-medium text-slate-600">
              Membres ({availableUsers.length} collecteurs disponibles)
            </h2>
            <span className={`text-xs font-medium px-2 py-1 rounded-full ${
              membersOverCapacity
                ? 'bg-red-50 text-red-700'
                : selectedMembers.size > 0
                  ? 'bg-blue-50 text-blue-700'
                  : 'bg-slate-100 text-slate-500'
            }`}>
              {selectedMembers.size} / {capacity} sélectionnés
            </span>
          </div>

          {availableUsers.length === 0 ? (
            <p className="text-sm text-slate-400">
              Aucun collecteur disponible. Créez d&apos;abord des utilisateurs avec le rôle FIELD.
            </p>
          ) : (
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {availableUsers.map((user) => (
                <label
                  key={user.id}
                  className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-slate-50 cursor-pointer transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={selectedMembers.has(user.id)}
                    onChange={() => toggleMember(user.id)}
                    className="rounded border-slate-300 bg-slate-50 text-blue-600 focus:ring-blue-500/50"
                  />
                  <div>
                    <p className="text-sm text-slate-800">{user.name}</p>
                    <p className="text-xs text-slate-400">{user.email}</p>
                  </div>
                </label>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={isPending || membersOverCapacity}
            className="px-5 py-2.5 rounded-lg bg-blue-600 text-sm font-medium text-white hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isPending ? 'Création en cours...' : 'Créer l\'équipe'}
          </button>
          <Link
            href="/dashboard/teams"
            className="px-5 py-2.5 rounded-lg border border-slate-200 text-sm text-slate-600 hover:bg-slate-50 transition-colors"
          >
            Annuler
          </Link>
        </div>
      </form>
    </>
  )
}

"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"

interface FieldMissionActionsProps {
  mission: {
    id: string
    location: string
    status: string
  }
  checkin: {
    checkInAt: Date
    checkOutAt: Date | null
  } | null
}

export function FieldMissionActions({ mission, checkin }: FieldMissionActionsProps) {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const isCheckedIn = Boolean(checkin && !checkin.checkOutAt)
  const isComplete = Boolean(checkin?.checkOutAt)

  async function updateAttendance(action: "checkin" | "checkout") {
    setIsSubmitting(true)
    setError(null)

    try {
      const response = await fetch(`/api/missions/${mission.id}/${action}`, {
        method: "POST",
      })
      const data = await response.json()

      if (!response.ok) {
        setError(data.error || "Impossible de mettre à jour votre présence.")
        return
      }

      router.refresh()
    } catch {
      setError("Connexion indisponible. Réessayez lorsque le réseau est rétabli.")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-slate-900">📍 {mission.location}</p>
          <p className="text-xs text-slate-500 mt-0.5">Mission du jour</p>
        </div>

        {!checkin && (
          <button
            type="button"
            onClick={() => updateAttendance("checkin")}
            disabled={isSubmitting}
            className="px-6 py-3 rounded-lg bg-green-600 text-white text-sm font-bold hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60 transition-colors shadow-sm"
          >
            {isSubmitting ? "Enregistrement..." : "▶ Check-in"}
          </button>
        )}

        {isCheckedIn && checkin && (
          <div className="flex items-center gap-3">
            <span className="text-xs text-green-700 font-medium bg-green-50 px-2 py-1 rounded-full">
              ✓ Arrivé {new Date(checkin.checkInAt).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
            </span>
            <button
              type="button"
              onClick={() => updateAttendance("checkout")}
              disabled={isSubmitting}
              className="px-5 py-2.5 rounded-lg bg-orange-600 text-white text-sm font-bold hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-60 transition-colors"
            >
              {isSubmitting ? "Enregistrement..." : "⏹ Check-out"}
            </button>
          </div>
        )}

        {isComplete && checkin && (
          <span className="text-xs text-slate-500 font-medium bg-slate-50 px-3 py-1.5 rounded-full border border-slate-200">
            ✓ {new Date(checkin.checkInAt).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })} → {new Date(checkin.checkOutAt!).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
          </span>
        )}
      </div>

      {error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-800" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

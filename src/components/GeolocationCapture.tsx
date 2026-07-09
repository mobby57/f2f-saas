"use client"

import { useState, useEffect, useCallback } from "react"

export interface GeoPosition {
  latitude: number
  longitude: number
  accuracy: number
  timestamp: number
  address?: string
}

interface GeolocationCaptureProps {
  onCapture: (position: GeoPosition) => void
  autoCapture?: boolean
  showDetails?: boolean
  label?: string
}

export function GeolocationCapture({
  onCapture,
  autoCapture = true,
  showDetails = true,
  label = "Localisation de la collecte",
}: GeolocationCaptureProps) {
  const [position, setPosition] = useState<GeoPosition | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const capture = useCallback(() => {
    if (!("geolocation" in navigator)) {
      setError("Géolocalisation non disponible sur cet appareil")
      return
    }

    setLoading(true)
    setError(null)

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const geoPos: GeoPosition = {
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
          timestamp: pos.timestamp,
        }
        setPosition(geoPos)
        onCapture(geoPos)
        setLoading(false)
      },
      (err) => {
        switch (err.code) {
          case err.PERMISSION_DENIED:
            setError("Accès à la localisation refusé. Activez la géolocalisation.")
            break
          case err.POSITION_UNAVAILABLE:
            setError("Position indisponible. Vérifiez votre connexion GPS.")
            break
          case err.TIMEOUT:
            setError("Délai dépassé. Réessayez.")
            break
          default:
            setError("Erreur de géolocalisation")
        }
        setLoading(false)
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000, // Cache 1 minute
      }
    )
  }, [onCapture])

  useEffect(() => {
    if (autoCapture) {
      capture()
    }
  }, [autoCapture, capture])

  return (
    <div className="space-y-2">
      {label && (
        <label className="block text-sm text-slate-500">{label}</label>
      )}

      <div className="p-3 rounded-lg bg-white/[0.04] border border-slate-200">
        {loading && (
          <div className="flex items-center gap-2 text-sm text-slate-400">
            <span className="animate-pulse">📍</span>
            Acquisition de la position...
          </div>
        )}

        {error && (
          <div className="flex items-center gap-2 text-sm text-red-400">
            <span>⚠️</span>
            {error}
            <button
              onClick={capture}
              type="button"
              className="ml-auto text-xs px-2 py-1 rounded bg-red-500/10 hover:bg-red-500/20 transition-colors"
            >
              Réessayer
            </button>
          </div>
        )}

        {position && (
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm text-green-400">
              <span>✓</span>
              Position capturée
              {position.accuracy <= 50 && (
                <span className="text-xs bg-green-500/10 px-1.5 py-0.5 rounded">
                  Précision : {Math.round(position.accuracy)}m
                </span>
              )}
              {position.accuracy > 50 && position.accuracy <= 200 && (
                <span className="text-xs bg-yellow-500/10 text-yellow-400 px-1.5 py-0.5 rounded">
                  Précision : ~{Math.round(position.accuracy)}m
                </span>
              )}
              {position.accuracy > 200 && (
                <span className="text-xs bg-red-500/10 text-red-400 px-1.5 py-0.5 rounded">
                  Imprécis : ~{Math.round(position.accuracy)}m
                </span>
              )}
            </div>

            {showDetails && (
              <div className="text-xs text-slate-400 mt-1 font-mono">
                {position.latitude.toFixed(6)}, {position.longitude.toFixed(6)}
              </div>
            )}
          </div>
        )}

        {!loading && !position && !error && (
          <button
            onClick={capture}
            type="button"
            className="flex items-center gap-2 text-sm text-blue-400 hover:text-blue-300 transition-colors"
          >
            <span>📍</span>
            Capturer la position
          </button>
        )}
      </div>
    </div>
  )
}

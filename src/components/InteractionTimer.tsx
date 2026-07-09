"use client"

import { useState, useEffect, useRef, useCallback } from "react"

interface InteractionTimerProps {
  onDurationChange: (seconds: number) => void
  autoStart?: boolean
  showTimer?: boolean
  label?: string
}

/**
 * Timer d'interaction — mesure la durée de l'échange avec le donateur.
 * Facteur important du scoring qualité :
 * - < 2 min → suspect (adhésion bâclée, risque attrition élevé)
 * - 3-8 min → optimal (échange qualitatif)
 * - > 15 min → suspect (pression excessive ?)
 */
export function InteractionTimer({
  onDurationChange,
  autoStart = true,
  showTimer = true,
  label = "Durée de l'échange",
}: InteractionTimerProps) {
  const [seconds, setSeconds] = useState(0)
  const [isRunning, setIsRunning] = useState(autoStart)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)
  const startTimeRef = useRef<number>(Date.now())

  useEffect(() => {
    if (isRunning) {
      startTimeRef.current = Date.now() - seconds * 1000
      intervalRef.current = setInterval(() => {
        const elapsed = Math.floor((Date.now() - startTimeRef.current) / 1000)
        setSeconds(elapsed)
        onDurationChange(elapsed)
      }, 1000)
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [isRunning]) // eslint-disable-line react-hooks/exhaustive-deps

  const toggle = useCallback(() => {
    setIsRunning((prev) => !prev)
  }, [])

  const reset = useCallback(() => {
    setSeconds(0)
    setIsRunning(false)
    startTimeRef.current = Date.now()
    onDurationChange(0)
  }, [onDurationChange])

  const formatTime = (s: number): string => {
    const min = Math.floor(s / 60)
    const sec = s % 60
    return `${min}:${sec.toString().padStart(2, "0")}`
  }

  const getQualityIndicator = (s: number) => {
    if (s < 120) return { color: "text-slate-400", label: "En cours...", bg: "bg-slate-500/10" }
    if (s < 180) return { color: "text-yellow-400", label: "Court", bg: "bg-yellow-500/10" }
    if (s <= 480) return { color: "text-green-400", label: "Optimal ✓", bg: "bg-green-500/10" }
    if (s <= 900) return { color: "text-blue-400", label: "Détaillé", bg: "bg-blue-500/10" }
    return { color: "text-orange-400", label: "Long", bg: "bg-orange-500/10" }
  }

  if (!showTimer) return null

  const quality = getQualityIndicator(seconds)

  return (
    <div className="space-y-1">
      {label && (
        <label className="block text-sm text-slate-500">{label}</label>
      )}

      <div className="flex items-center gap-3 p-2 rounded-lg bg-white/[0.04] border border-slate-200">
        {/* Timer display */}
        <div className="font-mono text-lg font-semibold tabular-nums min-w-[60px]">
          {formatTime(seconds)}
        </div>

        {/* Quality badge */}
        <span className={`text-xs px-2 py-0.5 rounded ${quality.bg} ${quality.color}`}>
          {quality.label}
        </span>

        {/* Controls */}
        <div className="ml-auto flex items-center gap-1">
          <button
            onClick={toggle}
            type="button"
            className="px-2 py-1 text-xs rounded bg-white/[0.06] hover:bg-white/[0.10] transition-colors"
            aria-label={isRunning ? "Pause" : "Reprendre"}
          >
            {isRunning ? "⏸" : "▶️"}
          </button>
          <button
            onClick={reset}
            type="button"
            className="px-2 py-1 text-xs rounded bg-white/[0.06] hover:bg-white/[0.10] transition-colors"
            aria-label="Réinitialiser"
          >
            ↺
          </button>
        </div>
      </div>
    </div>
  )
}

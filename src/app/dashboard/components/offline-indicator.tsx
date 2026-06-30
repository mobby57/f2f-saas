"use client"

import { useEffect } from "react"
import { usePendingSync } from "@/lib/offline"

/**
 * Composant qui enregistre le Service Worker et affiche le statut offline.
 * À placer dans le layout principal.
 */
export function OfflineIndicator() {
  const { isOnline, pendingCount } = usePendingSync()

  useEffect(() => {
    // Register service worker
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch((err) => {
        console.warn("[SW] Registration failed:", err)
      })
    }
  }, [])

  if (isOnline && pendingCount === 0) return null

  return (
    <div className="fixed top-0 left-0 right-0 z-50" role="status" aria-live="polite">
      {!isOnline && (
        <div className="bg-yellow-500/90 text-yellow-900 text-center py-1.5 text-xs font-medium">
          📡 Mode hors-ligne — les adhésions seront synchronisées au retour du réseau
        </div>
      )}
      {isOnline && pendingCount > 0 && (
        <div className="bg-blue-500/90 text-slate-800 text-center py-1.5 text-xs font-medium">
          🔄 Synchronisation en cours — {pendingCount} adhésion{pendingCount > 1 ? "s" : ""} en attente
        </div>
      )}
    </div>
  )
}

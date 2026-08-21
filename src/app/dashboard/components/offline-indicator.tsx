"use client"

import { useEffect, useState } from "react"
import { usePendingSync } from "@/lib/offline"

/**
 * Composant qui enregistre le Service Worker et affiche le statut offline.
 * À placer dans le layout principal.
 */
export function OfflineIndicator() {
  const { isOnline, pendingCount, refresh } = usePendingSync()
  const [syncing, setSyncing] = useState(false)

  useEffect(() => {
    // Register service worker
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch((err) => {
        console.warn("[SW] Registration failed:", err)
      })
    }
  }, [])

  async function handleManualSync() {
    if (syncing || !isOnline) return
    setSyncing(true)

    try {
      // Try Background Sync API first
      if ("serviceWorker" in navigator && "SyncManager" in window) {
        const reg = await navigator.serviceWorker.ready
        await (reg as unknown as { sync: { register: (tag: string) => Promise<void> } }).sync.register("sync-adhesions")
      } else {
        // Fallback: sync directly from the client
        const { syncPendingAdhesions } = await import("@/lib/offline")
        await syncPendingAdhesions()
      }
    } catch (err) {
      console.warn("[Sync] Manual sync failed:", err)
    } finally {
      // Refresh count after a short delay to allow SW to process
      setTimeout(() => {
        refresh()
        setSyncing(false)
      }, 2000)
    }
  }

  if (isOnline && pendingCount === 0) return null

  return (
    <div className="fixed top-0 left-0 right-0 z-50" role="status" aria-live="polite">
      {!isOnline && (
        <div className="bg-yellow-500/90 text-yellow-900 text-center py-1.5 text-xs font-medium">
          📡 Mode hors-ligne — les adhésions seront synchronisées au retour du réseau
          {pendingCount > 0 && (
            <span className="ml-2">({pendingCount} en attente)</span>
          )}
        </div>
      )}
      {isOnline && pendingCount > 0 && (
        <div className="bg-blue-500/90 text-white text-center py-1.5 text-xs font-medium flex items-center justify-center gap-3">
          <span>
            🔄 {pendingCount} adhésion{pendingCount > 1 ? "s" : ""} en attente de synchronisation
          </span>
          <button
            onClick={handleManualSync}
            disabled={syncing}
            className="px-3 py-0.5 rounded bg-white/20 hover:bg-white/30 disabled:opacity-50 transition-colors text-xs font-medium"
            aria-label="Synchroniser les adhésions en attente"
          >
            {syncing ? "Sync..." : "Synchroniser"}
          </button>
        </div>
      )}
    </div>
  )
}

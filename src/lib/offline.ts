"use client"

import { useEffect, useState, useCallback, useSyncExternalStore } from "react"

// ─── IDB FOR OFFLINE ADHESIONS ──────────────────────────────────────────────

const DB_NAME = "f2f-offline"
const STORE_NAME = "pending-adhesions"

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1)
    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "id" })
      }
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

export interface PendingAdhesion {
  id: string
  data: Record<string, unknown>
  createdAt: string
  synced: boolean
}

// ─── SAVE OFFLINE ───────────────────────────────────────────────────────────

export async function saveAdhesionOffline(data: Record<string, unknown>): Promise<string> {
  const id = `offline-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
  const entry: PendingAdhesion = {
    id,
    data,
    createdAt: new Date().toISOString(),
    synced: false,
  }

  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite")
    const store = tx.objectStore(STORE_NAME)
    const request = store.put(entry)
    request.onsuccess = () => {
      // Request background sync
      if ("serviceWorker" in navigator && "SyncManager" in window) {
        navigator.serviceWorker.ready.then((reg) => {
          (reg as unknown as { sync: { register: (tag: string) => Promise<void> } }).sync.register("sync-adhesions")
        })
      }
      resolve(id)
    }
    request.onerror = () => reject(request.error)
  })
}

// ─── GET PENDING COUNT ──────────────────────────────────────────────────────

export async function getPendingCount(): Promise<number> {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readonly")
    const store = tx.objectStore(STORE_NAME)
    const request = store.count()
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

// ─── HOOK: ONLINE STATUS ────────────────────────────────────────────────────

function subscribeOnline(callback: () => void) {
  window.addEventListener("online", callback)
  window.addEventListener("offline", callback)
  return () => {
    window.removeEventListener("online", callback)
    window.removeEventListener("offline", callback)
  }
}

function getOnlineSnapshot() {
  return navigator.onLine
}

function getServerSnapshot() {
  return true
}

export function useOnlineStatus() {
  return useSyncExternalStore(subscribeOnline, getOnlineSnapshot, getServerSnapshot)
}

// ─── HOOK: PENDING SYNC ────────────────────────────────────────────────────

// ─── MANUAL SYNC (fallback when Background Sync unavailable) ────────────────

export async function syncPendingAdhesions(): Promise<{ synced: number; failed: number }> {
  const db = await openDB()
  const entries: PendingAdhesion[] = await new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readonly")
    const store = tx.objectStore(STORE_NAME)
    const request = store.getAll()
    request.onsuccess = () => resolve(request.result.filter((e: PendingAdhesion) => !e.synced))
    request.onerror = () => reject(request.error)
  })

  let synced = 0
  let failed = 0

  for (const entry of entries) {
    try {
      const response = await fetch("/api/adhesions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(entry.data),
      })

      if (response.ok) {
        // Remove from IDB
        const delDb = await openDB()
        await new Promise<void>((resolve, reject) => {
          const tx = delDb.transaction(STORE_NAME, "readwrite")
          const store = tx.objectStore(STORE_NAME)
          const req = store.delete(entry.id)
          req.onsuccess = () => resolve()
          req.onerror = () => reject(req.error)
        })
        synced++
      } else {
        failed++
      }
    } catch {
      // Network error — stop
      break
    }
  }

  return { synced, failed }
}

// ─── HOOK: PENDING SYNC ────────────────────────────────────────────────────

export function usePendingSync() {
  const [pendingCount, setPendingCount] = useState(0)
  const isOnline = useOnlineStatus()

  const refresh = useCallback(async () => {
    try {
      const count = await getPendingCount()
      setPendingCount(count)
    } catch {
      // IDB not available
    }
  }, [])

  useEffect(() => {
    let mounted = true
    getPendingCount().then((count) => {
      if (mounted) setPendingCount(count)
    }).catch(() => { /* IDB not available */ })

    // Listen for sync success messages from SW
    if ("serviceWorker" in navigator) {
      const handler = (event: MessageEvent) => {
        if (event.data?.type === "SYNC_SUCCESS") {
          refresh()
        }
      }
      navigator.serviceWorker.addEventListener("message", handler)
      return () => {
        mounted = false
        navigator.serviceWorker.removeEventListener("message", handler)
      }
    }
    return () => { mounted = false }
  }, [refresh])

  // Auto-refresh when coming back online
  useEffect(() => {
    if (isOnline) {
      getPendingCount().then(setPendingCount).catch(() => {})
    }
  }, [isOnline])

  return { pendingCount, isOnline, refresh }
}

/// <reference lib="webworker" />

const CACHE_NAME = "f2f-os-v1"
const OFFLINE_URL = "/offline"

// Assets to pre-cache
const PRECACHE_ASSETS = [
  "/",
  "/offline",
  "/dashboard",
  "/dashboard/adhesions/new",
  "/dashboard/my-day",
]

declare const self: ServiceWorkerGlobalScope

// ─── INSTALL ────────────────────────────────────────────────────────────────

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(PRECACHE_ASSETS)
    })
  )
  self.skipWaiting()
})

// ─── ACTIVATE ───────────────────────────────────────────────────────────────

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    })
  )
  self.clients.claim()
})

// ─── FETCH ──────────────────────────────────────────────────────────────────

self.addEventListener("fetch", (event) => {
  const { request } = event
  const url = new URL(request.url)

  // Skip non-GET requests (POST adhesions handled by sync)
  if (request.method !== "GET") return

  // API calls: network first, no cache
  if (url.pathname.startsWith("/api/")) return

  // Page navigations: network first, fallback cache
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          // Cache successful navigations
          const clone = response.clone()
          caches.open(CACHE_NAME).then((cache) => cache.put(request, clone))
          return response
        })
        .catch(() => {
          return caches.match(request).then((cached) => {
            return cached || caches.match(OFFLINE_URL) || new Response("Offline", { status: 503 })
          })
        })
    )
    return
  }

  // Static assets: cache first
  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached
      return fetch(request).then((response) => {
        if (response.ok) {
          const clone = response.clone()
          caches.open(CACHE_NAME).then((cache) => cache.put(request, clone))
        }
        return response
      })
    })
  )
})

// ─── BACKGROUND SYNC ────────────────────────────────────────────────────────

self.addEventListener("sync", (event) => {
  if (event.tag === "sync-adhesions") {
    event.waitUntil(syncPendingAdhesions())
  }
})

async function syncPendingAdhesions() {
  // Read from IndexedDB and POST to server
  // This is triggered when connectivity returns
  const pending = await getPendingFromIDB()

  for (const adhesion of pending) {
    try {
      const response = await fetch("/api/adhesions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(adhesion.data),
      })

      if (response.ok) {
        await removePendingFromIDB(adhesion.id)
        // Notify the client
        const clients = await self.clients.matchAll()
        for (const client of clients) {
          client.postMessage({
            type: "SYNC_SUCCESS",
            adhesionId: adhesion.id,
          })
        }
      }
    } catch {
      // Will retry on next sync event
    }
  }
}

// ─── IDB HELPERS (minimal) ──────────────────────────────────────────────────

function openIDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("f2f-offline", 1)
    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains("pending-adhesions")) {
        db.createObjectStore("pending-adhesions", { keyPath: "id" })
      }
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

async function getPendingFromIDB(): Promise<{ id: string; data: unknown }[]> {
  const db = await openIDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction("pending-adhesions", "readonly")
    const store = tx.objectStore("pending-adhesions")
    const request = store.getAll()
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

async function removePendingFromIDB(id: string): Promise<void> {
  const db = await openIDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction("pending-adhesions", "readwrite")
    const store = tx.objectStore("pending-adhesions")
    const request = store.delete(id)
    request.onsuccess = () => resolve()
    request.onerror = () => reject(request.error)
  })
}

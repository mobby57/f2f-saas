const CACHE_NAME = "f2f-manager-v2"
const STATIC_ASSETS = ["/offline", "/manifest.json"]

// ─── INSTALL — cache shell ──────────────────────────────────────────────────

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS))
  )
  self.skipWaiting()
})

// ─── ACTIVATE — clean old caches ────────────────────────────────────────────

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      )
    )
  )
  self.clients.claim()
})

// ─── FETCH — network first, fallback to cache, then offline page ────────────

self.addEventListener("fetch", (event) => {
  const { request } = event

  // Skip non-GET and API requests
  if (request.method !== "GET") return
  if (request.url.includes("/api/")) return

  event.respondWith(
    fetch(request)
      .then((response) => {
        // Cache successful HTML responses
        if (response.ok && response.headers.get("content-type")?.includes("text/html")) {
          const clone = response.clone()
          caches.open(CACHE_NAME).then((cache) => cache.put(request, clone))
        }
        return response
      })
      .catch(() => {
        // Try cache first
        return caches.match(request).then((cached) => {
          if (cached) return cached
          // Fallback to offline page for navigation requests
          if (request.mode === "navigate") {
            return caches.match("/offline")
          }
          return new Response("Offline", { status: 503 })
        })
      })
  )
})

// ─── BACKGROUND SYNC — sync pending adhesions when back online ──────────────

const DB_NAME = "f2f-offline"
const STORE_NAME = "pending-adhesions"

function openDB() {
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

async function getAllPending() {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readonly")
    const store = tx.objectStore(STORE_NAME)
    const request = store.getAll()
    request.onsuccess = () => resolve(request.result.filter((item) => !item.synced))
    request.onerror = () => reject(request.error)
  })
}

async function markSynced(id) {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite")
    const store = tx.objectStore(STORE_NAME)
    const getReq = store.get(id)
    getReq.onsuccess = () => {
      const entry = getReq.result
      if (entry) {
        entry.synced = true
        const putReq = store.put(entry)
        putReq.onsuccess = () => resolve()
        putReq.onerror = () => reject(putReq.error)
      } else {
        resolve()
      }
    }
    getReq.onerror = () => reject(getReq.error)
  })
}

async function removeSynced(id) {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite")
    const store = tx.objectStore(STORE_NAME)
    const request = store.delete(id)
    request.onsuccess = () => resolve()
    request.onerror = () => reject(request.error)
  })
}

async function syncAdhesions() {
  const pending = await getAllPending()
  let synced = 0
  let failed = 0

  for (const entry of pending) {
    try {
      const response = await fetch("/api/adhesions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(entry.data),
      })

      if (response.ok) {
        await removeSynced(entry.id)
        synced++
      } else if (response.status >= 400 && response.status < 500) {
        // Client error — mark as synced to avoid infinite retry
        await markSynced(entry.id)
        failed++
      }
      // 5xx errors: leave as pending, will retry on next sync
    } catch {
      // Network still unreliable — stop trying
      break
    }
  }

  // Notify all clients of sync result
  const clients = await self.clients.matchAll({ type: "window" })
  for (const client of clients) {
    client.postMessage({
      type: "SYNC_SUCCESS",
      synced,
      failed,
      remaining: pending.length - synced - failed,
    })
  }

  // If some failed due to network, throw to retry later
  if (synced + failed < pending.length) {
    throw new Error("Sync incomplete — will retry")
  }
}

self.addEventListener("sync", (event) => {
  if (event.tag === "sync-adhesions") {
    event.waitUntil(syncAdhesions())
  }
})

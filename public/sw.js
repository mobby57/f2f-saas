const CACHE_NAME = "f2f-manager-v3"
const STATIC_ASSETS = ["/offline", "/manifest.json"]

// ─── INSTALL ────────────────────────────────────────────────────────────────

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS))
  )
  self.skipWaiting()
})

// ─── ACTIVATE ───────────────────────────────────────────────────────────────

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  )
  self.clients.claim()
})

// ─── FETCH — network first, cache fallback ──────────────────────────────────

self.addEventListener("fetch", (event) => {
  const { request } = event
  if (request.method !== "GET") return
  if (request.url.includes("/api/")) return

  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response.ok && response.headers.get("content-type")?.includes("text/html")) {
          caches.open(CACHE_NAME).then((cache) => cache.put(request, response.clone()))
        }
        return response
      })
      .catch(() =>
        caches.match(request).then((cached) => {
          if (cached) return cached
          if (request.mode === "navigate") return caches.match("/offline")
          return new Response("Offline", { status: 503 })
        })
      )
  )
})

// ─── INDEXEDDB HELPERS ──────────────────────────────────────────────────────

const DB_NAME = "f2f-offline"
const STORE_NAME = "pending-adhesions"

function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1)
    req.onupgradeneeded = () => {
      const db = req.result
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "id" })
      }
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

async function getAllPending() {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readonly")
    const req = tx.objectStore(STORE_NAME).getAll()
    req.onsuccess = () => resolve(req.result.filter((i) => !i.synced))
    req.onerror = () => reject(req.error)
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
      if (entry) { entry.synced = true; store.put(entry) }
      resolve()
    }
    getReq.onerror = () => reject(getReq.error)
  })
}

async function removeEntry(id) {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, "readwrite")
    const req = tx.objectStore(STORE_NAME).delete(id)
    req.onsuccess = () => resolve()
    req.onerror = () => reject(req.error)
  })
}

// ─── BACKGROUND SYNC ────────────────────────────────────────────────────────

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
        await removeEntry(entry.id)
        synced++
      } else if (response.status >= 400 && response.status < 500) {
        await markSynced(entry.id)
        failed++
      }
    } catch {
      break
    }
  }

  const clients = await self.clients.matchAll({ type: "window" })
  for (const client of clients) {
    client.postMessage({ type: "SYNC_SUCCESS", synced, failed, remaining: pending.length - synced - failed })
  }

  if (synced + failed < pending.length) throw new Error("Sync incomplete — will retry")
}

self.addEventListener("sync", (event) => {
  if (event.tag === "sync-adhesions") event.waitUntil(syncAdhesions())
})

// ─── WEB PUSH (VAPID) ───────────────────────────────────────────────────────

self.addEventListener("push", (event) => {
  if (!event.data) return

  let payload
  try { payload = event.data.json() } catch { payload = { title: "F2F Manager", body: event.data.text() } }

  const { title = "F2F Manager", body = "", icon = "/icon-192.svg", badge = "/icon-192.svg", url = "/dashboard", tag, data } = payload

  event.waitUntil(
    self.registration.showNotification(title, {
      body,
      icon,
      badge,
      tag: tag || "f2f-notification",
      data: { url, ...data },
      actions: [
        { action: "open", title: "Ouvrir" },
        { action: "dismiss", title: "Ignorer" },
      ],
    })
  )
})

self.addEventListener("notificationclick", (event) => {
  event.notification.close()
  if (event.action === "dismiss") return

  const url = event.notification.data?.url || "/dashboard"
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clients) => {
      const existing = clients.find((c) => c.url.includes(self.location.origin))
      if (existing) return existing.focus().then((c) => c.navigate(url))
      return self.clients.openWindow(url)
    })
  )
})

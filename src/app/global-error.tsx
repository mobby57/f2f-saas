"use client"

import * as Sentry from "@sentry/nextjs"
import { useEffect } from "react"

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    Sentry.captureException(error)
  }, [error])

  return (
    <html lang="fr">
      <body className="bg-slate-50 text-white flex items-center justify-center min-h-screen">
        <div className="p-8 rounded-xl border border-red-500/20 bg-red-500/5 max-w-md text-center">
          <h1 className="text-2xl font-bold text-red-400">Erreur critique</h1>
          <p className="text-sm text-slate-500 mt-2">
            {error.message || "L'application a rencontré un problème."}
          </p>
          <button
            onClick={reset}
            className="mt-4 px-4 py-2 rounded-lg bg-slate-100 hover:bg-white/20 text-sm transition"
          >
            Recharger
          </button>
        </div>
      </body>
    </html>
  )
}

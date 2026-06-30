"use client"

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4">
      <div className="p-6 rounded-xl border border-red-500/20 bg-red-500/5 max-w-md text-center">
        <h2 className="text-xl font-bold text-red-400">Une erreur est survenue</h2>
        <p className="text-sm text-slate-500 mt-2">
          {error.message || "Erreur inattendue. Veuillez réessayer."}
        </p>
        {error.digest && (
          <p className="text-xs text-slate-400 mt-2 font-mono">Ref: {error.digest}</p>
        )}
        <button
          onClick={reset}
          className="mt-4 px-4 py-2 rounded-lg bg-slate-100 hover:bg-white/20 text-sm transition"
        >
          Réessayer
        </button>
      </div>
    </div>
  )
}

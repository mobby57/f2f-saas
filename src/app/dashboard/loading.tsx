export default function DashboardLoading() {
  return (
    <div className="space-y-8 animate-pulse" role="status" aria-label="Chargement en cours">
      {/* Header skeleton */}
      <div>
        <div className="h-8 w-48 bg-white/10 rounded-lg" />
        <div className="h-4 w-72 bg-white/5 rounded-lg mt-2" />
      </div>

      {/* KPI cards skeleton */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="p-5 rounded-xl border border-white/10 bg-white/[0.03]">
            <div className="h-3 w-20 bg-white/10 rounded" />
            <div className="h-7 w-28 bg-white/10 rounded mt-3" />
          </div>
        ))}
      </div>

      {/* Table skeleton */}
      <div className="rounded-xl border border-white/10 overflow-hidden">
        <div className="bg-white/5 p-4">
          <div className="h-4 w-full bg-white/10 rounded" />
        </div>
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="p-4 border-t border-white/5">
            <div className="h-4 w-full bg-white/5 rounded" />
          </div>
        ))}
      </div>

      <span className="sr-only">Chargement des données...</span>
    </div>
  )
}

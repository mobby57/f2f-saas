import Link from "next/link"

export default function DashboardNotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4">
      <div className="p-6 rounded-xl border border-slate-200 bg-white/[0.02] max-w-md text-center">
        <h2 className="text-xl font-bold">Page introuvable</h2>
        <p className="text-sm text-slate-500 mt-2">
          Cette page n&apos;existe pas ou a été déplacée.
        </p>
        <Link
          href="/dashboard"
          className="inline-block mt-4 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-sm transition"
        >
          Retour au dashboard
        </Link>
      </div>
    </div>
  )
}

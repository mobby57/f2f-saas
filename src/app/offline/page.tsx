export default function OfflinePage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="text-center max-w-md">
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <div className="text-6xl mb-6">📡</div>
        <h1 className="text-2xl font-bold mb-3">Vous êtes hors-ligne</h1>
        <p className="text-slate-500 mb-6">
          Pas de connexion internet détectée. Certaines fonctionnalités restent disponibles :
        </p>
        <div className="text-left space-y-3 mb-8">
          <div className="flex items-center gap-3 p-3 rounded-lg bg-green-500/5 border border-green-500/20">
            <span className="text-green-400">✓</span>
            <span className="text-sm">Créer des adhésions (sync au retour)</span>
          </div>
          <div className="flex items-center gap-3 p-3 rounded-lg bg-green-500/5 border border-green-500/20">
            <span className="text-green-400">✓</span>
            <span className="text-sm">Voir les pages déjà visitées</span>
          </div>
          <div className="flex items-center gap-3 p-3 rounded-lg bg-red-500/5 border border-red-500/20">
            <span className="text-red-400">✗</span>
            <span className="text-sm">Dashboard temps réel</span>
          </div>
          <div className="flex items-center gap-3 p-3 rounded-lg bg-red-500/5 border border-red-500/20">
            <span className="text-red-400">✗</span>
            <span className="text-sm">Facturation et exports</span>
          </div>
        </div>
        <a
          href="/dashboard/adhesions/new"
          className="inline-block px-6 py-3 rounded-lg bg-blue-500 text-white font-medium text-sm hover:bg-blue-600 transition-colors"
        >
          Créer une adhésion →
        </a>
      </div>
    </div>
  )
}

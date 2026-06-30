import Link from "next/link"

export function HeroSection() {
  return (
    <section className="relative pt-32 pb-20 px-6">
      {/* Background effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
        <div className="absolute top-20 left-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl" />
        <div className="absolute top-40 right-1/4 w-80 h-80 bg-indigo-600/8 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-blue-500/20 to-transparent" />
      </div>

      <div className="relative max-w-7xl mx-auto">
        <div className="max-w-4xl">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-blue-500/20 bg-blue-500/5 text-blue-400 text-xs font-medium mb-8">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
            Plateforme #1 du Face-to-Face fundraising
          </div>

          {/* Headline */}
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold leading-[1.05] tracking-tight">
            Capturez. Validez.{" "}
            <span className="bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-400 bg-clip-text text-transparent">
              Fidélisez.
            </span>
          </h1>

          <p className="text-xl text-gray-400 mt-8 max-w-2xl leading-relaxed">
            La plateforme complète pour gérer vos équipes terrain, optimiser la qualité de vos adhésions et piloter votre rentabilité — en temps réel.
          </p>

          {/* CTA buttons */}
          <div className="flex flex-col sm:flex-row gap-4 mt-12">
            <Link
              href="/login"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 font-semibold text-lg transition-all shadow-xl shadow-blue-600/25 hover:shadow-blue-500/30 hover:-translate-y-0.5"
            >
              Démarrer gratuitement
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </Link>
            <a
              href="#product"
              className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl border border-white/10 hover:border-white/20 hover:bg-white/5 font-semibold text-lg transition-all"
            >
              Voir la démo
            </a>
          </div>

          {/* Trust indicators */}
          <div className="flex flex-wrap items-center gap-6 mt-12 text-sm text-gray-500">
            <span className="flex items-center gap-2">
              <svg className="w-4 h-4 text-green-400" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
              Sans carte bancaire
            </span>
            <span className="flex items-center gap-2">
              <svg className="w-4 h-4 text-green-400" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
              RGPD natif
            </span>
            <span className="flex items-center gap-2">
              <svg className="w-4 h-4 text-green-400" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
              Opérationnel en 48h
            </span>
          </div>
        </div>

        {/* Hero visual — Dashboard mockup */}
        <div className="mt-20 relative">
          <div className="absolute inset-0 bg-gradient-to-t from-[#0a0d14] via-transparent to-transparent z-10 pointer-events-none" />
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-1 shadow-2xl shadow-blue-900/10">
            <div className="rounded-xl bg-[#0f1219] p-6 min-h-[300px]">
              {/* Fake dashboard preview */}
              <div className="flex items-center gap-2 mb-6">
                <div className="w-3 h-3 rounded-full bg-red-400/60" />
                <div className="w-3 h-3 rounded-full bg-yellow-400/60" />
                <div className="w-3 h-3 rounded-full bg-green-400/60" />
                <span className="ml-4 text-xs text-gray-600">f2f-os.app/dashboard</span>
              </div>
              <div className="grid grid-cols-4 gap-4 mb-6">
                <DashPreviewCard label="CA Mensuel" value="127 400 €" color="text-green-400" />
                <DashPreviewCard label="Adhésions" value="490" color="text-blue-400" />
                <DashPreviewCard label="Rétention J+30" value="87%" color="text-indigo-400" />
                <DashPreviewCard label="Équipes actives" value="12" color="text-purple-400" />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="col-span-2 rounded-lg bg-white/[0.03] border border-white/5 p-4 h-32">
                  <p className="text-xs text-gray-500 mb-2">Performance hebdomadaire</p>
                  <div className="flex items-end gap-1 h-16">
                    {[40, 55, 45, 70, 65, 80, 75].map((h, i) => (
                      <div key={i} className="flex-1 rounded-sm bg-gradient-to-t from-blue-600/40 to-blue-400/60" style={{ height: `${h}%` }} />
                    ))}
                  </div>
                </div>
                <div className="rounded-lg bg-white/[0.03] border border-white/5 p-4 h-32">
                  <p className="text-xs text-gray-500 mb-2">Top recruteurs</p>
                  <div className="space-y-2">
                    <MiniRow name="L. Bernard" value="12" />
                    <MiniRow name="E. Leroy" value="9" />
                    <MiniRow name="H. Moreau" value="8" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function DashPreviewCard({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="rounded-lg bg-white/[0.03] border border-white/5 p-3">
      <p className="text-[10px] text-gray-500 uppercase tracking-wide">{label}</p>
      <p className={`text-lg font-bold mt-1 ${color}`}>{value}</p>
    </div>
  )
}

function MiniRow({ name, value }: { name: string; value: string }) {
  return (
    <div className="flex items-center justify-between text-xs">
      <span className="text-gray-400">{name}</span>
      <span className="text-white font-medium">{value}</span>
    </div>
  )
}

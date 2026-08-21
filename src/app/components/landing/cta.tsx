import Link from "next/link"

export function CTASection() {
  return (
    <section className="py-24 px-6 relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-600/8 rounded-full blur-3xl" />
      </div>

      <div className="relative max-w-3xl mx-auto text-center">
        <h2 className="text-4xl md:text-5xl font-bold leading-tight">
          Prêt à passer au niveau{" "}
          <span className="bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
            supérieur
          </span>{" "}
          ?
        </h2>
        <p className="text-xl text-slate-500 mt-6 max-w-xl mx-auto">
          Rejoignez les agences qui génèrent plus de revenu avec moins d&apos;attrition.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center mt-10">
          <Link
            href="/login"
            className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 font-semibold text-lg transition-all shadow-xl shadow-blue-600/25"
          >
            Démarrer maintenant
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </Link>
          <a
            href="mailto:contact@f2f-os.com"
            className="inline-flex items-center justify-center px-8 py-4 rounded-xl border border-slate-200 hover:border-slate-300 hover:bg-slate-50 font-semibold text-lg transition-all"
          >
            Parler à un expert
          </a>
        </div>
      </div>
    </section>
  )
}

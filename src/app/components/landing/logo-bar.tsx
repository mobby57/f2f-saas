export function LogoBar() {
  return (
    <section className="border-y border-white/5 bg-white/[0.01] py-12 px-6">
      <div className="max-w-7xl mx-auto">
        <p className="text-center text-xs uppercase tracking-widest text-slate-400 mb-8">
          Ils nous font confiance pour gérer leurs campagnes terrain
        </p>
        <div className="flex flex-wrap items-center justify-center gap-x-12 gap-y-6 opacity-50">
          {/* Placeholder logos — text based */}
          {["Greenpeace", "MSF", "UNICEF", "Amnesty", "WWF", "MDM", "ACF", "SOS"].map((name) => (
            <span key={name} className="text-lg font-bold text-slate-500 tracking-tight">
              {name}
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}

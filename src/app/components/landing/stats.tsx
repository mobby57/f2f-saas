export function StatsSection() {
  return (
    <section className="py-20 px-6 relative overflow-hidden">
      {/* Gradient background */}
      <div className="absolute inset-0 bg-gradient-to-r from-blue-600/5 via-indigo-600/5 to-purple-600/5" aria-hidden="true" />
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-blue-500/20 to-transparent" aria-hidden="true" />
      <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-purple-500/20 to-transparent" aria-hidden="true" />

      <div className="relative max-w-7xl mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <Stat value="260 €" label="Revenu par adhésion" detail="Split 230 + 30" />
          <Stat value="< 12%" label="Attrition à J+30" detail="vs 30% marché" />
          <Stat value="3 clics" label="Pour créer une adhésion" detail="Mobile + offline" />
          <Stat value="48h" label="Onboarding complet" detail="De l'inscription au terrain" />
        </div>
      </div>
    </section>
  )
}

function Stat({ value, label, detail }: { value: string; label: string; detail: string }) {
  return (
    <div>
      <p className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
        {value}
      </p>
      <p className="text-sm font-medium text-white mt-3">{label}</p>
      <p className="text-xs text-slate-400 mt-1">{detail}</p>
    </div>
  )
}

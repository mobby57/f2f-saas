export function HowItWorks() {
  return (
    <section id="how" className="py-24 px-6 bg-gradient-to-b from-transparent via-blue-950/10 to-transparent">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <span className="text-xs uppercase tracking-widest text-blue-400 font-medium">Workflow</span>
          <h2 className="text-4xl font-bold mt-4">Du terrain à la facture, automatiquement</h2>
          <p className="text-slate-500 mt-4 max-w-2xl mx-auto text-lg">
            4 étapes. Zéro friction. Votre équipe se concentre sur la collecte, F2F OS gère le reste.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Step
            number="01"
            title="Capture"
            description="Le recruteur saisit l'adhésion en 3 clics sur mobile. Signature + IBAN validés instantanément."
            color="from-blue-500 to-blue-600"
          />
          <Step
            number="02"
            title="Validation"
            description="L'adhésion est validée automatiquement. Push vers le CRM, tracking qualité activé."
            color="from-indigo-500 to-indigo-600"
          />
          <Step
            number="03"
            title="Suivi qualité"
            description="Checkpoints automatiques à J+30, J+90, J+180. Alertes si attrition détectée."
            color="from-purple-500 to-purple-600"
          />
          <Step
            number="04"
            title="Facturation"
            description="Facture générée automatiquement. Split 230/30 calculé. PDF + export comptable."
            color="from-pink-500 to-pink-600"
          />
        </div>

        {/* Connector line (desktop only) */}
        <div className="hidden lg:block relative -mt-[120px] mb-[80px] pointer-events-none" aria-hidden="true">
          <div className="absolute top-1/2 left-[12.5%] right-[12.5%] h-px bg-gradient-to-r from-blue-500/30 via-indigo-500/30 to-pink-500/30" />
        </div>
      </div>
    </section>
  )
}

function Step({ number, title, description, color }: { number: string; title: string; description: string; color: string }) {
  return (
    <div className="relative text-center">
      <div className={`inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br ${color} text-white font-bold text-lg shadow-lg mb-5`}>
        {number}
      </div>
      <h3 className="text-xl font-bold">{title}</h3>
      <p className="text-sm text-slate-500 mt-3 leading-relaxed">{description}</p>
    </div>
  )
}

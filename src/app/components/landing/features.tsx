export function FeaturesSection() {
  return (
    <section id="features" className="py-24 px-6 relative">
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-indigo-500/20 to-transparent" aria-hidden="true" />
      
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <span className="text-xs uppercase tracking-widest text-indigo-400 font-medium">Fonctionnalités</span>
          <h2 className="text-4xl font-bold mt-4">
            Tout ce dont vous avez besoin.{" "}
            <span className="text-slate-400">Rien de superflu.</span>
          </h2>
          <p className="text-slate-500 mt-4 max-w-2xl mx-auto text-lg">
            Une plateforme unifiée pour remplacer vos fichiers Excel, vos emails de reporting et vos outils disparates.
          </p>
        </div>

        {/* Feature grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          <FeatureCard
            icon="📋"
            title="Adhésions terrain"
            description="Formulaire mobile en 3 clics. Signature électronique, validation IBAN instantanée. Mode offline inclus."
            tag="Core"
          />
          <FeatureCard
            icon="🧠"
            title="Quality Engine"
            description="Scoring automatique à J+30, J+90, J+180, J+365. Détection précoce de l'attrition et alertes proactives."
            tag="IA"
          />
          <FeatureCard
            icon="📊"
            title="Dashboard temps réel"
            description="KPI par rôle : recruteur, manager, admin, client ONG. Données live, pas de refresh."
            tag="Analytics"
          />
          <FeatureCard
            icon="💰"
            title="Facturation automatique"
            description="Calcul du split 230/30 automatique. Génération factures PDF, export comptable FEC."
            tag="Finance"
          />
          <FeatureCard
            icon="👥"
            title="Gestion des équipes"
            description="Planning, check-in géolocalisé, performance individuelle, gamification et classements."
            tag="Opérations"
          />
          <FeatureCard
            icon="🏢"
            title="Portail client ONG"
            description="Dashboard dédié pour vos clients. KPI, rétention, rapports automatiques, audit RGPD."
            tag="Enterprise"
          />
          <FeatureCard
            icon="📧"
            title="Emails automatiques"
            description="Rappels missions, résumés quotidiens, rapports hebdo ONG. Templates professionnels."
            tag="Automation"
          />
          <FeatureCard
            icon="📱"
            title="PWA & Offline"
            description="Application installable sur mobile. Fonctionne sans réseau, synchro automatique au retour."
            tag="Mobile"
          />
          <FeatureCard
            icon="🔒"
            title="Sécurité & RGPD"
            description="Hébergement France, chiffrement, consentement intégré, export données, audit trail."
            tag="Conformité"
          />
        </div>
      </div>
    </section>
  )
}

function FeatureCard({ icon, title, description, tag }: { icon: string; title: string; description: string; tag: string }) {
  return (
    <div className="group relative p-6 rounded-2xl border border-white/[0.06] bg-white/[0.02] hover:bg-white/[0.04] hover:border-slate-200 transition-all duration-300">
      {/* Tag */}
      <span className="absolute top-4 right-4 text-[10px] uppercase tracking-wider text-slate-400 font-medium">
        {tag}
      </span>
      
      <span className="text-3xl">{icon}</span>
      <h3 className="text-lg font-bold mt-4">{title}</h3>
      <p className="text-sm text-slate-500 mt-2 leading-relaxed">{description}</p>
    </div>
  )
}

import Link from "next/link"

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 border-b border-white/10">
        <h1 className="text-lg font-bold">F2F <span className="text-blue-400">OS</span></h1>
        <Link
          href="/login"
          className="px-4 py-2 rounded-lg bg-blue-600 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
        >
          Se connecter
        </Link>
      </header>

      {/* Hero */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 text-center">
        <div className="max-w-2xl space-y-6">
          <h2 className="text-4xl sm:text-5xl font-bold tracking-tight leading-tight">
            Le pilotage
            <span className="text-blue-400"> temps réel </span>
            du fundraising terrain
          </h2>
          <p className="text-lg text-gray-400 max-w-lg mx-auto">
            Performance, qualité et durabilité de vos campagnes F2F.
            Scoring collecteurs, attrition tracking, facturation automatique.
          </p>
          <div className="flex items-center justify-center gap-4 pt-4">
            <Link
              href="/login"
              className="px-6 py-3 rounded-lg bg-blue-600 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
            >
              Accéder au dashboard →
            </Link>
          </div>
        </div>

        {/* Modules */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-16 max-w-4xl w-full">
          <ModuleCard
            icon="📋"
            title="Adhésions"
            features={[
              "Formulaire terrain mobile-first",
              "Validation IBAN automatique",
              "Workflow PENDING → VALIDATED → TRACKING",
              "Signature électronique",
              "Export CSV / audit",
            ]}
          />
          <ModuleCard
            icon="✅"
            title="Quality Engine"
            features={[
              "Scoring attrition J+30 / J+90 / J+180 / J+365",
              "Classement collecteurs temps réel",
              "Détection risque (LOW / MEDIUM / HIGH)",
              "Coût acquisition ajusté par qualité",
              "Alertes seuils automatiques",
            ]}
          />
          <ModuleCard
            icon="💰"
            title="Facturation"
            features={[
              "Génération automatique mensuelle",
              "260€/adhésion (configurable par org)",
              "Ventilation : part ONG 230€ + marge 30€",
              "Workflow DRAFT → ISSUED → PAID",
              "Export PDF + audit comptable",
            ]}
          />
          <ModuleCard
            icon="📍"
            title="Planning Terrain"
            features={[
              "Vue calendrier hebdomadaire",
              "Affectation équipe + campagne",
              "Check-in / Check-out avec géolocalisation",
              "Suivi présence temps réel",
              "Historique missions par collecteur",
            ]}
          />
          <ModuleCard
            icon="⚡"
            title="Automation"
            features={[
              "Triggers événementiels (adhésion, annulation...)",
              "Emails automatiques (Resend)",
              "Notifications manager instantanées",
              "Escalation qualité si seuil dépassé",
              "Templates email personnalisables",
            ]}
          />
          <ModuleCard
            icon="🏢"
            title="Portail ONG"
            features={[
              "KPI transparents temps réel",
              "Taux de survie par checkpoint",
              "Performance mensuelle détaillée",
              "Export rapport RSE",
              "Accès client dédié (role CLIENT)",
            ]}
          />
        </div>

        {/* Platform stats */}
        <div className="mt-16 grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-3xl w-full">
          <StatCard label="Routes API" value="24+" />
          <StatCard label="Pages dashboard" value="32" />
          <StatCard label="Tests" value="64" />
          <StatCard label="Modèles DB" value="10" />
        </div>

        {/* Pricing preview */}
        <div className="mt-16 max-w-3xl w-full">
          <h3 className="text-xl font-bold text-center mb-6">Pricing SaaS</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <PricingCard
              plan="Starter"
              price="499"
              features={["Dashboard + Campagnes", "Équipes + Planning", "Adhésions illimitées", "Support email"]}
            />
            <PricingCard
              plan="Pro"
              price="1 500"
              features={["Tout Starter +", "Quality Engine", "Automation complète", "Reporting avancé", "Support prioritaire"]}
              highlighted
            />
            <PricingCard
              plan="Enterprise"
              price="3 000+"
              features={["Tout Pro +", "Multi-pays", "API publique", "SLA garanti", "Account manager dédié"]}
            />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/10 px-6 py-6 mt-16">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-gray-500">
            F2F Manager — MS Conseils (SIREN 939 086 773) © 2025-2027
          </p>
          <div className="flex gap-4 text-xs text-gray-500">
            <Link href="/legal/privacy" className="hover:text-gray-300 transition-colors">Confidentialité</Link>
            <Link href="/legal/cgu" className="hover:text-gray-300 transition-colors">CGU</Link>
            <Link href="/legal/mentions" className="hover:text-gray-300 transition-colors">Mentions légales</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}

function ModuleCard({ icon, title, features }: { icon: string; title: string; features: string[] }) {
  return (
    <div className="p-5 rounded-xl border border-white/10 bg-white/[0.02] text-left hover:border-blue-500/30 transition-colors">
      <div className="flex items-center gap-3 mb-3">
        <span className="text-2xl">{icon}</span>
        <h3 className="text-sm font-bold">{title}</h3>
      </div>
      <ul className="space-y-1.5">
        {features.map((f, i) => (
          <li key={i} className="text-xs text-gray-400 flex items-start gap-2">
            <span className="text-blue-400/70 mt-0.5">•</span>
            <span>{f}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="p-4 rounded-xl border border-white/10 bg-white/[0.02] text-center">
      <p className="text-2xl font-bold text-blue-400">{value}</p>
      <p className="text-xs text-gray-500 mt-1">{label}</p>
    </div>
  )
}

function PricingCard({
  plan,
  price,
  features,
  highlighted,
}: {
  plan: string
  price: string
  features: string[]
  highlighted?: boolean
}) {
  return (
    <div
      className={`p-5 rounded-xl border text-left ${
        highlighted
          ? "border-blue-500/50 bg-blue-500/5"
          : "border-white/10 bg-white/[0.02]"
      }`}
    >
      <p className="text-sm font-medium text-gray-300">{plan}</p>
      <p className="text-2xl font-bold mt-1">
        {price} <span className="text-sm font-normal text-gray-500">€/mois</span>
      </p>
      <ul className="mt-4 space-y-2">
        {features.map((f, i) => (
          <li key={i} className="text-xs text-gray-400 flex items-center gap-2">
            <span className="text-green-400">✓</span>
            <span>{f}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

import Link from "next/link"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#0b0f19] text-white">
      {/* Header */}
      <header className="border-b border-white/5">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <span className="text-lg font-bold tracking-tight">F2F Manager</span>
          <div className="flex items-center gap-4">
            <Link
              href="/login"
              className="text-sm text-gray-400 hover:text-white transition"
            >
              Se connecter
            </Link>
            <Link
              href="/login"
              className="text-sm px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 transition"
            >
              Accéder à la plateforme
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-6 pt-24 pb-16">
        <div className="max-w-3xl">
          <div className="inline-block px-3 py-1 rounded-full bg-blue-500/10 text-blue-400 text-xs font-medium mb-6">
            Plateforme SaaS pour le Face-to-Face fundraising
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight tracking-tight">
            Pilotez la qualité de vos adhésions,{" "}
            <span className="text-blue-400">pas juste le volume.</span>
          </h1>
          <p className="text-lg text-gray-400 mt-6 max-w-2xl leading-relaxed">
            F2F Manager est la première plateforme qui combine gestion terrain,
            scoring qualité et pilotage financier pour les agences de collecte
            face-to-face et les ONG.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 mt-10">
            <Link
              href="/login"
              className="inline-flex items-center justify-center px-6 py-3 rounded-lg bg-blue-600 hover:bg-blue-500 font-medium transition"
            >
              Démarrer gratuitement
            </Link>
            <a
              href="#fonctionnalites"
              className="inline-flex items-center justify-center px-6 py-3 rounded-lg border border-white/10 hover:bg-white/5 font-medium transition"
            >
              Découvrir les fonctionnalités
            </a>
          </div>
        </div>
      </section>

      {/* Social proof */}
      <section className="border-y border-white/5 bg-white/[0.01]">
        <div className="max-w-6xl mx-auto px-6 py-10">
          <p className="text-sm text-gray-500 text-center mb-6">
            Conçu pour les professionnels du fundraising terrain
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-8 text-center">
            <Metric value="260 €" label="par adhésion" />
            <Metric value="&lt; 12%" label="attrition 1 mois" />
            <Metric value="0.78" label="score qualité moyen" />
            <Metric value="48h" label="onboarding" />
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="fonctionnalites" className="max-w-6xl mx-auto px-6 py-24">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold">Tout ce qu&apos;il faut pour piloter le F2F</h2>
          <p className="text-gray-400 mt-3 max-w-xl mx-auto">
            Une plateforme unifiée qui remplace vos fichiers Excel, vos emails
            de reporting et vos outils disparates.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Feature
            title="Quality Engine"
            description="Scoring automatique des adhésions à 1, 3, 6 et 12 mois. Détection précoce de l'attrition."
            icon="🧠"
          />
          <Feature
            title="Dashboard temps réel"
            description="KPIs financiers, volume, qualité et performance recruteurs en un coup d'œil."
            icon="📊"
          />
          <Feature
            title="Gestion des campagnes"
            description="Multi-campagnes, multi-ONG. Planification des missions et suivi terrain."
            icon="🎯"
          />
          <Feature
            title="Facturation automatique"
            description="Génération des factures, suivi des paiements, marge en temps réel."
            icon="💰"
          />
          <Feature
            title="Conformité RGPD"
            description="Hébergement France, chiffrement, registre de traitement, consentement intégré."
            icon="🔒"
          />
          <Feature
            title="Multi-tenant"
            description="Plusieurs organisations, équipes et rôles. Chaque ONG voit uniquement ses données."
            icon="🏢"
          />
        </div>
      </section>

      {/* Pricing preview */}
      <section className="border-t border-white/5 bg-white/[0.01]">
        <div className="max-w-6xl mx-auto px-6 py-24">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold">Tarification simple et transparente</h2>
            <p className="text-gray-400 mt-3">
              Abonnement mensuel + commission à la performance. Pas de surprise.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <PricingCard
              name="Starter"
              price="199"
              commission="5"
              features={["10 utilisateurs", "2 campagnes", "Dashboard", "Support email"]}
            />
            <PricingCard
              name="Pro"
              price="499"
              commission="3"
              features={["50 utilisateurs", "10 campagnes", "Quality Engine", "Facturation auto", "API"]}
              highlighted
            />
            <PricingCard
              name="Enterprise"
              price="1 499"
              commission="2"
              features={["Illimité", "Multi-tenant", "IA prédictive", "SLA 99.9%", "Account manager"]}
            />
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-6xl mx-auto px-6 py-24 text-center">
        <h2 className="text-3xl font-bold">
          Prêt à transformer votre gestion F2F ?
        </h2>
        <p className="text-gray-400 mt-3 max-w-lg mx-auto">
          Démarrez en 48h. Aucune carte bancaire requise pour l&apos;essai.
        </p>
        <Link
          href="/login"
          className="inline-flex items-center justify-center mt-8 px-8 py-4 rounded-lg bg-blue-600 hover:bg-blue-500 text-lg font-medium transition"
        >
          Commencer maintenant
        </Link>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5">
        <div className="max-w-6xl mx-auto px-6 py-10">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-8">
            <div>
              <p className="font-bold">F2F Manager</p>
              <p className="text-sm text-gray-500 mt-2">
                La plateforme de référence pour le Face-to-Face fundraising.
              </p>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-400 mb-3">Produit</p>
              <ul className="space-y-2 text-sm text-gray-500">
                <li><a href="#fonctionnalites" className="hover:text-white transition">Fonctionnalités</a></li>
                <li><Link href="/login" className="hover:text-white transition">Tarifs</Link></li>
                <li><Link href="/login" className="hover:text-white transition">Documentation</Link></li>
              </ul>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-400 mb-3">Légal</p>
              <ul className="space-y-2 text-sm text-gray-500">
                <li><Link href="/legal/mentions" className="hover:text-white transition">Mentions légales</Link></li>
                <li><Link href="/legal/privacy" className="hover:text-white transition">Politique de confidentialité</Link></li>
                <li><Link href="/legal/cgu" className="hover:text-white transition">CGU</Link></li>
              </ul>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-400 mb-3">Contact</p>
              <ul className="space-y-2 text-sm text-gray-500">
                <li>contact@f2f-manager.fr</li>
                <li>Paris, France</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-white/5 mt-8 pt-6 text-center text-xs text-gray-600">
            © 2027 F2F Manager. Tous droits réservés. Hébergé en France 🇫🇷
          </div>
        </div>
      </footer>
    </div>
  )
}

function Metric({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <p className="text-2xl font-bold">{value}</p>
      <p className="text-xs text-gray-500 mt-1">{label}</p>
    </div>
  )
}

function Feature({ title, description, icon }: { title: string; description: string; icon: string }) {
  return (
    <div className="p-6 rounded-xl border border-white/10 bg-white/[0.02] hover:bg-white/[0.04] transition">
      <span className="text-2xl">{icon}</span>
      <h3 className="font-bold mt-3">{title}</h3>
      <p className="text-sm text-gray-400 mt-2">{description}</p>
    </div>
  )
}

function PricingCard({
  name,
  price,
  commission,
  features,
  highlighted,
}: {
  name: string
  price: string
  commission: string
  features: string[]
  highlighted?: boolean
}) {
  return (
    <div
      className={`p-6 rounded-xl border ${
        highlighted ? "border-blue-500/50 bg-blue-500/5" : "border-white/10 bg-white/[0.02]"
      }`}
    >
      {highlighted && (
        <span className="text-xs bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded-full">
          Populaire
        </span>
      )}
      <h3 className="text-lg font-bold mt-2">{name}</h3>
      <div className="mt-3">
        <span className="text-3xl font-bold">{price} €</span>
        <span className="text-gray-400">/mois</span>
      </div>
      <p className="text-sm text-gray-400 mt-1">+ {commission} €/adhésion</p>
      <ul className="mt-5 space-y-2 text-sm">
        {features.map((f) => (
          <li key={f} className="flex items-center gap-2">
            <span className="text-green-400">✓</span>
            <span className="text-gray-300">{f}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

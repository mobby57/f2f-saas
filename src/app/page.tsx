import Link from "next/link"

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#0b0f19] text-white">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 border-b border-white/10">
        <h1 className="text-lg font-bold">F2F <span className="text-blue-400">Manager</span></h1>
        <nav className="flex items-center gap-4">
          <Link href="/partners" className="text-sm text-gray-400 hover:text-white transition">
            Réseau
          </Link>
          <Link href="/partners/apply" className="text-sm text-gray-400 hover:text-white transition">
            Devenir partenaire
          </Link>
          <Link href="/api-docs" className="text-sm text-gray-400 hover:text-white transition">
            API
          </Link>
          <Link
            href="/login"
            className="px-4 py-2 rounded-lg bg-blue-600 text-sm font-medium text-white hover:bg-blue-700 transition"
          >
            Se connecter
          </Link>
        </nav>
      </header>

      {/* Hero */}
      <main className="flex-1">
        <section className="flex flex-col items-center justify-center px-6 pt-20 pb-16 text-center">
          <div className="max-w-3xl space-y-6">
            <p className="text-sm font-medium text-blue-400 uppercase tracking-wide">
              Réseau orchestré de collecte face-à-face
            </p>
            <h2 className="text-4xl sm:text-5xl font-bold tracking-tight leading-tight">
              La qualité mesurable
              <br />
              <span className="text-blue-400">au service du don régulier</span>
            </h2>
            <p className="text-lg text-gray-400 max-w-2xl mx-auto">
              MS Conseil orchestre un réseau de PME de collecte sélectionnées,
              formées et certifiées. Une plateforme unique pour les ONG, une qualité
              garantie par les données, pas par les promesses.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
              <Link
                href="#ong"
                className="px-6 py-3 rounded-lg bg-blue-600 text-sm font-medium hover:bg-blue-700 transition w-full sm:w-auto"
              >
                Je suis une association →
              </Link>
              <Link
                href="#pme"
                className="px-6 py-3 rounded-lg border border-white/20 text-sm font-medium hover:border-blue-400 hover:text-blue-400 transition w-full sm:w-auto"
              >
                Je veux collecter pour des ONG →
              </Link>
            </div>
          </div>
        </section>

        {/* Le problème */}
        <section className="px-6 py-16 border-t border-white/5">
          <div className="max-w-4xl mx-auto">
            <h3 className="text-2xl font-bold text-center mb-8">Le problème du face-à-face</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <ProblemCard
                icon="🔀"
                title="Fragmentation"
                text="Chaque agence a ses outils, ses méthodes, ses indicateurs. Les ONG comparent l'incomparable."
              />
              <ProblemCard
                icon="❓"
                title="Qualité opaque"
                text="Le taux de maintien à 6 ou 12 mois est souvent inconnu, tardif ou contestable."
              />
              <ProblemCard
                icon="📊"
                title="Pas de standard"
                text="Pas de référentiel commun. Impossible de benchmarker, certifier ou piloter objectivement."
              />
            </div>
          </div>
        </section>

        {/* La solution */}
        <section className="px-6 py-16 bg-white/[0.02] border-t border-white/5">
          <div className="max-w-4xl mx-auto text-center">
            <h3 className="text-2xl font-bold mb-3">Notre solution : un réseau orchestré</h3>
            <p className="text-gray-400 max-w-2xl mx-auto mb-10">
              Un interlocuteur unique pour les ONG. Des PME accompagnées et labellisées.
              Une plateforme qui mesure tout, en temps réel.
            </p>
            <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-8 text-left">
              <div className="font-mono text-sm text-gray-300 space-y-3">
                <p className="text-white font-semibold">Le flux :</p>
                <p>
                  <span className="text-blue-400">Association</span>
                  {" ── contrat unique ──▸ "}
                  <span className="text-emerald-400">MS Conseil</span>
                  {" ── sous-traitance ──▸ "}
                  <span className="text-amber-400">PME labellisée</span>
                </p>
                <p className="text-gray-500 text-xs mt-4">
                  L'ONG signe un seul contrat. MS Conseil sélectionne les meilleurs partenaires,
                  supervise la qualité, et garantit la transparence via la plateforme.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Pour les ONG */}
        <section id="ong" className="px-6 py-16 border-t border-white/5">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center gap-3 mb-6">
              <span className="text-3xl">🏛️</span>
              <h3 className="text-2xl font-bold">Pour les associations</h3>
            </div>
            <p className="text-gray-400 mb-8 max-w-2xl">
              Vous externalisez votre collecte face-à-face sans perdre le contrôle.
              Un prix par adhésion, une qualité mesurée, une transparence totale.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <BenefitCard icon="📄" title="Un seul contrat" text="Un interlocuteur, un prix (260€/adhésion), zéro complexité multi-prestataire" />
              <BenefitCard icon="✅" title="Qualité garantie" text="Scoring objectif à M1, M3, M6, M12. Bonus si survie > seuil, malus sinon." />
              <BenefitCard icon="📊" title="Portail temps réel" text="KPIs, adhésions, qualité, exports — tout visible 24/7 sans demander" />
              <BenefitCard icon="🏅" title="Partenaires certifiés" text="Vos campagnes sont confiées à des PME notées Bronze → Platinum" />
              <BenefitCard icon="🔒" title="RGPD intégré" text="DPA, audit trail, isolation des données, notification violations 24h" />
              <BenefitCard icon="🔄" title="Remplacement garanti" text="Un partenaire décroche ? MS Conseil réattribue sans interruption" />
            </div>
            <div className="mt-8 text-center">
              <Link
                href="/contact"
                className="inline-block px-6 py-3 rounded-lg bg-blue-600 text-sm font-medium hover:bg-blue-700 transition"
              >
                Demander une présentation
              </Link>
            </div>
          </div>
        </section>

        {/* Pour les PME */}
        <section id="pme" className="px-6 py-16 bg-white/[0.02] border-t border-white/5">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center gap-3 mb-6">
              <span className="text-3xl">🚀</span>
              <h3 className="text-2xl font-bold">Pour les PME de collecte</h3>
            </div>
            <p className="text-gray-400 mb-8 max-w-2xl">
              Vous voulez vous lancer ou structurer votre activité ?
              Rejoignez un réseau qui vous donne accès au marché, vous forme et vous certifie.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <BenefitCard icon="📈" title="Accès aux contrats ONG" text="Dès votre intégration, des campagnes vous sont attribuées selon votre capacité" />
              <BenefitCard icon="🎓" title="Accompagnement complet" text="12 étapes d'onboarding, formation terrain et outils, mentorat par MS Conseil" />
              <BenefitCard icon="🏅" title="Label qualité" text="Certification mesurable (Bronze → Platinum). Plus vous performez, plus vous grandissez." />
              <BenefitCard icon="🛠️" title="Outils pro inclus" text="App terrain offline, scoring, facturation auto, onboarding donateur" />
              <BenefitCard icon="💰" title="Rétrocession claire" text="230€/adhésion (standard). Bonus qualité en plus. Facturation mensuelle auto." />
              <BenefitCard icon="🤝" title="Réseau solidaire" text="Pas seul face au marché. Un cadre, des standards, une marque collective." />
            </div>
            <div className="mt-8 text-center">
              <Link
                href="/partners/apply"
                className="inline-block px-6 py-3 rounded-lg bg-emerald-600 text-sm font-medium hover:bg-emerald-700 transition"
              >
                Déposer ma candidature
              </Link>
            </div>
          </div>
        </section>

        {/* Comment ça marche */}
        <section className="px-6 py-16 border-t border-white/5">
          <div className="max-w-4xl mx-auto">
            <h3 className="text-2xl font-bold text-center mb-10">Comment ça marche</h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <StepCard number="1" title="L'ONG signe" text="Un contrat unique avec MS Conseil (volume, zones, budget)" />
              <StepCard number="2" title="MS attribue" text="Les meilleures PME du réseau sont affectées selon zone + certif" />
              <StepCard number="3" title="Les PME collectent" text="Terrain, app mobile, qualité mesurée en temps réel" />
              <StepCard number="4" title="La qualité monte" text="Scoring, bonus, label. Les meilleurs grandissent." />
            </div>
          </div>
        </section>

        {/* Chiffres */}
        <section className="px-6 py-16 bg-white/[0.02] border-t border-white/5">
          <div className="max-w-3xl mx-auto">
            <h3 className="text-2xl font-bold text-center mb-8">La plateforme en chiffres</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <StatCard label="Modèles de données" value="18" />
              <StatCard label="Routes API" value="40+" />
              <StatCard label="Tests passants" value="500" />
              <StatCard label="Pages applicatives" value="45+" />
            </div>
          </div>
        </section>

        {/* Pricing simplifié */}
        <section className="px-6 py-16 border-t border-white/5">
          <div className="max-w-4xl mx-auto">
            <h3 className="text-2xl font-bold text-center mb-3">Modèle économique transparent</h3>
            <p className="text-gray-400 text-center mb-8 max-w-lg mx-auto">
              Pas de coûts cachés. L'ONG paie par adhésion. La PME est rétrocédée. MS Conseil prend sa marge.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <PricingCard
                title="ONG Cliente"
                price="260"
                unit="/ adhésion validée"
                features={[
                  "Collecte terrain incluse",
                  "Plateforme + portail inclus",
                  "Qualité garantie (bonus/malus)",
                  "Reporting temps réel",
                  "RGPD & audit intégrés",
                ]}
                cta="Demander un devis"
                ctaHref="/contact"
              />
              <PricingCard
                title="PME Partenaire"
                price="230"
                unit="/ adhésion (rétrocession)"
                features={[
                  "Accès plateforme inclus",
                  "Formation & accompagnement",
                  "Certification automatique",
                  "Bonus qualité en sus",
                  "Facturation auto mensuelle",
                ]}
                cta="Rejoindre le réseau"
                ctaHref="/partners/apply"
                highlighted
              />
              <PricingCard
                title="Marge MS Conseil"
                price="30"
                unit="/ adhésion"
                features={[
                  "Orchestration & matching",
                  "Contrôle qualité continu",
                  "Accompagnement PME",
                  "Plateforme technologique",
                  "Garantie de remplacement",
                ]}
                cta="En savoir plus"
                ctaHref="#ong"
              />
            </div>
          </div>
        </section>

        {/* CTA final */}
        <section className="px-6 py-20 border-t border-white/5 text-center">
          <div className="max-w-2xl mx-auto space-y-6">
            <h3 className="text-3xl font-bold">
              Prêt à structurer la collecte face-à-face ?
            </h3>
            <p className="text-gray-400">
              10 ans d'expertise terrain. Une plateforme construite pour mesurer ce qui compte.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/login"
                className="px-6 py-3 rounded-lg bg-blue-600 text-sm font-medium hover:bg-blue-700 transition"
              >
                Accéder à la plateforme
              </Link>
              <Link
                href="/partners"
                className="px-6 py-3 rounded-lg border border-white/20 text-sm font-medium hover:border-blue-400 transition"
              >
                Voir le réseau certifié
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/10 px-6 py-8">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold">F2F <span className="text-blue-400">Manager</span></p>
            <p className="text-xs text-gray-500 mt-1">
              MS Conseils — SIREN 939 086 773 — 11 Rue du Pigeonnier, 57070 Metz
            </p>
          </div>
          <div className="flex gap-4 text-xs text-gray-500">
            <Link href="/legal/cgv" className="hover:text-gray-300 transition">CGV</Link>
            <Link href="/legal/cgu" className="hover:text-gray-300 transition">CGU</Link>
            <Link href="/legal/privacy" className="hover:text-gray-300 transition">Confidentialité</Link>
            <Link href="/legal/dpa" className="hover:text-gray-300 transition">DPA</Link>
            <Link href="/legal/mentions" className="hover:text-gray-300 transition">Mentions légales</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}

function ProblemCard({ icon, title, text }: { icon: string; title: string; text: string }) {
  return (
    <div className="p-5 rounded-xl border border-red-500/20 bg-red-500/5">
      <span className="text-2xl">{icon}</span>
      <h4 className="font-semibold text-white mt-2">{title}</h4>
      <p className="text-sm text-gray-400 mt-1">{text}</p>
    </div>
  )
}

function BenefitCard({ icon, title, text }: { icon: string; title: string; text: string }) {
  return (
    <div className="p-4 rounded-xl border border-white/10 bg-white/[0.02] flex gap-3">
      <span className="text-xl flex-shrink-0">{icon}</span>
      <div>
        <h4 className="font-semibold text-white text-sm">{title}</h4>
        <p className="text-xs text-gray-400 mt-0.5">{text}</p>
      </div>
    </div>
  )
}

function StepCard({ number, title, text }: { number: string; title: string; text: string }) {
  return (
    <div className="text-center">
      <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-sm font-bold mx-auto">
        {number}
      </div>
      <h4 className="font-semibold text-white mt-3 text-sm">{title}</h4>
      <p className="text-xs text-gray-400 mt-1">{text}</p>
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
  title,
  price,
  unit,
  features,
  cta,
  ctaHref,
  highlighted,
}: {
  title: string
  price: string
  unit: string
  features: string[]
  cta: string
  ctaHref: string
  highlighted?: boolean
}) {
  return (
    <div
      className={`p-6 rounded-xl border text-left flex flex-col ${
        highlighted
          ? "border-emerald-500/50 bg-emerald-500/5"
          : "border-white/10 bg-white/[0.02]"
      }`}
    >
      <p className="text-sm font-medium text-gray-300">{title}</p>
      <p className="text-3xl font-bold mt-2">
        {price}<span className="text-sm font-normal text-gray-500">€</span>
      </p>
      <p className="text-xs text-gray-500">{unit}</p>
      <ul className="mt-4 space-y-2 flex-1">
        {features.map((f, i) => (
          <li key={i} className="text-xs text-gray-400 flex items-center gap-2">
            <span className="text-emerald-400">✓</span>
            <span>{f}</span>
          </li>
        ))}
      </ul>
      <Link
        href={ctaHref}
        className={`mt-4 block text-center px-4 py-2 rounded-lg text-sm font-medium transition ${
          highlighted
            ? "bg-emerald-600 text-white hover:bg-emerald-700"
            : "bg-white/10 text-white hover:bg-white/20"
        }`}
      >
        {cta}
      </Link>
    </div>
  )
}

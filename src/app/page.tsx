import Link from "next/link"

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#f8fafc] text-[#0f172a]">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-lg border-b border-[#e2e8f0]">
        <div className="max-w-6xl mx-auto flex items-center justify-between px-6 py-4">
          <h1 className="text-lg font-bold">F2F <span className="text-blue-600">Manager</span></h1>
          <nav className="hidden md:flex items-center gap-6">
            <Link href="/partners" className="text-sm text-[#64748b] hover:text-[#0f172a] transition">
              Réseau
            </Link>
            <Link href="/partners/apply" className="text-sm text-[#64748b] hover:text-[#0f172a] transition">
              Devenir partenaire
            </Link>
            <Link href="/api-docs" className="text-sm text-[#64748b] hover:text-[#0f172a] transition">
              API
            </Link>
            <Link
              href="/login"
              className="px-5 py-2.5 rounded-lg bg-blue-600 text-sm font-semibold text-white hover:bg-blue-700 transition shadow-sm"
            >
              Se connecter
            </Link>
          </nav>
          {/* Mobile: bouton connexion toujours visible */}
          <Link
            href="/login"
            className="md:hidden px-4 py-2 rounded-lg bg-blue-600 text-sm font-semibold text-white hover:bg-blue-700 transition"
          >
            Connexion
          </Link>
        </div>
      </header>

      {/* Hero */}
      <main className="flex-1">
        <section className="flex flex-col items-center justify-center px-6 pt-20 pb-16 text-center">
          <div className="max-w-3xl space-y-6">
            <p className="text-sm font-semibold text-blue-600 uppercase tracking-wide">
              Réseau orchestré de collecte face-à-face
            </p>
            <h2 className="text-4xl sm:text-5xl font-bold tracking-tight leading-tight text-[#0f172a]">
              La qualité mesurable
              <br />
              <span className="text-blue-600">au service du don régulier</span>
            </h2>
            <p className="text-lg text-[#64748b] max-w-2xl mx-auto">
              MS Conseil orchestre un réseau de PME de collecte sélectionnées,
              formées et certifiées. Une plateforme unique pour les ONG, une qualité
              garantie par les données, pas par les promesses.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
              <Link
                href="#ong"
                className="px-6 py-3 rounded-lg bg-blue-600 text-sm font-semibold text-white hover:bg-blue-700 transition w-full sm:w-auto shadow-md shadow-blue-600/20"
              >
                Je suis une association →
              </Link>
              <Link
                href="#pme"
                className="px-6 py-3 rounded-lg border border-[#e2e8f0] text-sm font-semibold text-[#334155] hover:border-blue-400 hover:text-blue-600 transition w-full sm:w-auto"
              >
                Je veux collecter pour des ONG →
              </Link>
            </div>
          </div>
        </section>

        {/* Le problème */}
        <section className="px-6 py-16 border-t border-[#e2e8f0]">
          <div className="max-w-4xl mx-auto">
            <h3 className="text-2xl font-bold text-center mb-8 text-[#0f172a]">Le problème du face-à-face</h3>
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
        <section className="px-6 py-16 bg-white border-t border-[#e2e8f0]">
          <div className="max-w-4xl mx-auto text-center">
            <h3 className="text-2xl font-bold mb-3 text-[#0f172a]">Notre solution : un réseau orchestré</h3>
            <p className="text-[#64748b] max-w-2xl mx-auto mb-10">
              Un interlocuteur unique pour les ONG. Des PME accompagnées et labellisées.
              Une plateforme qui mesure tout, en temps réel.
            </p>
            <div className="bg-[#f1f5f9] border border-[#e2e8f0] rounded-2xl p-8 text-left">
              <div className="font-mono text-sm text-[#334155] space-y-3">
                <p className="text-[#0f172a] font-semibold">Le flux :</p>
                <p>
                  <span className="text-blue-600 font-medium">Association</span>
                  {" ── contrat unique ──▸ "}
                  <span className="text-emerald-600 font-medium">MS Conseil</span>
                  {" ── sous-traitance ──▸ "}
                  <span className="text-amber-600 font-medium">PME labellisée</span>
                </p>
                <p className="text-[#94a3b8] text-xs mt-4">
                  L'ONG signe un seul contrat. MS Conseil sélectionne les meilleurs partenaires,
                  supervise la qualité, et garantit la transparence via la plateforme.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Pour les ONG */}
        <section id="ong" className="px-6 py-16 border-t border-[#e2e8f0]">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center gap-3 mb-6">
              <span className="text-3xl">🏛️</span>
              <h3 className="text-2xl font-bold text-[#0f172a]">Pour les associations</h3>
            </div>
            <p className="text-[#64748b] mb-8 max-w-2xl">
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
                className="inline-block px-6 py-3 rounded-lg bg-blue-600 text-sm font-semibold text-white hover:bg-blue-700 transition shadow-md shadow-blue-600/20"
              >
                Demander une présentation
              </Link>
            </div>
          </div>
        </section>

        {/* Pour les PME */}
        <section id="pme" className="px-6 py-16 bg-white border-t border-[#e2e8f0]">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center gap-3 mb-6">
              <span className="text-3xl">🚀</span>
              <h3 className="text-2xl font-bold text-[#0f172a]">Pour les PME de collecte</h3>
            </div>
            <p className="text-[#64748b] mb-8 max-w-2xl">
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
                className="inline-block px-6 py-3 rounded-lg bg-emerald-600 text-sm font-semibold text-white hover:bg-emerald-700 transition shadow-md shadow-emerald-600/20"
              >
                Déposer ma candidature
              </Link>
            </div>
          </div>
        </section>

        {/* Comment ça marche */}
        <section className="px-6 py-16 border-t border-[#e2e8f0]">
          <div className="max-w-4xl mx-auto">
            <h3 className="text-2xl font-bold text-center mb-10 text-[#0f172a]">Comment ça marche</h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <StepCard number="1" title="L'ONG signe" text="Un contrat unique avec MS Conseil (volume, zones, budget)" />
              <StepCard number="2" title="MS attribue" text="Les meilleures PME du réseau sont affectées selon zone + certif" />
              <StepCard number="3" title="Les PME collectent" text="Terrain, app mobile, qualité mesurée en temps réel" />
              <StepCard number="4" title="La qualité monte" text="Scoring, bonus, label. Les meilleurs grandissent." />
            </div>
          </div>
        </section>

        {/* Chiffres */}
        <section className="px-6 py-16 bg-white border-t border-[#e2e8f0]">
          <div className="max-w-3xl mx-auto">
            <h3 className="text-2xl font-bold text-center mb-8 text-[#0f172a]">La plateforme en chiffres</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <StatCard label="Modèles de données" value="23" />
              <StatCard label="Routes API" value="72" />
              <StatCard label="Tests passants" value="704" />
              <StatCard label="Pages applicatives" value="46" />
            </div>
          </div>
        </section>

        {/* CTA double — pas de prix affiché (évolue selon les garanties) */}
        <section className="px-6 py-16 border-t border-[#e2e8f0]">
          <div className="max-w-3xl mx-auto">
            <h3 className="text-2xl font-bold text-center mb-3 text-[#0f172a]">Deux façons de travailler avec nous</h3>
            <p className="text-[#64748b] text-center mb-8 max-w-lg mx-auto">
              Chaque relation est sur-mesure. Contactez-nous pour un devis adapté à vos besoins.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-6 rounded-xl border border-slate-200 bg-white flex flex-col">
                <p className="text-sm font-medium text-slate-500">Associations & Fondations</p>
                <h4 className="text-xl font-bold text-slate-800 mt-2">Externalisez votre collecte</h4>
                <ul className="mt-4 space-y-2 flex-1">
                  {[
                    "Collecte terrain clé en main",
                    "Portail client temps réel",
                    "Qualité garantie contractuellement",
                    "Partenaires certifiés (Bronze → Platinum)",
                    "RGPD & conformité intégrés",
                    "Rapports automatiques",
                  ].map((f, i) => (
                    <li key={i} className="text-sm text-slate-600 flex items-center gap-2">
                      <span className="text-green-600">✓</span>{f}
                    </li>
                  ))}
                </ul>
                <a href="/contact" className="mt-6 block text-center px-4 py-2.5 rounded-lg text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 transition">
                  Demander une présentation
                </a>
              </div>
              <div className="p-6 rounded-xl border-2 border-blue-200 bg-blue-50/30 flex flex-col">
                <p className="text-sm font-medium text-blue-600">PME de collecte</p>
                <h4 className="text-xl font-bold text-slate-800 mt-2">Rejoignez le réseau</h4>
                <ul className="mt-4 space-y-2 flex-1">
                  {[
                    "Accès aux contrats ONG nationaux",
                    "Formation & accompagnement complet",
                    "Outils terrain (app, planning, scoring)",
                    "Certification qualité automatique",
                    "Bonus qualité selon performance",
                    "Facturation automatique mensuelle",
                  ].map((f, i) => (
                    <li key={i} className="text-sm text-slate-600 flex items-center gap-2">
                      <span className="text-green-600">✓</span>{f}
                    </li>
                  ))}
                </ul>
                <a href="/partners/apply" className="mt-6 block text-center px-4 py-2.5 rounded-lg text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 transition">
                  Déposer une candidature
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* CTA final */}
        <section className="px-6 py-20 bg-[#0f172a] text-white text-center">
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
                className="px-6 py-3 rounded-lg bg-blue-600 text-sm font-semibold text-white hover:bg-blue-700 transition shadow-md"
              >
                Accéder à la plateforme
              </Link>
              <Link
                href="/partners"
                className="px-6 py-3 rounded-lg border border-white/30 text-sm font-semibold text-white hover:border-blue-400 hover:text-blue-400 transition"
              >
                Voir le réseau certifié
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-[#e2e8f0] px-6 py-8">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold text-[#0f172a]">F2F <span className="text-blue-600">Manager</span></p>
            <p className="text-xs text-[#94a3b8] mt-1">
              MS Conseils — SIREN 939 086 773 — 11 Rue du Pigeonnier, 57070 Metz
            </p>
          </div>
          <div className="flex gap-4 text-xs text-[#64748b]">
            <Link href="/legal/cgv" className="hover:text-[#0f172a] transition">CGV</Link>
            <Link href="/legal/cgu" className="hover:text-[#0f172a] transition">CGU</Link>
            <Link href="/legal/privacy" className="hover:text-[#0f172a] transition">Confidentialité</Link>
            <Link href="/legal/dpa" className="hover:text-[#0f172a] transition">DPA</Link>
            <Link href="/legal/mentions" className="hover:text-[#0f172a] transition">Mentions légales</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}

function ProblemCard({ icon, title, text }: { icon: string; title: string; text: string }) {
  return (
    <div className="p-5 rounded-xl border border-red-200 bg-red-50">
      <span className="text-2xl">{icon}</span>
      <h4 className="font-semibold text-[#0f172a] mt-2">{title}</h4>
      <p className="text-sm text-[#64748b] mt-1">{text}</p>
    </div>
  )
}

function BenefitCard({ icon, title, text }: { icon: string; title: string; text: string }) {
  return (
    <div className="p-4 rounded-xl border border-[#e2e8f0] bg-white flex gap-3 shadow-sm">
      <span className="text-xl flex-shrink-0">{icon}</span>
      <div>
        <h4 className="font-semibold text-[#0f172a] text-sm">{title}</h4>
        <p className="text-xs text-[#64748b] mt-0.5">{text}</p>
      </div>
    </div>
  )
}

function StepCard({ number, title, text }: { number: string; title: string; text: string }) {
  return (
    <div className="text-center">
      <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-sm font-bold text-white mx-auto shadow-md shadow-blue-600/20">
        {number}
      </div>
      <h4 className="font-semibold text-[#0f172a] mt-3 text-sm">{title}</h4>
      <p className="text-xs text-[#64748b] mt-1">{text}</p>
    </div>
  )
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="p-4 rounded-xl border border-[#e2e8f0] bg-white text-center shadow-sm">
      <p className="text-2xl font-bold text-blue-600">{value}</p>
      <p className="text-xs text-[#94a3b8] mt-1">{label}</p>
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
      className={`p-6 rounded-xl border text-left flex flex-col shadow-sm ${
        highlighted
          ? "border-emerald-300 bg-emerald-50"
          : "border-[#e2e8f0] bg-white"
      }`}
    >
      <p className="text-sm font-medium text-[#64748b]">{title}</p>
      <p className="text-3xl font-bold text-[#0f172a] mt-2">
        {price}<span className="text-sm font-normal text-[#94a3b8]">€</span>
      </p>
      <p className="text-xs text-[#94a3b8]">{unit}</p>
      <ul className="mt-4 space-y-2 flex-1">
        {features.map((f, i) => (
          <li key={i} className="text-xs text-[#64748b] flex items-center gap-2">
            <span className="text-emerald-500">✓</span>
            <span>{f}</span>
          </li>
        ))}
      </ul>
      <Link
        href={ctaHref}
        className={`mt-4 block text-center px-4 py-2.5 rounded-lg text-sm font-semibold transition ${
          highlighted
            ? "bg-emerald-600 text-white hover:bg-emerald-700 shadow-md shadow-emerald-600/20"
            : "bg-[#f1f5f9] text-[#334155] hover:bg-[#e2e8f0]"
        }`}
      >
        {cta}
      </Link>
    </div>
  )
}

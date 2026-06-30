import Link from "next/link"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-slate-50 text-white">
      {/* Header */}
      <header className="border-b border-white/5">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <span className="text-lg font-bold tracking-tight">F2F Manager</span>
          <div className="flex items-center gap-4">
            <Link href="/login" className="text-sm text-slate-500 hover:text-slate-900 transition">
              Se connecter
            </Link>
            <Link href="/login" className="text-sm px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 transition">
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
          <p className="text-lg text-slate-500 mt-6 max-w-2xl leading-relaxed">
            F2F Manager est la première plateforme qui combine gestion terrain,
            scoring qualité et pilotage financier pour les agences de collecte
            face-to-face et les ONG.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 mt-10">
            <Link href="/login" className="inline-flex items-center justify-center px-6 py-3 rounded-lg bg-blue-600 hover:bg-blue-500 font-medium transition">
              Démarrer gratuitement
            </Link>
            <a href="#fonctionnalites" className="inline-flex items-center justify-center px-6 py-3 rounded-lg border border-slate-200 hover:bg-slate-50 font-medium transition">
              Découvrir
            </a>
          </div>
        </div>
      </section>

      {/* Metrics */}
      <section className="border-y border-white/5 bg-white/[0.01]">
        <div className="max-w-6xl mx-auto px-6 py-10 grid grid-cols-2 sm:grid-cols-4 gap-8 text-center">
          <div><p className="text-2xl font-bold">260 €</p><p className="text-xs text-slate-400 mt-1">par adhésion</p></div>
          <div><p className="text-2xl font-bold">&lt; 12%</p><p className="text-xs text-slate-400 mt-1">attrition 1 mois</p></div>
          <div><p className="text-2xl font-bold">0.78</p><p className="text-xs text-slate-400 mt-1">score qualité</p></div>
          <div><p className="text-2xl font-bold">48h</p><p className="text-xs text-slate-400 mt-1">onboarding</p></div>
        </div>
      </section>

      {/* Features */}
      <section id="fonctionnalites" className="max-w-6xl mx-auto px-6 py-24">
        <h2 className="text-3xl font-bold text-center mb-4">Tout pour piloter le F2F</h2>
        <p className="text-slate-500 text-center max-w-xl mx-auto mb-12">Une plateforme qui remplace Excel, les emails et les outils disparates.</p>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            { icon: "🧠", title: "Quality Engine", desc: "Scoring 1/3/6/12 mois, détection attrition" },
            { icon: "📊", title: "Dashboard temps réel", desc: "KPIs financiers et performance" },
            { icon: "🎯", title: "Gestion campagnes", desc: "Multi-ONG, planification missions" },
            { icon: "💰", title: "Facturation auto", desc: "PDF, suivi paiements, marge" },
            { icon: "🔒", title: "RGPD natif", desc: "Hébergement FR, chiffrement, DPO" },
            { icon: "🏢", title: "Multi-tenant", desc: "Isolation données par organisation" },
          ].map((f) => (
            <div key={f.title} className="p-6 rounded-xl border border-slate-200 bg-white/[0.02]">
              <span className="text-2xl">{f.icon}</span>
              <h3 className="font-bold mt-3">{f.title}</h3>
              <p className="text-sm text-slate-500 mt-2">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section className="border-t border-white/5 bg-white/[0.01]">
        <div className="max-w-6xl mx-auto px-6 py-24 text-center">
          <h2 className="text-3xl font-bold mb-12">Tarification transparente</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { name: "Starter", price: "199", commission: "5", features: ["10 users", "2 campagnes", "Dashboard"] },
              { name: "Pro", price: "499", commission: "3", features: ["50 users", "10 campagnes", "Quality Engine", "Facturation", "API"], highlighted: true },
              { name: "Enterprise", price: "1 499", commission: "2", features: ["Illimité", "Multi-tenant", "IA prédictive", "SLA 99.9%"] },
            ].map((p) => (
              <div key={p.name} className={`p-6 rounded-xl border text-left ${p.highlighted ? "border-blue-500/50 bg-blue-500/5" : "border-slate-200 bg-white/[0.02]"}`}>
                {p.highlighted && <span className="text-xs bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded-full">Populaire</span>}
                <h3 className="text-lg font-bold mt-2">{p.name}</h3>
                <div className="mt-3"><span className="text-3xl font-bold">{p.price} €</span><span className="text-slate-500">/mois</span></div>
                <p className="text-sm text-slate-500 mt-1">+ {p.commission} €/adhésion</p>
                <ul className="mt-5 space-y-2 text-sm">
                  {p.features.map((f) => <li key={f} className="flex gap-2"><span className="text-green-400">✓</span><span className="text-slate-600">{f}</span></li>)}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-6xl mx-auto px-6 py-24 text-center">
        <h2 className="text-3xl font-bold">Prêt à transformer votre gestion F2F ?</h2>
        <p className="text-slate-500 mt-3">Démarrez en 48h. Aucune carte requise.</p>
        <Link href="/login" className="inline-flex mt-8 px-8 py-4 rounded-lg bg-blue-600 hover:bg-blue-500 text-lg font-medium transition">
          Commencer maintenant
        </Link>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5">
        <div className="max-w-6xl mx-auto px-6 py-10 grid grid-cols-1 sm:grid-cols-4 gap-8 text-sm">
          <div><p className="font-bold">F2F Manager</p><p className="text-slate-400 mt-2">La plateforme de référence pour le F2F fundraising.</p></div>
          <div><p className="font-medium text-slate-500 mb-3">Produit</p><ul className="space-y-2 text-slate-400"><li><a href="#fonctionnalites">Fonctionnalités</a></li><li><Link href="/login">Tarifs</Link></li></ul></div>
          <div><p className="font-medium text-slate-500 mb-3">Légal</p><ul className="space-y-2 text-slate-400"><li><Link href="/legal/mentions">Mentions légales</Link></li><li><Link href="/legal/privacy">Confidentialité</Link></li><li><Link href="/legal/cgu">CGU</Link></li></ul></div>
          <div><p className="font-medium text-slate-500 mb-3">Contact</p><ul className="space-y-2 text-slate-400"><li>contact@f2f-manager.fr</li><li>Paris, France 🇫🇷</li></ul></div>
        </div>
        <div className="border-t border-white/5 py-6 text-center text-xs text-slate-400">© 2027 F2F Manager. Tous droits réservés.</div>
      </footer>
    </div>
  )
}

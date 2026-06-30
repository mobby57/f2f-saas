export default function StrategiePage() {
  return (
    <div className="space-y-10 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Stratégie AO &amp; Business</h1>
        <p className="text-slate-500 mt-1">Positionnement, argumentaire et plan de conquête</p>
      </div>

      {/* Positionnement */}
      <Section title="🎯 Positionnement concurrentiel">
        <blockquote className="border-l-2 border-blue-500 pl-4 italic text-slate-600">
          Nous ne pilotons pas uniquement le volume d&apos;adhésions, mais leur qualité dans la durée.
        </blockquote>
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <DiffCard
            title="Concurrents classiques"
            items={[
              "Facturation au volume uniquement",
              "Pas de suivi post-signature",
              "Reporting Excel mensuel",
              "Aucune visibilité attrition",
            ]}
            negative
          />
          <DiffCard
            title="F2F Manager"
            items={[
              "Quality Engine intégré (1, 3, 6, 12 mois)",
              "Scoring attrition prédictif",
              "Dashboard temps réel",
              "Facturation transparente",
              "Pilotage marge/qualité unifié",
            ]}
          />
        </div>
      </Section>

      {/* Argumentaire AO */}
      <Section title="📄 Argumentaire AO (prêt à coller)">
        <div className="space-y-4 text-sm text-slate-600">
          <ArgBlock
            title="Phrase d'ouverture"
            content="Notre solution repose sur une exécution terrain maîtrisée, une conformité stricte RGPD, et un pilotage de la qualité des adhésions dans le temps, permettant d'assurer une performance durable et mesurable."
          />
          <ArgBlock
            title="Structure financière"
            content="260 € HT / adhésion validée • 230 € HT prestataire terrain • 30 € HT pilotage et coordination. Facturation simple, stable, lisible."
          />
          <ArgBlock
            title="Valeur ajoutée"
            content="La qualité des adhésions est suivie dans le temps via un dispositif interne de pilotage (1, 3, 6 et 12 mois), permettant une analyse fine de la performance et un meilleur alignement entre volume et durabilité."
          />
          <ArgBlock
            title="RSE"
            content="Réduction des adhésions non durables • Suivi qualité objectivé • Amélioration des conditions terrain via indicateurs • Transparence des performances."
          />
        </div>
      </Section>

      {/* Plan de conquête */}
      <Section title="🚀 Plan de conquête (6 mois)">
        <div className="space-y-4">
          <Phase phase="M1-M2" title="Fondations" items={[
            "Finaliser MVP (✅ fait)",
            "1er client pilote (Greenpeace / MSF)",
            "Valider le modèle 260/230/30",
            "Collecter données attrition réelles",
          ]} />
          <Phase phase="M3-M4" title="Traction" items={[
            "Déployer Quality Engine en production",
            "2-3 clients supplémentaires",
            "Lancer le modèle SaaS (Plan Pro)",
            "Première réponse AO avec plateforme comme argument",
          ]} />
          <Phase phase="M5-M6" title="Scale" items={[
            "Multi-tenant opérationnel",
            "5-10 clients actifs",
            "MRR > 5 000 €",
            "Embauche 1 commercial",
            "Préparer levée seed si pertinent",
          ]} />
        </div>
      </Section>

      {/* Stratégie AO */}
      <Section title="💰 Gagner les AO (méthode)">
        <div className="rounded-xl border border-slate-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50">
              <tr className="text-left text-slate-500">
                <th className="px-4 py-3">Critère AO</th>
                <th className="px-4 py-3">Réponse F2F Manager</th>
                <th className="px-4 py-3">Avantage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              <AORow criteria="Prix" response="260€/adhésion, tout inclus" advantage="Transparent, pas de surcoût caché" />
              <AORow criteria="Qualité" response="Quality Engine avec suivi 12 mois" advantage="Seul à proposer du scoring attrition" />
              <AORow criteria="RGPD" response="Hébergement FR, DPO, registre" advantage="Conformité native" />
              <AORow criteria="RSE" response="Indicateurs durabilité intégrés" advantage="Aligné valeurs ONG" />
              <AORow criteria="Reporting" response="Dashboard temps réel + exports" advantage="Zéro Excel, zéro délai" />
              <AORow criteria="Innovation" response="IA prédictive attrition" advantage="Différenciation technologique" />
              <AORow criteria="Réactivité" response="Plateforme live, pas de délai" advantage="Onboarding en 48h" />
            </tbody>
          </table>
        </div>
      </Section>

      {/* Vendre le logiciel */}
      <Section title="🧠 Double business model">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-5 rounded-xl border border-slate-200 bg-white/[0.02]">
            <h4 className="font-bold text-blue-400">1. Prestataire F2F</h4>
            <p className="text-sm text-slate-500 mt-2">
              Répondre aux AO, exécuter le terrain, facturer 260€/adhésion.
              Marge directe 30€/adhésion + qualité premium.
            </p>
            <p className="text-xs text-slate-400 mt-3">Revenu : 100 adhésions × 260€ = 26 000€/mois</p>
          </div>
          <div className="p-5 rounded-xl border border-slate-200 bg-white/[0.02]">
            <h4 className="font-bold text-green-400">2. Éditeur SaaS</h4>
            <p className="text-sm text-slate-500 mt-2">
              Vendre la plateforme à d&apos;autres agences F2F et directement aux ONG.
              Récurrent, scalable, valorisable.
            </p>
            <p className="text-xs text-slate-400 mt-3">Revenu : 10 clients × 800€ MRR = 8 000€/mois</p>
          </div>
        </div>
        <p className="text-sm text-slate-500 mt-4">
          <strong className="text-slate-800">Potentiel combiné :</strong> 34 000€/mois dès M6 (408 000€ ARR).
          Le SaaS crée une valeur patrimoniale (multiple 5-10x ARR à la revente).
        </p>
      </Section>
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold">{title}</h2>
      {children}
    </div>
  )
}

function DiffCard({ title, items, negative }: { title: string; items: string[]; negative?: boolean }) {
  return (
    <div className={`p-4 rounded-xl border ${negative ? "border-red-500/20 bg-red-500/5" : "border-green-500/20 bg-green-500/5"}`}>
      <h4 className="font-medium text-sm mb-2">{title}</h4>
      <ul className="space-y-1 text-xs">
        {items.map((item) => (
          <li key={item} className="flex items-start gap-1.5">
            <span className={negative ? "text-red-400" : "text-green-400"}>{negative ? "✗" : "✓"}</span>
            <span className="text-slate-600">{item}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function ArgBlock({ title, content }: { title: string; content: string }) {
  return (
    <div className="p-4 rounded-lg border border-white/5 bg-white/[0.02]">
      <p className="text-xs text-blue-400 font-medium uppercase tracking-wider">{title}</p>
      <p className="mt-2">{content}</p>
    </div>
  )
}

function Phase({ phase, title, items }: { phase: string; title: string; items: string[] }) {
  return (
    <div className="flex gap-4">
      <div className="shrink-0 w-16 text-center">
        <span className="px-2 py-1 rounded-md bg-blue-500/20 text-blue-400 text-xs font-mono">{phase}</span>
      </div>
      <div>
        <p className="font-medium">{title}</p>
        <ul className="mt-1 space-y-1 text-sm text-slate-500">
          {items.map((item) => <li key={item}>• {item}</li>)}
        </ul>
      </div>
    </div>
  )
}

function AORow({ criteria, response, advantage }: { criteria: string; response: string; advantage: string }) {
  return (
    <tr className="hover:bg-white/[0.02]">
      <td className="px-4 py-3 font-medium">{criteria}</td>
      <td className="px-4 py-3 text-slate-600">{response}</td>
      <td className="px-4 py-3 text-green-400 text-xs">{advantage}</td>
    </tr>
  )
}

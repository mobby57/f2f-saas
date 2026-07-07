export default function CGVPage() {
  return (
    <div className="min-h-screen bg-[#0b0f19] text-white">
      <div className="max-w-3xl mx-auto px-6 py-16">
        <h1 className="text-3xl font-bold mb-2">Conditions Générales de Vente</h1>
        <p className="text-sm text-gray-400 mb-8">Dernière mise à jour : juillet 2026</p>

        <div className="space-y-8 text-sm text-gray-300 leading-relaxed">
          <Section title="1. Objet">
            <p>
              Les présentes Conditions Générales de Vente (CGV) régissent les relations
              commerciales entre MS Conseils (SIREN 939 086 773, RCS Metz), ci-après
              « le Prestataire », éditeur de la plateforme F2F Manager, et toute entreprise
              souscrivant un abonnement à la plateforme, ci-après « le Client ».
            </p>
            <p className="mt-2">
              Le Client peut être une entreprise partenaire du réseau MS Conseil (agence de
              collecte) ou une association/fondation utilisatrice du portail client.
            </p>
          </Section>

          <Section title="2. Services fournis">
            <p>Le Prestataire fournit au Client l&apos;accès à la plateforme F2F Manager comprenant :</p>
            <ul className="list-disc pl-5 space-y-1 mt-2">
              <li>Gestion des campagnes de collecte face-à-face</li>
              <li>Enregistrement et suivi des adhésions</li>
              <li>Quality Engine : scoring qualité et prédiction d&apos;attrition</li>
              <li>Facturation automatique et génération de PDF</li>
              <li>Onboarding donateur automatisé (email + SMS)</li>
              <li>Portail client avec KPIs et rapports</li>
              <li>Exports de données (CSV, format iRaiser)</li>
              <li>Modules complémentaires selon le plan souscrit</li>
            </ul>
          </Section>

          <Section title="3. Plans et tarification">
            <p>L&apos;abonnement est proposé selon trois plans :</p>
            <div className="mt-3 rounded-lg border border-white/10 overflow-hidden">
              <table className="w-full text-xs">
                <thead className="bg-white/5">
                  <tr>
                    <th className="px-3 py-2 text-left">Plan</th>
                    <th className="px-3 py-2 text-left">Abonnement mensuel</th>
                    <th className="px-3 py-2 text-left">Commission / adhésion</th>
                    <th className="px-3 py-2 text-left">Utilisateurs</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  <tr><td className="px-3 py-2">Starter</td><td className="px-3 py-2">199 € HT</td><td className="px-3 py-2">5 €</td><td className="px-3 py-2">10 max</td></tr>
                  <tr><td className="px-3 py-2">Pro</td><td className="px-3 py-2">499 € HT</td><td className="px-3 py-2">3 €</td><td className="px-3 py-2">50 max</td></tr>
                  <tr><td className="px-3 py-2">Enterprise</td><td className="px-3 py-2">1 499 € HT</td><td className="px-3 py-2">2 €</td><td className="px-3 py-2">Illimité</td></tr>
                </tbody>
              </table>
            </div>
            <p className="mt-3">
              Des modules complémentaires sont disponibles (Quality Engine Pro, Facturation
              automatique, App Terrain, Analytics IA, Intégrations CRM) aux tarifs indiqués
              dans la grille tarifaire en vigueur au moment de la souscription.
            </p>
          </Section>

          <Section title="4. Commissions sur adhésions">
            <p>
              En complément de l&apos;abonnement mensuel, une commission par adhésion traitée
              dans la plateforme est facturée au Client selon son plan. Cette commission
              est due pour chaque adhésion saisie et validée dans F2F Manager, quel que
              soit le résultat ultérieur (maintien ou annulation).
            </p>
          </Section>

          <Section title="5. Facturation et paiement">
            <p><strong>Facturation :</strong> Mensuelle, à terme échu.</p>
            <p className="mt-1"><strong>Composition :</strong> Abonnement fixe + commission × nombre d&apos;adhésions du mois + modules optionnels.</p>
            <p className="mt-1"><strong>Délai de paiement :</strong> 30 jours date de facture.</p>
            <p className="mt-1"><strong>Moyen de paiement :</strong> Virement bancaire ou prélèvement SEPA (avec mandat).</p>
            <p className="mt-1"><strong>Pénalités de retard :</strong> En cas de retard de paiement, des pénalités de
              retard sont dues au taux de 3 fois le taux d&apos;intérêt légal, sans mise en demeure
              préalable. Une indemnité forfaitaire de 40 € pour frais de recouvrement est
              également due (art. L.441-10 et D.441-5 du Code de commerce).</p>
            <p className="mt-1"><strong>TVA :</strong> Tous les prix sont exprimés hors taxes. La TVA applicable est celle en vigueur au jour de la facturation (20 %).</p>
          </Section>

          <Section title="6. Durée et renouvellement">
            <p>
              L&apos;abonnement est souscrit pour une durée initiale de 12 mois à compter de
              la date d&apos;activation du compte. Il est renouvelé tacitement par périodes
              successives de 12 mois, sauf dénonciation par l&apos;une ou l&apos;autre des parties
              avec un préavis de 3 mois avant l&apos;échéance.
            </p>
          </Section>

          <Section title="7. Révision tarifaire">
            <p>
              Le Prestataire se réserve le droit de réviser ses tarifs une fois par an.
              Toute modification tarifaire est communiquée au Client avec un préavis de
              90 jours. Si le Client refuse la modification, il peut résilier le contrat
              sans pénalité avant l&apos;entrée en vigueur des nouveaux tarifs.
            </p>
            <p className="mt-2">
              L&apos;abonnement peut être indexé annuellement sur l&apos;Indice des Prix à la
              Consommation (IPC), dans la limite de 3 % par an, sans que cette indexation
              ne constitue une modification tarifaire nécessitant notification.
            </p>
          </Section>

          <Section title="8. Obligations du Prestataire">
            <ul className="list-disc pl-5 space-y-1">
              <li>Fournir l&apos;accès à la plateforme dans les conditions de disponibilité définies (SLA)</li>
              <li>Assurer la maintenance corrective et évolutive de la plateforme</li>
              <li>Garantir la sécurité et la confidentialité des données hébergées</li>
              <li>Communiquer les maintenances planifiées avec un préavis de 48h</li>
              <li>Fournir un support technique selon le plan souscrit</li>
              <li>Se conformer au RGPD en tant que sous-traitant des données</li>
            </ul>
          </Section>

          <Section title="9. Obligations du Client">
            <ul className="list-disc pl-5 space-y-1">
              <li>Payer les factures dans les délais convenus</li>
              <li>Fournir des informations exactes lors de la création du compte</li>
              <li>Utiliser la plateforme conformément à sa destination et aux CGU</li>
              <li>Assurer la confidentialité des identifiants de ses utilisateurs</li>
              <li>Se conformer au RGPD en tant que responsable de traitement des données donateurs</li>
              <li>Respecter la réglementation applicable à la collecte de fonds</li>
              <li>Informer le Prestataire de tout incident de sécurité constaté sous 48h</li>
            </ul>
          </Section>

          <Section title="10. Niveaux de service (SLA)">
            <div className="mt-2 rounded-lg border border-white/10 overflow-hidden">
              <table className="w-full text-xs">
                <thead className="bg-white/5">
                  <tr>
                    <th className="px-3 py-2 text-left">Plan</th>
                    <th className="px-3 py-2 text-left">Disponibilité</th>
                    <th className="px-3 py-2 text-left">Support</th>
                    <th className="px-3 py-2 text-left">Temps de réponse</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  <tr><td className="px-3 py-2">Starter</td><td className="px-3 py-2">99 %</td><td className="px-3 py-2">Email (J+1)</td><td className="px-3 py-2">48h</td></tr>
                  <tr><td className="px-3 py-2">Pro</td><td className="px-3 py-2">99,5 %</td><td className="px-3 py-2">Email + Chat</td><td className="px-3 py-2">24h</td></tr>
                  <tr><td className="px-3 py-2">Enterprise</td><td className="px-3 py-2">99,9 %</td><td className="px-3 py-2">Email + Chat + Tél</td><td className="px-3 py-2">4h (critique)</td></tr>
                </tbody>
              </table>
            </div>
            <p className="mt-2">
              En cas de non-respect du SLA sur un mois civil, le Client bénéficie d&apos;un avoir
              calculé au prorata de l&apos;indisponibilité constatée, plafonné à 30 % de l&apos;abonnement
              mensuel.
            </p>
          </Section>

          <Section title="11. Propriété intellectuelle">
            <p>
              La plateforme F2F Manager, son code source, ses algorithmes (dont le Quality
              Engine), ses interfaces, sa documentation et ses bases de données sont la
              propriété exclusive de MS Conseils.
            </p>
            <p className="mt-2">
              Le Client dispose d&apos;un droit d&apos;utilisation non exclusif, non cessible et non
              transférable, limité à la durée du contrat et aux fonctionnalités de son plan.
            </p>
            <p className="mt-2">
              Toute reproduction, modification, décompilation ou ingénierie inverse de la
              plateforme est interdite.
            </p>
          </Section>

          <Section title="12. Données et réversibilité">
            <p>
              Le Client reste propriétaire de ses données. En cas de fin de contrat
              (quelle qu&apos;en soit la cause) :
            </p>
            <ul className="list-disc pl-5 space-y-1 mt-2">
              <li>Le Client dispose de 30 jours pour exporter ses données (CSV/JSON)</li>
              <li>Le Prestataire fournit une assistance raisonnable à l&apos;export</li>
              <li>Au-delà de 30 jours, les données sont archivées puis supprimées sous 90 jours</li>
              <li>Les données agrégées et anonymisées (benchmarks réseau) restent propriété du Prestataire</li>
            </ul>
          </Section>

          <Section title="13. Confidentialité">
            <p>
              Chaque partie s&apos;engage à ne pas divulguer les informations confidentielles
              de l&apos;autre partie dont elle aurait eu connaissance dans le cadre du contrat.
              Cette obligation s&apos;applique pendant la durée du contrat et 3 ans après son terme.
            </p>
            <p className="mt-2">
              Sont notamment confidentielles : les conditions tarifaires particulières,
              les données d&apos;utilisation, les résultats des campagnes, et toute information
              désignée comme telle par la partie émettrice.
            </p>
          </Section>

          <Section title="14. Limitation de responsabilité">
            <p>
              La responsabilité du Prestataire est limitée aux dommages directs et prévisibles
              résultant d&apos;un manquement prouvé à ses obligations contractuelles.
            </p>
            <ul className="list-disc pl-5 space-y-1 mt-2">
              <li><strong>Plafond :</strong> La responsabilité totale du Prestataire est plafonnée au montant
                des sommes versées par le Client au cours des 12 derniers mois.</li>
              <li><strong>Exclusions :</strong> Le Prestataire n&apos;est pas responsable des dommages indirects
                (perte de chiffre d&apos;affaires, perte de données non sauvegardées, atteinte à
                l&apos;image).</li>
              <li><strong>Force majeure :</strong> Le Prestataire n&apos;est pas responsable en cas de force majeure
                (catastrophe naturelle, panne réseau généralisée, décision administrative).</li>
            </ul>
          </Section>

          <Section title="15. Résiliation">
            <p><strong>Résiliation à l&apos;échéance :</strong> Avec préavis de 3 mois avant la date anniversaire.</p>
            <p className="mt-1"><strong>Résiliation anticipée par le Client :</strong> Possible à tout moment moyennant
              le paiement des sommes restant dues jusqu&apos;à l&apos;échéance en cours.</p>
            <p className="mt-1"><strong>Résiliation pour faute :</strong> En cas de manquement grave non remédié sous
              30 jours après mise en demeure par lettre recommandée.</p>
            <p className="mt-1"><strong>Résiliation immédiate :</strong> En cas de fraude, impayé de plus de 60 jours,
              ou violation manifeste des CGU portant atteinte à la sécurité de la plateforme.</p>
          </Section>

          <Section title="16. Protection des données personnelles">
            <p>
              Le traitement des données personnelles est régi par la Politique de
              confidentialité accessible sur la plateforme et par le Data Processing
              Agreement (DPA) annexé au contrat.
            </p>
            <p className="mt-2">
              Le Prestataire agit en qualité de sous-traitant au sens de l&apos;article 28 du
              RGPD pour les données des donateurs. Le Client est responsable de traitement.
            </p>
          </Section>

          <Section title="17. Médiation">
            <p>
              En cas de litige, les parties s&apos;engagent à rechercher une solution amiable
              avant toute action judiciaire. La médiation est confiée au Centre de Médiation
              et d&apos;Arbitrage de Paris (CMAP) ou à tout autre médiateur agréé choisi d&apos;un
              commun accord.
            </p>
          </Section>

          <Section title="18. Droit applicable et juridiction">
            <p>
              Les présentes CGV sont régies par le droit français. En cas de litige non
              résolu par la médiation, les tribunaux de commerce de Paris sont seuls compétents.
            </p>
          </Section>

          <Section title="19. Acceptation">
            <p>
              La souscription à un plan F2F Manager implique l&apos;acceptation sans réserve
              des présentes CGV. Le Client reconnaît en avoir pris connaissance préalablement
              à la signature du contrat.
            </p>
          </Section>
        </div>
      </div>
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="text-lg font-bold text-white mb-3">{title}</h2>
      <div>{children}</div>
    </div>
  )
}

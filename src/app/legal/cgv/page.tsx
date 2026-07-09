export default function CGVPage() {
  return (
    <div className="min-h-screen bg-[#f8fafc] text-[#0f172a]">
      <div className="max-w-3xl mx-auto px-6 py-16">
        <h1 className="text-3xl font-bold mb-2">Conditions Générales de Vente</h1>
        <p className="text-sm text-[#64748b] mb-8">Dernière mise à jour : juillet 2026</p>

        <div className="space-y-8 text-sm text-[#334155] leading-relaxed">
          <Section title="1. Objet">
            <p>
              Les présentes Conditions Générales de Vente (CGV) régissent les relations
              commerciales entre MS Conseils (SIREN 939 086 773, RCS Metz), ci-après
              « le Prestataire », opérant sous la marque F2F Manager, et toute entité
              souscrivant aux services de la plateforme, ci-après « le Client ».
            </p>
            <p className="mt-2">
              MS Conseils opère en tant qu&apos;orchestrateur d&apos;un réseau de collecte face-à-face
              responsable. À ce titre, le Prestataire :
            </p>
            <ul className="list-disc pl-5 space-y-1 mt-2">
              <li>Contractualise avec les associations et fondations (« ONG Clientes ») pour la réalisation de campagnes de collecte de donateurs réguliers</li>
              <li>Sous-traite l&apos;exécution terrain à des entreprises partenaires indépendantes (« Partenaires »), sélectionnées, accompagnées et labellisées</li>
              <li>Fournit la plateforme technologique F2F Manager comme outil de pilotage, de qualité et de transparence</li>
            </ul>
            <p className="mt-2">
              Le Client peut être :
            </p>
            <ul className="list-disc pl-5 space-y-1 mt-1">
              <li><strong>Une ONG Cliente</strong> — association ou fondation souhaitant externaliser tout ou partie de sa collecte face-à-face</li>
              <li><strong>Un Partenaire du réseau</strong> — PME de collecte intégrée au réseau MS Conseils, soumise à certification</li>
            </ul>
          </Section>

          <Section title="2. Services fournis">
            <p className="font-semibold text-[#0f172a]">2.1 Services aux ONG Clientes</p>
            <ul className="list-disc pl-5 space-y-1 mt-2">
              <li>Gestion complète des campagnes de collecte face-à-face (planification, exécution, suivi)</li>
              <li>Sélection et attribution des Partenaires terrain adaptés (zone, capacité, niveau de certification)</li>
              <li>Quality Engine : scoring qualité des adhésions, prédiction d&apos;attrition, taux de survie M1/M3/M6/M12</li>
              <li>Reporting temps réel via portail client dédié (KPIs, adhésions, qualité, audit trail)</li>
              <li>Facturation centralisée — un seul interlocuteur contractuel</li>
              <li>Exports de données (CSV, JSON, format iRaiser)</li>
              <li>Garantie de qualité via le système de certification des Partenaires</li>
              <li>Conformité RGPD intégrée (DPA, audit trail, droit des personnes)</li>
            </ul>

            <p className="font-semibold text-[#0f172a] mt-4">2.2 Services aux Partenaires du réseau</p>
            <ul className="list-disc pl-5 space-y-1 mt-2">
              <li>Accès à la plateforme F2F Manager (gestion terrain, adhésions, missions, équipes)</li>
              <li>Attribution de contrats ONG selon la certification et la capacité</li>
              <li>Accompagnement structuré (formation, outils, méthodologie) — plan d&apos;onboarding en 12 étapes</li>
              <li>Certification qualité mesurable (Bronze → Silver → Gold → Platinum)</li>
              <li>Facturation automatique et rétrocession</li>
              <li>Application terrain PWA pour les collecteurs (mode offline)</li>
              <li>Onboarding donateur automatisé (email + SMS)</li>
              <li>Modules complémentaires selon le plan souscrit</li>
            </ul>
          </Section>

          <Section title="3. Plans et tarification">
            <p className="font-semibold text-[#0f172a]">3.1 Tarification ONG Clientes</p>
            <p className="mt-1">
              La rémunération du Prestataire pour les ONG Clientes repose sur un prix
              par adhésion livrée et validée :
            </p>
            <div className="mt-3 rounded-lg border border-[#e2e8f0] overflow-hidden">
              <table className="w-full text-xs">
                <tbody className="divide-y divide-[#e2e8f0]">
                  <tr><td className="px-3 py-2 font-semibold text-[#0f172a] w-1/3">Prix par adhésion</td><td className="px-3 py-2">260 € HT (tarif standard, négociable selon volume)</td></tr>
                  <tr><td className="px-3 py-2 font-semibold text-[#0f172a]">Inclus</td><td className="px-3 py-2">Collecte terrain + plateforme + qualité + reporting + RGPD</td></tr>
                  <tr><td className="px-3 py-2 font-semibold text-[#0f172a]">Bonus qualité</td><td className="px-3 py-2">Prime versée à l&apos;ONG si taux de survie M6 &gt; 75 % (montant contractuel)</td></tr>
                  <tr><td className="px-3 py-2 font-semibold text-[#0f172a]">Accès portail</td><td className="px-3 py-2">Inclus sans surcoût (KPIs, qualité, exports, audit)</td></tr>
                </tbody>
              </table>
            </div>

            <p className="font-semibold text-[#0f172a] mt-6">3.2 Tarification Partenaires (abonnement plateforme)</p>
            <p className="mt-1">L&apos;abonnement à la plateforme est proposé selon trois plans :</p>
            <div className="mt-3 rounded-lg border border-[#e2e8f0] overflow-hidden">
              <table className="w-full text-xs">
                <thead className="bg-[#f1f5f9]">
                  <tr>
                    <th className="px-3 py-2 text-left">Plan</th>
                    <th className="px-3 py-2 text-left">Abonnement mensuel</th>
                    <th className="px-3 py-2 text-left">Commission / adhésion</th>
                    <th className="px-3 py-2 text-left">Utilisateurs</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e2e8f0]">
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

            <p className="font-semibold text-[#0f172a] mt-6">3.3 Rétrocession terrain</p>
            <p className="mt-1">
              Pour chaque adhésion validée réalisée par un Partenaire dans le cadre d&apos;un contrat
              ONG, le Prestataire rétrocède au Partenaire un montant défini contractuellement
              (tarif standard : 230 € HT par adhésion). La marge du Prestataire (tarif standard :
              30 € par adhésion) couvre l&apos;orchestration, la plateforme, le contrôle qualité et
              l&apos;accompagnement.
            </p>
          </Section>

          <Section title="4. Commissions et rétrocessions">
            <p className="font-semibold text-[#0f172a]">4.1 Commission plateforme (Partenaires)</p>
            <p className="mt-1">
              En complément de l&apos;abonnement mensuel, une commission par adhésion traitée
              dans la plateforme est facturée au Partenaire selon son plan. Cette commission
              est due pour chaque adhésion saisie et validée dans F2F Manager, quel que
              soit le résultat ultérieur (maintien ou annulation).
            </p>

            <p className="font-semibold text-[#0f172a] mt-4">4.2 Rétrocession terrain (Partenaires)</p>
            <p className="mt-1">
              Pour chaque adhésion validée, le Prestataire verse au Partenaire la rétrocession
              définie dans la convention de partenariat. Le versement est effectué mensuellement,
              sur la base des adhésions validées du mois écoulé.
            </p>

            <p className="font-semibold text-[#0f172a] mt-4">4.3 Bonus / Malus qualité</p>
            <p className="mt-1">
              Un système de bonus et malus basé sur les taux de survie mesurés s&apos;applique :
            </p>
            <div className="mt-2 rounded-lg border border-[#e2e8f0] overflow-hidden">
              <table className="w-full text-xs">
                <thead className="bg-[#f1f5f9]">
                  <tr>
                    <th className="px-3 py-2 text-left">Type</th>
                    <th className="px-3 py-2 text-left">Condition</th>
                    <th className="px-3 py-2 text-left">Montant</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e2e8f0]">
                  <tr><td className="px-3 py-2 text-emerald-400">Bonus M3</td><td className="px-3 py-2">Survie M3 &gt; 80 %</td><td className="px-3 py-2">+5 € / adhésion éligible</td></tr>
                  <tr><td className="px-3 py-2 text-emerald-400">Bonus M6</td><td className="px-3 py-2">Survie M6 &gt; 70 %</td><td className="px-3 py-2">+8 € / adhésion éligible</td></tr>
                  <tr><td className="px-3 py-2 text-emerald-400">Bonus M12</td><td className="px-3 py-2">Survie M12 &gt; 60 %</td><td className="px-3 py-2">+12 € / adhésion éligible</td></tr>
                  <tr><td className="px-3 py-2 text-red-400">Malus M1</td><td className="px-3 py-2">Survie M1 &lt; 85 %</td><td className="px-3 py-2">−10 € / adhésion en excès</td></tr>
                  <tr><td className="px-3 py-2 text-red-400">Malus M3</td><td className="px-3 py-2">Survie M3 &lt; 65 %</td><td className="px-3 py-2">−15 € / adhésion en excès</td></tr>
                </tbody>
              </table>
            </div>
            <p className="mt-2">
              Les bonus et malus sont calculés automatiquement par le Quality Engine et
              intégrés à la facturation mensuelle. Ils sont contestables sous 15 jours
              à compter de leur notification.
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
            <p className="font-semibold text-[#0f172a]">8.1 Envers les ONG Clientes</p>
            <ul className="list-disc pl-5 space-y-1 mt-2">
              <li>Assurer la réalisation des campagnes de collecte selon les objectifs contractuels (volume, zones, calendrier)</li>
              <li>Sélectionner et superviser les Partenaires affectés aux campagnes</li>
              <li>Garantir un niveau de qualité mesurable via le Quality Engine (scoring, survie, attrition)</li>
              <li>Fournir l&apos;accès au portail client avec reporting temps réel</li>
              <li>Assurer la conformité RGPD de l&apos;ensemble de la chaîne (DPA, audit trail)</li>
              <li>Communiquer les résultats de manière transparente, y compris les performances négatives</li>
              <li>Remplacer un Partenaire défaillant dans un délai raisonnable</li>
              <li>Appliquer le système de bonus/malus de manière objective et vérifiable</li>
            </ul>

            <p className="font-semibold text-[#0f172a] mt-4">8.2 Envers les Partenaires</p>
            <ul className="list-disc pl-5 space-y-1 mt-2">
              <li>Fournir l&apos;accès à la plateforme dans les conditions de disponibilité définies (SLA)</li>
              <li>Assurer la maintenance corrective et évolutive de la plateforme</li>
              <li>Attribuer des contrats en fonction de la certification et de la capacité du Partenaire</li>
              <li>Fournir un accompagnement structuré (onboarding, formation, mentorat)</li>
              <li>Rétrocéder les montants dus dans les délais contractuels</li>
              <li>Évaluer la certification de manière objective et transparente, sur la base de données mesurables</li>
              <li>Communiquer les maintenances planifiées avec un préavis de 48h</li>
              <li>Fournir un support technique selon le plan souscrit</li>
            </ul>
          </Section>

          <Section title="9. Obligations du Client">
            <p className="font-semibold text-[#0f172a]">9.1 Obligations communes</p>
            <ul className="list-disc pl-5 space-y-1 mt-2">
              <li>Payer les factures dans les délais convenus</li>
              <li>Fournir des informations exactes lors de la création du compte</li>
              <li>Assurer la confidentialité des identifiants de ses utilisateurs</li>
              <li>Informer le Prestataire de tout incident de sécurité constaté sous 48h</li>
              <li>Respecter la réglementation applicable (collecte de fonds, RGPD, droit du travail)</li>
            </ul>

            <p className="font-semibold text-[#0f172a] mt-4">9.2 Obligations spécifiques des ONG Clientes</p>
            <ul className="list-disc pl-5 space-y-1 mt-2">
              <li>Se conformer au RGPD en tant que responsable de traitement des données donateurs</li>
              <li>Fournir les informations nécessaires à la bonne exécution des campagnes (cahier des charges, charte, contraintes spécifiques)</li>
              <li>Notifier les changements de stratégie impactant les campagnes en cours dans un délai raisonnable</li>
              <li>Valider ou contester les adhésions dans un délai de 15 jours</li>
            </ul>

            <p className="font-semibold text-[#0f172a] mt-4">9.3 Obligations spécifiques des Partenaires</p>
            <ul className="list-disc pl-5 space-y-1 mt-2">
              <li>Utiliser exclusivement la plateforme F2F Manager pour la saisie des adhésions</li>
              <li>Respecter les standards qualité définis dans la convention de partenariat</li>
              <li>Se soumettre aux évaluations de certification et au scoring qualité</li>
              <li>Former ses collecteurs à l&apos;utilisation des outils et au respect du RGPD</li>
              <li>Ne pas démarcher directement les ONG Clientes du réseau sans accord du Prestataire</li>
              <li>Respecter les zones géographiques et volumes attribués pour chaque contrat</li>
              <li>Signaler tout incident terrain (plainte, agression, fraude) sous 24h</li>
              <li>Maintenir une assurance RC Professionnelle couvrant l&apos;activité de collecte</li>
            </ul>
          </Section>

          <Section title="10. Niveaux de service (SLA)">
            <div className="mt-2 rounded-lg border border-[#e2e8f0] overflow-hidden">
              <table className="w-full text-xs">
                <thead className="bg-[#f1f5f9]">
                  <tr>
                    <th className="px-3 py-2 text-left">Plan</th>
                    <th className="px-3 py-2 text-left">Disponibilité</th>
                    <th className="px-3 py-2 text-left">Support</th>
                    <th className="px-3 py-2 text-left">Temps de réponse</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e2e8f0]">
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
            <p className="font-semibold text-[#0f172a]">15.1 Résiliation d&apos;un contrat ONG</p>
            <p className="mt-1"><strong>À l&apos;échéance :</strong> Avec préavis de 3 mois avant la date de fin du contrat.</p>
            <p className="mt-1"><strong>Anticipée par l&apos;ONG :</strong> Possible à tout moment moyennant un préavis de
              60 jours. Les adhésions déjà validées restent dues.</p>
            <p className="mt-1"><strong>Pour faute :</strong> En cas de manquement grave non remédié sous 30 jours
              après mise en demeure par lettre recommandée.</p>

            <p className="font-semibold text-[#0f172a] mt-4">15.2 Résiliation d&apos;un abonnement Partenaire</p>
            <p className="mt-1"><strong>À l&apos;échéance :</strong> Avec préavis de 3 mois avant la date anniversaire.</p>
            <p className="mt-1"><strong>Anticipée par le Partenaire :</strong> Possible à tout moment moyennant le
              paiement des sommes restant dues jusqu&apos;à l&apos;échéance en cours.</p>
            <p className="mt-1"><strong>Résiliation pour faute :</strong> En cas de manquement grave non remédié sous
              30 jours après mise en demeure par lettre recommandée.</p>
            <p className="mt-1"><strong>Résiliation immédiate :</strong> En cas de fraude, impayé de plus de 60 jours,
              violation manifeste des CGU portant atteinte à la sécurité, ou comportement
              portant atteinte à l&apos;image du réseau.</p>

            <p className="font-semibold text-[#0f172a] mt-4">15.3 Exclusion du réseau (Partenaires)</p>
            <p className="mt-1">
              Indépendamment de la résiliation de l&apos;abonnement, le Prestataire peut
              exclure un Partenaire du réseau (suspension puis retrait des contrats) dans
              les cas suivants :
            </p>
            <ul className="list-disc pl-5 space-y-1 mt-1">
              <li>Certification descendue sous Bronze pendant 3 mois consécutifs</li>
              <li>Taux de survie M3 inférieur à 60 % sur 2 mois consécutifs</li>
              <li>Fraude avérée (fausses adhésions, falsification de données)</li>
              <li>Non-conformité RGPD grave (fuite de données, non-coopération)</li>
              <li>Plaintes répétées de donateurs ou d&apos;ONG (≥ 3 en 30 jours)</li>
              <li>Refus de se soumettre à un audit qualité ou de sécurité</li>
            </ul>
            <p className="mt-2">
              L&apos;exclusion est notifiée par écrit avec un préavis de 15 jours (sauf urgence :
              effet immédiat). Le Partenaire exclu conserve le droit d&apos;accès à ses données
              pendant 30 jours pour export.
            </p>
          </Section>

          <Section title="16. Certification et label qualité">
            <p>
              Le Prestataire opère un système de certification des Partenaires basé sur
              des indicateurs objectifs et mesurables :
            </p>
            <div className="mt-3 rounded-lg border border-[#e2e8f0] overflow-hidden">
              <table className="w-full text-xs">
                <thead className="bg-[#f1f5f9]">
                  <tr>
                    <th className="px-3 py-2 text-left">Niveau</th>
                    <th className="px-3 py-2 text-left">Critères principaux</th>
                    <th className="px-3 py-2 text-left">Avantages</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e2e8f0]">
                  <tr><td className="px-3 py-2">🥉 Bronze</td><td className="px-3 py-2">Survie M3 ≥ 70 %, Audit ≥ 60, Conformité ≥ 80 %</td><td className="px-3 py-2">Accès aux contrats standards</td></tr>
                  <tr><td className="px-3 py-2">🥈 Silver</td><td className="px-3 py-2">Survie M3 ≥ 78 %, M6 ≥ 65 %, Audit ≥ 70</td><td className="px-3 py-2">Priorité attribution + volume élargi</td></tr>
                  <tr><td className="px-3 py-2">🥇 Gold</td><td className="px-3 py-2">Survie M6 ≥ 75 %, M12 ≥ 60 %, Audit ≥ 80</td><td className="px-3 py-2">Contrats premium + bonus majorés</td></tr>
                  <tr><td className="px-3 py-2">💎 Platinum</td><td className="px-3 py-2">Survie M12 ≥ 70 %, Audit ≥ 90, 12+ mois d&apos;ancienneté</td><td className="px-3 py-2">Priorité absolue + vitrine publique</td></tr>
                </tbody>
              </table>
            </div>
            <p className="mt-3">
              La certification est évaluée automatiquement par le Quality Engine sur la base
              des données réelles de la plateforme. Elle est valide 12 mois et réévaluée
              mensuellement. Le Partenaire est notifié de toute montée ou descente de niveau.
            </p>
            <p className="mt-2">
              Le label est affiché sur la page publique du réseau. Le Partenaire autorise
              le Prestataire à mentionner son nom et son niveau de certification à des fins
              de transparence envers les ONG Clientes.
            </p>
            <p className="mt-2">
              En cas de contestation d&apos;une évaluation, le Partenaire dispose d&apos;un délai de
              15 jours pour demander une réévaluation motivée. Le Prestataire fournit les
              données détaillées ayant conduit au score et traite la demande sous 10 jours ouvrés.
            </p>
          </Section>

          <Section title="17. Protection des données personnelles">
            <p>
              Le traitement des données personnelles est régi par la Politique de
              confidentialité accessible sur la plateforme et par le Data Processing
              Agreement (DPA) annexé au contrat.
            </p>
            <p className="mt-2">
              Le Prestataire agit en qualité de sous-traitant au sens de l&apos;article 28 du
              RGPD pour les données des donateurs. L&apos;ONG Cliente est responsable de traitement.
              Les Partenaires sont sous-traitants ultérieurs, encadrés par un DPA miroir.
            </p>
            <p className="mt-2">
              L&apos;architecture multi-tenant de la plateforme garantit l&apos;isolation stricte des
              données entre Partenaires. Chaque Partenaire n&apos;accède qu&apos;aux données des
              adhésions qu&apos;il a lui-même collectées.
            </p>
          </Section>

          <Section title="18. Médiation">
            <p>
              En cas de litige, les parties s&apos;engagent à rechercher une solution amiable
              avant toute action judiciaire. La médiation est confiée au Centre de Médiation
              et d&apos;Arbitrage de Paris (CMAP) ou à tout autre médiateur agréé choisi d&apos;un
              commun accord.
            </p>
          </Section>

          <Section title="19. Droit applicable et juridiction">
            <p>
              Les présentes CGV sont régies par le droit français. En cas de litige non
              résolu par la médiation, les tribunaux de commerce de Paris sont seuls compétents.
            </p>
          </Section>

          <Section title="20. Acceptation">
            <p>
              La souscription à un plan F2F Manager ou la signature d&apos;un contrat de collecte
              implique l&apos;acceptation sans réserve des présentes CGV. Le Client reconnaît en
              avoir pris connaissance préalablement à la signature du contrat.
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
      <h2 className="text-lg font-bold text-[#0f172a] mb-3">{title}</h2>
      <div>{children}</div>
    </div>
  )
}

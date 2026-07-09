export default function CGUPage() {
  return (
    <div className="min-h-screen bg-[#f8fafc] text-[#0f172a]">
      <div className="max-w-3xl mx-auto px-6 py-16">
        <h1 className="text-3xl font-bold mb-2">Conditions Générales d&apos;Utilisation</h1>
        <p className="text-sm text-[#64748b] mb-8">Dernière mise à jour : juillet 2026</p>

        <div className="space-y-8 text-sm text-[#334155] leading-relaxed">
          <Section title="1. Objet">
            <p>
              Les présentes Conditions Générales d&apos;Utilisation (CGU) régissent
              l&apos;accès et l&apos;utilisation de la plateforme F2F Manager, éditée
              par MS Conseils (SIREN 939 086 773, RCS Metz), dont le siège est
              situé au 11 Rue du Pigeonnier, 57070 Metz.
            </p>
            <p className="mt-2">
              F2F Manager est la plateforme technologique d&apos;un réseau orchestré de
              collecte face-à-face. Elle sert de socle commun aux associations (ONG),
              aux entreprises partenaires de collecte (PME du réseau) et à MS Conseils
              en tant qu&apos;orchestrateur.
            </p>
          </Section>

          <Section title="2. Définitions">
            <ul className="list-disc pl-5 space-y-1">
              <li><strong>Plateforme :</strong> L&apos;application web F2F Manager accessible à l&apos;adresse indiquée lors de la souscription</li>
              <li><strong>Orchestrateur :</strong> MS Conseils, qui contractualise avec les ONG, sélectionne les Partenaires et pilote la qualité</li>
              <li><strong>ONG Cliente :</strong> Association ou fondation ayant signé un contrat de collecte avec MS Conseils</li>
              <li><strong>Partenaire :</strong> PME de collecte intégrée au réseau MS Conseils, labellisée et certifiée</li>
              <li><strong>Utilisateur :</strong> Toute personne physique disposant d&apos;un compte sur la Plateforme</li>
              <li><strong>Collecteur :</strong> Utilisateur de rôle FIELD, salarié d&apos;un Partenaire, qui réalise la collecte terrain</li>
              <li><strong>Donateur :</strong> Personne physique signataire d&apos;un mandat de prélèvement SEPA lors d&apos;une campagne</li>
              <li><strong>Label :</strong> Certification qualité (Bronze, Silver, Gold, Platinum) délivrée automatiquement par le Quality Engine</li>
            </ul>
          </Section>

          <Section title="3. Accès à la plateforme">
            <p className="font-semibold text-[#0f172a]">3.1 Création de compte</p>
            <p className="mt-1">
              L&apos;accès à la Plateforme est réservé aux Utilisateurs disposant d&apos;un compte.
              Les comptes sont créés :
            </p>
            <ul className="list-disc pl-5 space-y-1 mt-1">
              <li>Par MS Conseils pour les administrateurs et les ONG Clientes</li>
              <li>Par le Manager du Partenaire pour les collecteurs de son équipe</li>
              <li>Automatiquement lors de l&apos;approbation d&apos;une candidature Partenaire</li>
            </ul>

            <p className="font-semibold text-[#0f172a] mt-4">3.2 Rôles et permissions</p>
            <div className="mt-2 rounded-lg border border-[#e2e8f0] overflow-hidden">
              <table className="w-full text-xs">
                <thead className="bg-[#f1f5f9]">
                  <tr>
                    <th className="px-3 py-2 text-left">Rôle</th>
                    <th className="px-3 py-2 text-left">Attribué à</th>
                    <th className="px-3 py-2 text-left">Périmètre</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  <tr><td className="px-3 py-2">ADMIN</td><td className="px-3 py-2">MS Conseils (orchestrateur)</td><td className="px-3 py-2">Accès global : contrats, réseau, qualité, facturation, certification</td></tr>
                  <tr><td className="px-3 py-2">MANAGER</td><td className="px-3 py-2">Responsable du Partenaire</td><td className="px-3 py-2">Son organisation : équipes, missions, adhésions, performance</td></tr>
                  <tr><td className="px-3 py-2">FIELD</td><td className="px-3 py-2">Collecteur terrain</td><td className="px-3 py-2">Ses missions, ses adhésions, son planning</td></tr>
                  <tr><td className="px-3 py-2">CLIENT</td><td className="px-3 py-2">ONG Cliente</td><td className="px-3 py-2">Portail client : KPIs, qualité, rapports, exports, audit trail</td></tr>
                </tbody>
              </table>
            </div>

            <p className="font-semibold text-[#0f172a] mt-4">3.3 Sécurité du compte</p>
            <p className="mt-1">
              Chaque Utilisateur est responsable de la confidentialité de ses identifiants.
              En cas de compromission suspectée, l&apos;Utilisateur doit immédiatement en informer
              son Manager ou MS Conseils. Les sessions expirent automatiquement après 8 heures.
            </p>
          </Section>

          <Section title="4. Description du service">
            <p className="font-semibold text-[#0f172a]">4.1 Pour les ONG Clientes (rôle CLIENT)</p>
            <ul className="list-disc pl-5 space-y-1 mt-2">
              <li>Portail client avec KPIs temps réel (adhésions, qualité, attrition)</li>
              <li>Visualisation des campagnes actives et de leur progression</li>
              <li>Rapports hebdomadaires automatiques</li>
              <li>Exports de données (CSV, JSON, format iRaiser)</li>
              <li>Audit trail RGPD (qui a accédé à quoi, quand)</li>
              <li>Configuration des formulaires de collecte (champs personnalisés)</li>
              <li>Suivi de la certification des Partenaires affectés</li>
            </ul>

            <p className="font-semibold text-[#0f172a] mt-4">4.2 Pour les Partenaires (rôles MANAGER et FIELD)</p>
            <ul className="list-disc pl-5 space-y-1 mt-2">
              <li>Gestion des équipes et des collecteurs</li>
              <li>Planification et suivi des missions terrain</li>
              <li>Saisie des adhésions (formulaire dynamique + mode offline)</li>
              <li>Check-in / check-out géolocalisé</li>
              <li>Scoring qualité et taux de survie des adhésions</li>
              <li>Tableau de bord performance (individuel et équipe)</li>
              <li>Onboarding donateur automatisé (email + SMS)</li>
              <li>Facturation et suivi des rétrocessions</li>
              <li>Visualisation du niveau de certification et de sa progression</li>
            </ul>

            <p className="font-semibold text-[#0f172a] mt-4">4.3 Pour MS Conseils (rôle ADMIN)</p>
            <ul className="list-disc pl-5 space-y-1 mt-2">
              <li>Gestion des contrats ONG et de leur attribution aux Partenaires</li>
              <li>Traitement des candidatures de nouveaux Partenaires</li>
              <li>Suivi des plans d&apos;accompagnement</li>
              <li>Évaluation et délivrance automatique de la certification</li>
              <li>Vue réseau globale (santé, performance, alertes)</li>
              <li>Facturation centralisée et bonus/malus qualité</li>
            </ul>
          </Section>

          <Section title="5. Obligations des Utilisateurs">
            <p className="font-semibold text-[#0f172a]">5.1 Obligations communes à tous les Utilisateurs</p>
            <ul className="list-disc pl-5 space-y-1 mt-2">
              <li>Fournir des informations exactes et à jour</li>
              <li>Ne pas partager ses identifiants de connexion</li>
              <li>Ne pas tenter d&apos;accéder aux données d&apos;autres organisations</li>
              <li>Signaler immédiatement toute faille de sécurité constatée</li>
              <li>Utiliser la Plateforme conformément à sa destination</li>
              <li>Ne pas tenter d&apos;extraire ou scraper des données de manière automatisée</li>
              <li>Respecter la réglementation applicable (RGPD, droit du travail, réglementation de la collecte)</li>
            </ul>

            <p className="font-semibold text-[#0f172a] mt-4">5.2 Obligations spécifiques des Collecteurs (FIELD)</p>
            <ul className="list-disc pl-5 space-y-1 mt-2">
              <li>Collecter les données des donateurs avec leur consentement éclairé</li>
              <li>Informer les donateurs de leurs droits (identité du responsable, droit de rétractation, finalités)</li>
              <li>Saisir les adhésions exclusivement via la Plateforme (pas de fichiers locaux)</li>
              <li>Ne pas conserver de copie des données personnelles des donateurs en dehors de la Plateforme</li>
              <li>Respecter le code de conduite terrain fourni par le Partenaire et MS Conseils</li>
              <li>Effectuer les check-in/check-out de manière sincère (pas de fausses géolocalisations)</li>
            </ul>

            <p className="font-semibold text-[#0f172a] mt-4">5.3 Obligations spécifiques des Managers (MANAGER)</p>
            <ul className="list-disc pl-5 space-y-1 mt-2">
              <li>Superviser la qualité des saisies de son équipe</li>
              <li>S&apos;assurer que ses collecteurs sont formés au RGPD et au code de conduite</li>
              <li>Signaler toute anomalie ou fraude suspectée sous 24h</li>
              <li>Respecter les volumes et zones attribués par contrat</li>
              <li>Maintenir la certification de son organisation en assurant un niveau de qualité suffisant</li>
            </ul>
          </Section>

          <Section title="6. Collecte des données donateurs">
            <p>
              La collecte de données personnelles de donateurs via la Plateforme s&apos;inscrit
              dans le cadre contractuel entre l&apos;ONG Cliente (responsable de traitement),
              MS Conseils (sous-traitant) et le Partenaire (sous-traitant ultérieur).
            </p>
            <p className="mt-2">L&apos;Utilisateur s&apos;engage à :</p>
            <ul className="list-disc pl-5 space-y-1 mt-1">
              <li>Collecter les données dans le respect du RGPD et de la réglementation applicable</li>
              <li>Obtenir le consentement éclairé du donateur avant toute saisie</li>
              <li>Informer le donateur de l&apos;identité du responsable de traitement (l&apos;ONG), des finalités, et de ses droits</li>
              <li>Ne saisir que des données exactes et vérifiées (IBAN valide, coordonnées réelles)</li>
              <li>Ne pas saisir de fausses adhésions ou manipuler les données à des fins de performance</li>
            </ul>
            <p className="mt-3">
              <strong>Sanctions :</strong> Toute saisie frauduleuse (fausse adhésion, données inventées,
              signature falsifiée) constitue une faute grave pouvant entraîner la suspension
              immédiate du compte, l&apos;exclusion du Partenaire du réseau, et des poursuites judiciaires.
            </p>
          </Section>

          <Section title="7. Certification et label qualité">
            <p>
              Les Partenaires du réseau sont soumis à un système de certification automatique
              basé sur des indicateurs objectifs mesurés par la Plateforme :
            </p>
            <ul className="list-disc pl-5 space-y-1 mt-2">
              <li>Taux de survie des adhésions à 1, 3, 6 et 12 mois</li>
              <li>Score d&apos;audit terrain</li>
              <li>Taux de conformité administrative</li>
              <li>Ancienneté dans le réseau</li>
            </ul>
            <p className="mt-2">
              Le niveau de certification (Bronze → Silver → Gold → Platinum) conditionne :
            </p>
            <ul className="list-disc pl-5 space-y-1 mt-1">
              <li>L&apos;accès à certains contrats ONG (contrats premium réservés Gold+)</li>
              <li>Le volume attribué (priorité aux niveaux supérieurs)</li>
              <li>Les bonus qualité applicables</li>
              <li>La visibilité sur la page publique du réseau</li>
            </ul>
            <p className="mt-2">
              La certification est réévaluée mensuellement. En cas de baisse, le Partenaire
              est notifié et dispose d&apos;un mois pour améliorer ses indicateurs avant application
              de la dégradation.
            </p>
          </Section>

          <Section title="8. Propriété intellectuelle">
            <p>
              La Plateforme, son code source, son design, ses algorithmes (notamment le
              Quality Engine et le système de certification) et ses bases de données sont
              la propriété exclusive de MS Conseils.
            </p>
            <p className="mt-2">
              L&apos;Utilisateur dispose d&apos;un droit d&apos;utilisation personnel, non exclusif,
              non cessible et non transférable, limité à la durée de son compte actif
              et aux fonctionnalités correspondant à son rôle.
            </p>
            <p className="mt-2">
              Toute reproduction, modification, décompilation, ingénierie inverse ou
              extraction de données de la Plateforme est interdite.
            </p>
            <p className="mt-2">
              Les données saisies par l&apos;Utilisateur restent la propriété du responsable
              de traitement (l&apos;ONG Cliente pour les données donateurs, le Partenaire pour
              ses données opérationnelles).
            </p>
          </Section>

          <Section title="9. Disponibilité et maintenance">
            <p>
              MS Conseils s&apos;engage à une disponibilité de la Plateforme conforme au SLA
              du plan souscrit par le Partenaire :
            </p>
            <ul className="list-disc pl-5 space-y-1 mt-2">
              <li>Starter : 99 % de disponibilité mensuelle</li>
              <li>Pro : 99,5 %</li>
              <li>Enterprise : 99,9 %</li>
            </ul>
            <p className="mt-2">
              Les maintenances planifiées sont communiquées 48h à l&apos;avance et programmées
              en dehors des heures de collecte (nuit, dimanche). La fonctionnalité offline
              (PWA) permet aux collecteurs de continuer à travailler sans connexion.
            </p>
          </Section>

          <Section title="10. Mode offline et synchronisation">
            <p>
              La Plateforme propose un mode offline permettant la saisie d&apos;adhésions
              sans connexion internet. Les données saisies sont stockées localement
              (IndexedDB) et synchronisées automatiquement dès le retour de la connexion.
            </p>
            <p className="mt-2">
              L&apos;Utilisateur est informé que :
            </p>
            <ul className="list-disc pl-5 space-y-1 mt-1">
              <li>Les données offline ne sont pas chiffrées au repos sur le terminal — le Collecteur doit protéger son appareil</li>
              <li>En cas de perte ou vol du terminal, l&apos;incident doit être signalé immédiatement</li>
              <li>La synchronisation peut échouer en cas de conflit — les données sont alors marquées pour revue manuelle</li>
            </ul>
          </Section>

          <Section title="11. Comportements interdits">
            <p>Sont strictement interdits :</p>
            <ul className="list-disc pl-5 space-y-1 mt-2">
              <li>Saisir de fausses adhésions ou des données inventées</li>
              <li>Falsifier des check-ins ou géolocalisations</li>
              <li>Tenter d&apos;accéder aux données d&apos;une autre organisation</li>
              <li>Exporter des données à des fins non autorisées</li>
              <li>Utiliser la Plateforme pour harceler, spammer ou nuire à des tiers</li>
              <li>Contourner les mesures de sécurité (rate limiting, authentification)</li>
              <li>Démarcher directement les ONG Clientes du réseau sans accord de MS Conseils</li>
              <li>Divulguer les informations de certification d&apos;autres Partenaires obtenues via la Plateforme</li>
              <li>Utiliser les données de benchmark réseau à des fins commerciales</li>
            </ul>
          </Section>

          <Section title="12. Suspension et suppression de compte">
            <p className="font-semibold text-[#0f172a]">12.1 Suspension</p>
            <p className="mt-1">
              MS Conseils peut suspendre un compte Utilisateur en cas de :
            </p>
            <ul className="list-disc pl-5 space-y-1 mt-1">
              <li>Comportement interdit constaté (article 11)</li>
              <li>Suspicion de fraude (enquête en cours)</li>
              <li>Impayé du Partenaire de plus de 30 jours</li>
              <li>Violation de données avérée ou suspectée</li>
            </ul>
            <p className="mt-2">
              La suspension est notifiée par email avec motif. L&apos;Utilisateur peut contester
              sous 5 jours ouvrés.
            </p>

            <p className="font-semibold text-[#0f172a] mt-4">12.2 Suppression</p>
            <p className="mt-1">
              Un compte est supprimé dans les cas suivants :
            </p>
            <ul className="list-disc pl-5 space-y-1 mt-1">
              <li>Résiliation du contrat du Partenaire ou de l&apos;ONG</li>
              <li>Exclusion du Partenaire du réseau</li>
              <li>Demande de l&apos;Utilisateur (droit à l&apos;effacement)</li>
              <li>Inactivité de plus de 12 mois</li>
            </ul>
            <p className="mt-2">
              Les données sont exportables pendant 30 jours après la notification de suppression.
            </p>
          </Section>

          <Section title="13. Responsabilité">
            <p>
              MS Conseils ne saurait être tenu responsable des dommages indirects,
              pertes de données résultant d&apos;une utilisation non conforme, ou
              interruptions liées à des causes extérieures (hébergeur, réseau, terminal).
            </p>
            <p className="mt-2">
              La responsabilité de MS Conseils est plafonnée au montant des
              sommes versées par le Partenaire au cours des 12 derniers mois.
            </p>
            <p className="mt-2">
              L&apos;Utilisateur est responsable des conséquences de toute utilisation non conforme
              de la Plateforme, y compris les sanctions RGPD qui pourraient en découler.
            </p>
          </Section>

          <Section title="14. Candidature au réseau">
            <p>
              Toute entreprise souhaitant rejoindre le réseau MS Conseils peut déposer
              une candidature via le formulaire accessible à l&apos;adresse{" "}
              <a href="/partners/apply" className="text-blue-400">/partners/apply</a>.
            </p>
            <p className="mt-2">
              En soumettant une candidature, le candidat :
            </p>
            <ul className="list-disc pl-5 space-y-1 mt-1">
              <li>Accepte que MS Conseils traite ses données pour évaluer sa candidature</li>
              <li>Certifie l&apos;exactitude des informations fournies</li>
              <li>Accepte qu&apos;un refus n&apos;ouvre droit à aucune indemnisation</li>
              <li>Peut re-postuler après 6 mois en cas de refus</li>
            </ul>
            <p className="mt-2">
              L&apos;approbation d&apos;une candidature entraîne la création automatique d&apos;un compte
              et le démarrage du plan d&apos;accompagnement. Elle ne vaut pas engagement de volume
              de contrats attribués.
            </p>
          </Section>

          <Section title="15. Modification des CGU">
            <p>
              MS Conseils se réserve le droit de modifier les présentes CGU à tout moment.
              Les Utilisateurs sont informés par email et via une notification dans la Plateforme
              au moins 30 jours avant l&apos;entrée en vigueur des modifications.
            </p>
            <p className="mt-2">
              La poursuite de l&apos;utilisation de la Plateforme après l&apos;entrée en vigueur
              des nouvelles CGU vaut acceptation. En cas de refus, l&apos;Utilisateur peut
              demander la clôture de son compte.
            </p>
          </Section>

          <Section title="16. Droit applicable">
            <p>
              Les présentes CGU sont régies par le droit français. En cas de
              litige, les parties privilégient la résolution amiable. À défaut,
              les tribunaux de Paris sont compétents, sauf disposition légale contraire.
            </p>
          </Section>

          <Section title="17. Contact">
            <ul className="list-none pl-0 space-y-1">
              <li><strong>MS Conseils</strong></li>
              <li>11 Rue du Pigeonnier, 57070 Metz</li>
              <li>SIREN : 939 086 773</li>
              <li>Email : contact@f2f-manager.fr</li>
              <li>DPO : dpo@f2f-manager.fr</li>
            </ul>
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

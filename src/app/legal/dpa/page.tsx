export default function DPAPage() {
  return (
    <div className="min-h-screen bg-[#f8fafc] text-[#0f172a]">
      <div className="max-w-3xl mx-auto px-6 py-16">
        <h1 className="text-3xl font-bold mb-2">Accord de traitement des données (DPA)</h1>
        <p className="text-sm text-[#64748b] mb-2">Data Processing Agreement — Article 28 du RGPD</p>
        <p className="text-sm text-[#64748b] mb-8">Dernière mise à jour : juillet 2026</p>

        <div className="space-y-8 text-sm text-[#334155] leading-relaxed">
          <Section title="1. Objet">
            <p>
              Le présent Accord de traitement des données (ci-après « DPA ») définit les
              conditions dans lesquelles MS Conseils (ci-après « le Sous-traitant ») traite
              des données à caractère personnel pour le compte du Client (ci-après « le
              Responsable de traitement ») dans le cadre de l&apos;utilisation de la plateforme
              F2F Manager.
            </p>
            <p className="mt-2">
              Ce DPA constitue une annexe au contrat principal (CGV) et fait partie
              intégrante de la relation contractuelle entre les parties.
            </p>
          </Section>

          <Section title="2. Définitions">
            <ul className="list-disc pl-5 space-y-1">
              <li><strong>Données personnelles :</strong> Toute information relative à une personne physique identifiée ou identifiable (art. 4 RGPD).</li>
              <li><strong>Responsable de traitement :</strong> Le Client, qui détermine les finalités et les moyens du traitement des données donateurs.</li>
              <li><strong>Sous-traitant :</strong> MS Conseils, qui traite les données pour le compte du Responsable de traitement.</li>
              <li><strong>Personnes concernées :</strong> Les donateurs dont les données sont collectées lors des campagnes terrain.</li>
              <li><strong>Violation de données :</strong> Toute violation de la sécurité entraînant la destruction, la perte, l&apos;altération ou la divulgation non autorisée de données personnelles.</li>
            </ul>
          </Section>

          <Section title="3. Description du traitement">
            <p>
              Dans le cadre de son activité d&apos;orchestrateur de réseau, MS Conseils agit en
              qualité de Sous-traitant pour le compte des associations (Responsables de traitement).
              Les données personnelles des donateurs sont collectées sur le terrain par des
              entreprises partenaires indépendantes (« Partenaires »), labellisées et supervisées
              par MS Conseils, qui opèrent en tant que sous-traitants ultérieurs.
            </p>
            <div className="mt-3 rounded-lg border border-[#e2e8f0] overflow-hidden">
              <table className="w-full text-xs">
                <tbody className="divide-y divide-white/5">
                  <tr><td className="px-3 py-2 font-semibold text-[#0f172a] w-1/3">Finalité</td><td className="px-3 py-2">Gestion des adhésions, suivi qualité, facturation, onboarding donateur, scoring qualité des partenaires</td></tr>
                  <tr><td className="px-3 py-2 font-semibold text-[#0f172a]">Catégories de données</td><td className="px-3 py-2">Nom, prénom, email, téléphone, adresse, date de naissance, IBAN, données de paiement, géolocalisation terrain</td></tr>
                  <tr><td className="px-3 py-2 font-semibold text-[#0f172a]">Personnes concernées</td><td className="px-3 py-2">Donateurs (personnes physiques signataires d&apos;un mandat SEPA), collecteurs terrain (salariés des Partenaires)</td></tr>
                  <tr><td className="px-3 py-2 font-semibold text-[#0f172a]">Nature du traitement</td><td className="px-3 py-2">Collecte, enregistrement, stockage, consultation, extraction, scoring qualité, agrégation statistique, transmission au Responsable</td></tr>
                  <tr><td className="px-3 py-2 font-semibold text-[#0f172a]">Flux des données</td><td className="px-3 py-2">Collecteur terrain (Partenaire) → Plateforme F2F Manager (MS Conseils) → Association (Responsable)</td></tr>
                  <tr><td className="px-3 py-2 font-semibold text-[#0f172a]">Durée du traitement</td><td className="px-3 py-2">Durée du contrat + 30 jours (période d&apos;export)</td></tr>
                  <tr><td className="px-3 py-2 font-semibold text-[#0f172a]">Localisation</td><td className="px-3 py-2">Union Européenne exclusivement</td></tr>
                </tbody>
              </table>
            </div>
            <p className="mt-3">
              <strong>Schéma de responsabilité :</strong>
            </p>
            <div className="mt-2 bg-[#f1f5f9] rounded-lg p-4 font-mono text-xs">
              <p>Association (Responsable de traitement)</p>
              <p className="ml-4">↕ Contrat principal + DPA</p>
              <p>MS Conseils (Sous-traitant — orchestrateur & plateforme)</p>
              <p className="ml-4">↕ Convention partenariat + DPA miroir</p>
              <p>PME Partenaire labellisée (Sous-traitant ultérieur — collecte terrain)</p>
              <p className="ml-4">↕ Collecte sur le terrain</p>
              <p>Donateur (Personne concernée)</p>
            </div>
          </Section>

          <Section title="4. Obligations du Sous-traitant">
            <p>Le Sous-traitant (MS Conseils) s&apos;engage à :</p>
            <ul className="list-disc pl-5 space-y-2 mt-2">
              <li>
                <strong>Traiter les données uniquement sur instructions documentées</strong> du
                Responsable de traitement. Les instructions sont réputées données par la
                configuration du compte Client dans la plateforme et par le contrat de collecte signé.
              </li>
              <li>
                <strong>Garantir la confidentialité :</strong> Veiller à ce que les personnes
                autorisées à traiter les données (y compris les collecteurs des Partenaires)
                s&apos;engagent à respecter la confidentialité ou soient soumises à une obligation
                légale de confidentialité.
              </li>
              <li>
                <strong>Encadrer contractuellement les Partenaires :</strong> Imposer aux PME
                partenaires du réseau des obligations de protection des données au moins
                équivalentes à celles du présent DPA, via une convention de partenariat incluant
                un DPA miroir (voir article 7).
              </li>
              <li>
                <strong>Contrôler la conformité des Partenaires :</strong> Via le système de
                certification intégré à la plateforme (scoring qualité, audit automatisé,
                label Bronze → Platinum), vérifier en continu le respect des engagements
                par les Partenaires. Tout Partenaire défaillant peut être suspendu ou exclu du réseau.
              </li>
              <li>
                <strong>Mettre en œuvre les mesures de sécurité appropriées</strong> (art. 32 RGPD),
                notamment :
                <ul className="list-disc pl-5 space-y-1 mt-1">
                  <li>Chiffrement des données en transit (TLS 1.3)</li>
                  <li>Chiffrement des IBAN au repos (AES-256-GCM)</li>
                  <li>Hashage des mots de passe (bcrypt cost 12)</li>
                  <li>Isolation multi-tenant stricte des données entre organisations partenaires</li>
                  <li>Contrôle d&apos;accès par rôle (RBAC) avec 4 niveaux (ADMIN, MANAGER, FIELD, CLIENT)</li>
                  <li>Journalisation exhaustive des accès et actions (audit trail)</li>
                  <li>Rate limiting et protection contre les attaques (4 presets)</li>
                  <li>Sauvegardes régulières avec chiffrement</li>
                  <li>Tests de sécurité réguliers</li>
                </ul>
              </li>
              <li>
                <strong>Limiter l&apos;accès des Partenaires :</strong> Chaque Partenaire n&apos;accède
                qu&apos;aux données des adhésions qu&apos;il a lui-même collectées (isolation par tenant).
                Aucun Partenaire ne peut consulter les données d&apos;un autre Partenaire.
              </li>
              <li>
                <strong>Ne pas recruter de sous-traitant ultérieur</strong> sans autorisation écrite
                préalable du Responsable de traitement (voir article 7).
              </li>
              <li>
                <strong>Assister le Responsable</strong> dans l&apos;exécution de son obligation de répondre
                aux demandes d&apos;exercice de droits des personnes concernées (accès,
                rectification, effacement, portabilité, opposition, limitation).
              </li>
              <li>
                <strong>Assister le Responsable</strong> dans la réalisation d&apos;analyses d&apos;impact (AIPD)
                et la consultation préalable de l&apos;autorité de contrôle si nécessaire.
              </li>
              <li>
                <strong>Notifier toute violation</strong> de données dans un délai de 24 heures après
                en avoir pris connaissance, y compris les violations survenant chez un Partenaire,
                avec les informations suivantes : nature de la violation, catégories et nombre
                de personnes concernées, conséquences probables, mesures prises ou proposées.
              </li>
              <li>
                <strong>Supprimer ou restituer</strong> l&apos;ensemble des données personnelles au terme
                du contrat, selon le choix du Responsable (export CSV/JSON puis suppression
                sous 90 jours). Le Sous-traitant s&apos;assure que les Partenaires procèdent
                également à la suppression.
              </li>
              <li>
                <strong>Mettre à disposition</strong> toutes les informations nécessaires pour démontrer
                le respect des obligations du présent DPA et permettre la réalisation
                d&apos;audits (voir article 9).
              </li>
            </ul>
          </Section>

          <Section title="5. Obligations du Responsable de traitement">
            <p>Le Responsable de traitement s&apos;engage à :</p>
            <ul className="list-disc pl-5 space-y-1 mt-2">
              <li>Documenter par écrit toute instruction concernant le traitement des données</li>
              <li>S&apos;assurer de la licéité du traitement (base légale, information des personnes, consentement si requis)</li>
              <li>Informer le Sous-traitant de toute demande d&apos;exercice de droits reçue directement</li>
              <li>Garantir que les données transmises au Sous-traitant ont été collectées conformément au RGPD</li>
              <li>Réaliser les analyses d&apos;impact si le traitement le requiert</li>
            </ul>
          </Section>

          <Section title="6. Droits des personnes concernées">
            <p>
              Le Sous-traitant met en œuvre les moyens techniques permettant au Responsable
              de répondre aux demandes d&apos;exercice de droits :
            </p>
            <div className="mt-2 rounded-lg border border-[#e2e8f0] overflow-hidden">
              <table className="w-full text-xs">
                <thead className="bg-[#f1f5f9]">
                  <tr>
                    <th className="px-3 py-2 text-left">Droit</th>
                    <th className="px-3 py-2 text-left">Moyen technique</th>
                    <th className="px-3 py-2 text-left">Délai</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  <tr><td className="px-3 py-2">Accès</td><td className="px-3 py-2">Export des données du donateur (JSON/CSV)</td><td className="px-3 py-2">72h</td></tr>
                  <tr><td className="px-3 py-2">Rectification</td><td className="px-3 py-2">Modification via interface ou API</td><td className="px-3 py-2">48h</td></tr>
                  <tr><td className="px-3 py-2">Effacement</td><td className="px-3 py-2">Suppression ou anonymisation</td><td className="px-3 py-2">72h</td></tr>
                  <tr><td className="px-3 py-2">Portabilité</td><td className="px-3 py-2">Export structuré (JSON)</td><td className="px-3 py-2">72h</td></tr>
                  <tr><td className="px-3 py-2">Opposition</td><td className="px-3 py-2">Marquage &quot;ne pas contacter&quot;</td><td className="px-3 py-2">24h</td></tr>
                  <tr><td className="px-3 py-2">Limitation</td><td className="px-3 py-2">Gel du traitement (statut suspendu)</td><td className="px-3 py-2">48h</td></tr>
                </tbody>
              </table>
            </div>
          </Section>

          <Section title="7. Sous-traitants ultérieurs">
            <p>
              Le Sous-traitant recourt à deux catégories de sous-traitants ultérieurs :
            </p>

            <h3 className="font-semibold text-[#0f172a] mt-4 mb-2">7.1 Partenaires de collecte (PME du réseau)</h3>
            <p>
              Les entreprises partenaires du réseau MS Conseils collectent les données
              personnelles des donateurs sur le terrain pour le compte des associations.
              Elles constituent des sous-traitants ultérieurs au sens de l&apos;article 28 du RGPD.
            </p>
            <p className="mt-2"><strong>Encadrement spécifique des Partenaires :</strong></p>
            <ul className="list-disc pl-5 space-y-1 mt-1">
              <li>Chaque Partenaire signe une convention de partenariat incluant un <strong>DPA miroir</strong> reprenant les obligations du présent accord</li>
              <li>L&apos;accès aux données est strictement limité par l&apos;isolation multi-tenant (le Partenaire ne voit que ses propres adhésions)</li>
              <li>Les collecteurs terrain utilisent exclusivement la plateforme F2F Manager — aucune copie locale de données n&apos;est autorisée</li>
              <li>Le niveau de certification du Partenaire (Bronze → Platinum) intègre un critère de conformité RGPD vérifié en continu</li>
              <li>MS Conseils peut suspendre ou révoquer l&apos;accès d&apos;un Partenaire à tout moment en cas de manquement</li>
              <li>La liste des Partenaires actifs est communiquée au Responsable de traitement sur demande et mise à jour dans la plateforme</li>
            </ul>
            <div className="mt-3 rounded-lg border border-[#e2e8f0] overflow-hidden">
              <table className="w-full text-xs">
                <thead className="bg-[#f1f5f9]">
                  <tr>
                    <th className="px-3 py-2 text-left">Garantie</th>
                    <th className="px-3 py-2 text-left">Moyen de contrôle</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  <tr><td className="px-3 py-2">DPA miroir signé</td><td className="px-3 py-2">Convention partenariat (vérifiée à l&apos;onboarding)</td></tr>
                  <tr><td className="px-3 py-2">Isolation des données</td><td className="px-3 py-2">Multi-tenant architectural (tenantWhere systématique)</td></tr>
                  <tr><td className="px-3 py-2">Pas de copie locale</td><td className="px-3 py-2">App PWA sans stockage persistant de données nominatives</td></tr>
                  <tr><td className="px-3 py-2">Formation RGPD</td><td className="px-3 py-2">Étape obligatoire du plan d&apos;accompagnement</td></tr>
                  <tr><td className="px-3 py-2">Audit de conformité</td><td className="px-3 py-2">Intégré au scoring certification (critère compliance)</td></tr>
                  <tr><td className="px-3 py-2">Révocation possible</td><td className="px-3 py-2">Suspension immédiate du compte dans la plateforme</td></tr>
                </tbody>
              </table>
            </div>

            <h3 className="font-semibold text-[#0f172a] mt-6 mb-2">7.2 Prestataires techniques</h3>
            <p>
              Le Responsable autorise le Sous-traitant à recourir aux prestataires
              techniques suivants :
            </p>
            <div className="mt-2 rounded-lg border border-[#e2e8f0] overflow-hidden">
              <table className="w-full text-xs">
                <thead className="bg-[#f1f5f9]">
                  <tr>
                    <th className="px-3 py-2 text-left">Sous-traitant</th>
                    <th className="px-3 py-2 text-left">Finalité</th>
                    <th className="px-3 py-2 text-left">Localisation</th>
                    <th className="px-3 py-2 text-left">Garanties</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  <tr><td className="px-3 py-2">Brevo (Sendinblue)</td><td className="px-3 py-2">Emails transactionnels</td><td className="px-3 py-2">France (UE)</td><td className="px-3 py-2">DPA signé, certifié ISO 27001</td></tr>
                  <tr><td className="px-3 py-2">Twilio</td><td className="px-3 py-2">SMS transactionnels</td><td className="px-3 py-2">USA + UE</td><td className="px-3 py-2">Clauses contractuelles types (CCT)</td></tr>
                  <tr><td className="px-3 py-2">Vercel / Hébergeur</td><td className="px-3 py-2">Hébergement applicatif</td><td className="px-3 py-2">UE</td><td className="px-3 py-2">Conforme RGPD, DPA</td></tr>
                  <tr><td className="px-3 py-2">Stripe</td><td className="px-3 py-2">Webhooks de paiement</td><td className="px-3 py-2">UE + USA</td><td className="px-3 py-2">CCT, certifié PCI-DSS Level 1</td></tr>
                </tbody>
              </table>
            </div>

            <h3 className="font-semibold text-[#0f172a] mt-6 mb-2">7.3 Information et opposition</h3>
            <p>
              Le Sous-traitant informe le Responsable de tout changement dans la liste des
              sous-traitants ultérieurs (ajout d&apos;un nouveau Partenaire ou prestataire technique)
              avec un préavis de 30 jours. Le Responsable peut s&apos;opposer au changement dans
              un délai de 15 jours.
            </p>
            <p className="mt-2">
              En cas d&apos;opposition non résolue concernant un prestataire technique, le
              Responsable peut résilier le contrat. En cas d&apos;opposition concernant un
              Partenaire de collecte, MS Conseils s&apos;engage à ne pas attribuer les missions
              du Responsable au Partenaire concerné.
            </p>
            <p className="mt-2">
              Le Sous-traitant impose à tous ses sous-traitants ultérieurs (Partenaires
              et prestataires techniques) les mêmes obligations que celles prévues au
              présent DPA.
            </p>
          </Section>

          <Section title="8. Transferts hors UE">
            <p>
              Par principe, aucune donnée personnelle n&apos;est transférée hors de l&apos;Union
              Européenne. En cas de nécessité (ex : Twilio pour l&apos;envoi de SMS), le
              transfert est encadré par :
            </p>
            <ul className="list-disc pl-5 space-y-1 mt-2">
              <li>Les Clauses Contractuelles Types (CCT) adoptées par la Commission européenne</li>
              <li>Une évaluation de l&apos;impact du transfert (Transfer Impact Assessment)</li>
              <li>Des mesures supplémentaires si nécessaire (chiffrement, pseudonymisation)</li>
            </ul>
          </Section>

          <Section title="9. Audit">
            <p>
              Le Responsable de traitement peut réaliser ou faire réaliser des audits pour
              vérifier le respect du présent DPA, dans les conditions suivantes :
            </p>
            <ul className="list-disc pl-5 space-y-1 mt-2">
              <li>Préavis de 30 jours (sauf en cas de violation avérée)</li>
              <li>Maximum 1 audit par an (sauf circonstances exceptionnelles)</li>
              <li>Pendant les heures ouvrables, sans perturber l&apos;activité</li>
              <li>L&apos;auditeur est soumis à une obligation de confidentialité</li>
              <li>Les frais d&apos;audit sont à la charge du Responsable (sauf si l&apos;audit révèle un manquement)</li>
            </ul>
            <p className="mt-3"><strong>Audit des Partenaires :</strong></p>
            <ul className="list-disc pl-5 space-y-1 mt-1">
              <li>Le Responsable peut demander un audit d&apos;un Partenaire spécifique auquel ses missions sont attribuées</li>
              <li>MS Conseils coordonne l&apos;audit et fournit les données de scoring/certification comme base documentaire</li>
              <li>L&apos;accès aux données du portail client (audit trail, qualité, KPIs) constitue un moyen d&apos;audit permanent en temps réel</li>
            </ul>
            <p className="mt-2">
              Le Sous-traitant met à disposition les certifications, rapports de tests,
              documentation de sécurité et résultats de certification des Partenaires pour
              faciliter les audits.
            </p>
          </Section>

          <Section title="10. Notification des violations">
            <p>En cas de violation de données personnelles, le Sous-traitant :</p>
            <ul className="list-disc pl-5 space-y-1 mt-2">
              <li>Notifie le Responsable dans un délai maximal de <strong>24 heures</strong> après la prise de connaissance</li>
              <li>Fournit toutes les informations requises par l&apos;article 33(3) du RGPD</li>
              <li>Documente la violation (nature, portée, conséquences, mesures correctives)</li>
              <li>Coopère avec le Responsable pour la notification à la CNIL (72h) et aux personnes concernées si nécessaire</li>
              <li>Met en œuvre immédiatement les mesures nécessaires pour limiter l&apos;impact</li>
            </ul>
            <p className="mt-3"><strong>Chaîne de notification via les Partenaires :</strong></p>
            <ul className="list-disc pl-5 space-y-1 mt-1">
              <li>Chaque Partenaire est contractuellement tenu de notifier MS Conseils dans un délai de <strong>12 heures</strong> après prise de connaissance d&apos;une violation</li>
              <li>MS Conseils dispose ensuite de 12 heures supplémentaires pour notifier le Responsable (soit 24h maximum au total)</li>
              <li>En cas de violation chez un Partenaire, MS Conseils peut immédiatement suspendre l&apos;accès du Partenaire à la plateforme le temps de l&apos;investigation</li>
              <li>Le Partenaire responsable de la violation est identifié dans la notification au Responsable</li>
            </ul>
          </Section>

          <Section title="11. Durée et sort des données">
            <p><strong>Durée :</strong> Le présent DPA est applicable pendant toute la durée du contrat principal (CGV).</p>
            <p className="mt-2"><strong>À la fin du contrat :</strong></p>
            <ul className="list-disc pl-5 space-y-1 mt-1">
              <li>Le Sous-traitant met à disposition les données pour export pendant 30 jours</li>
              <li>Sur instruction écrite du Responsable : suppression de toutes les données personnelles sous 90 jours</li>
              <li>À défaut d&apos;instruction : suppression automatique à l&apos;issue des 90 jours</li>
              <li>Certificat de suppression fourni sur demande</li>
              <li>Exception : les données dont la conservation est imposée par la loi (factures : 10 ans)</li>
            </ul>
          </Section>

          <Section title="12. Responsabilité">
            <p>
              Chaque partie est responsable des dommages causés par un traitement non
              conforme au RGPD. Le Sous-traitant n&apos;est responsable que s&apos;il a agi en
              dehors des instructions licites du Responsable ou en violation des obligations
              spécifiques aux sous-traitants (art. 82(2) RGPD).
            </p>
          </Section>

          <Section title="13. Contact">
            <p>Pour toute question relative au présent DPA :</p>
            <ul className="list-none pl-0 space-y-1 mt-2">
              <li><strong>MS Conseils — DPO :</strong> dpo@f2f-manager.fr</li>
              <li><strong>Adresse :</strong> 11 Rue du Pigeonnier, 57070 Metz</li>
              <li><strong>SIREN :</strong> 939 086 773</li>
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

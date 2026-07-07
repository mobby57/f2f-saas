export default function DPAPage() {
  return (
    <div className="min-h-screen bg-[#0b0f19] text-white">
      <div className="max-w-3xl mx-auto px-6 py-16">
        <h1 className="text-3xl font-bold mb-2">Accord de traitement des données (DPA)</h1>
        <p className="text-sm text-gray-400 mb-2">Data Processing Agreement — Article 28 du RGPD</p>
        <p className="text-sm text-gray-400 mb-8">Dernière mise à jour : juillet 2026</p>

        <div className="space-y-8 text-sm text-gray-300 leading-relaxed">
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
            <div className="mt-2 rounded-lg border border-white/10 overflow-hidden">
              <table className="w-full text-xs">
                <tbody className="divide-y divide-white/5">
                  <tr><td className="px-3 py-2 font-semibold text-white w-1/3">Finalité</td><td className="px-3 py-2">Gestion des adhésions, suivi qualité, facturation, onboarding donateur</td></tr>
                  <tr><td className="px-3 py-2 font-semibold text-white">Catégories de données</td><td className="px-3 py-2">Nom, prénom, email, téléphone, adresse, IBAN, données de paiement</td></tr>
                  <tr><td className="px-3 py-2 font-semibold text-white">Personnes concernées</td><td className="px-3 py-2">Donateurs (personnes physiques signataires d&apos;un mandat)</td></tr>
                  <tr><td className="px-3 py-2 font-semibold text-white">Nature du traitement</td><td className="px-3 py-2">Collecte, enregistrement, stockage, consultation, extraction, scoring, transmission au Responsable</td></tr>
                  <tr><td className="px-3 py-2 font-semibold text-white">Durée du traitement</td><td className="px-3 py-2">Durée du contrat + 30 jours (période d&apos;export)</td></tr>
                  <tr><td className="px-3 py-2 font-semibold text-white">Localisation</td><td className="px-3 py-2">Union Européenne exclusivement</td></tr>
                </tbody>
              </table>
            </div>
          </Section>

          <Section title="4. Obligations du Sous-traitant">
            <p>Le Sous-traitant s&apos;engage à :</p>
            <ul className="list-disc pl-5 space-y-2 mt-2">
              <li>
                <strong>Traiter les données uniquement sur instructions documentées</strong> du
                Responsable de traitement. Les instructions sont réputées données par la
                configuration du compte Client dans la plateforme.
              </li>
              <li>
                <strong>Garantir la confidentialité :</strong> Veiller à ce que les personnes
                autorisées à traiter les données s&apos;engagent à respecter la confidentialité
                ou soient soumises à une obligation légale de confidentialité.
              </li>
              <li>
                <strong>Mettre en œuvre les mesures de sécurité appropriées</strong> (art. 32 RGPD),
                notamment :
                <ul className="list-disc pl-5 space-y-1 mt-1">
                  <li>Chiffrement des données en transit (TLS 1.3)</li>
                  <li>Hashage des données sensibles (bcrypt cost 12 pour les mots de passe)</li>
                  <li>Isolation multi-tenant des données entre organisations</li>
                  <li>Contrôle d&apos;accès par rôle (RBAC) avec 4 niveaux</li>
                  <li>Journalisation des accès et actions sur données personnelles</li>
                  <li>Rate limiting et protection contre les attaques</li>
                  <li>Sauvegardes régulières avec chiffrement</li>
                  <li>Tests de sécurité réguliers</li>
                </ul>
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
                en avoir pris connaissance, avec les informations suivantes : nature de la
                violation, catégories et nombre de personnes concernées, conséquences
                probables, mesures prises ou proposées.
              </li>
              <li>
                <strong>Supprimer ou restituer</strong> l&apos;ensemble des données personnelles au terme
                du contrat, selon le choix du Responsable (export CSV/JSON puis suppression
                sous 90 jours).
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
            <div className="mt-2 rounded-lg border border-white/10 overflow-hidden">
              <table className="w-full text-xs">
                <thead className="bg-white/5">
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
              Le Responsable autorise le Sous-traitant à recourir aux sous-traitants
              ultérieurs suivants :
            </p>
            <div className="mt-2 rounded-lg border border-white/10 overflow-hidden">
              <table className="w-full text-xs">
                <thead className="bg-white/5">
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
                </tbody>
              </table>
            </div>
            <p className="mt-3">
              Le Sous-traitant informe le Responsable de tout changement dans la liste des
              sous-traitants ultérieurs avec un préavis de 30 jours. Le Responsable peut
              s&apos;opposer au changement dans un délai de 15 jours. En cas d&apos;opposition non
              résolue, le Responsable peut résilier le contrat.
            </p>
            <p className="mt-2">
              Le Sous-traitant impose à ses sous-traitants ultérieurs les mêmes obligations
              que celles prévues au présent DPA.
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
            <p className="mt-2">
              Le Sous-traitant met à disposition les certifications, rapports de tests et
              documentation de sécurité pertinents pour faciliter les audits.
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
      <h2 className="text-lg font-bold text-white mb-3">{title}</h2>
      <div>{children}</div>
    </div>
  )
}

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-[#f8fafc] text-[#0f172a]">
      <div className="max-w-3xl mx-auto px-6 py-16">
        <h1 className="text-3xl font-bold mb-2">Politique de confidentialité</h1>
        <p className="text-sm text-[#64748b] mb-8">Dernière mise à jour : juillet 2026</p>

        <div className="space-y-8 text-sm text-[#334155] leading-relaxed">
          <Section title="1. Responsable du traitement">
            <p>
              Selon le contexte, le responsable du traitement est :
            </p>
            <ul className="list-disc pl-5 space-y-1 mt-2">
              <li><strong>Pour les données des donateurs :</strong> L&apos;association (ONG) pour le compte de laquelle la collecte est réalisée</li>
              <li><strong>Pour les données des utilisateurs de la plateforme</strong> (collecteurs, managers, clients) : MS Conseils</li>
              <li><strong>Pour les données des candidats Partenaires :</strong> MS Conseils</li>
            </ul>
            <p className="mt-3">
              MS Conseils (SIREN 939 086 773, RCS Metz) agit en tant que sous-traitant pour les
              données donateurs et en tant que responsable de traitement pour les données
              des utilisateurs et des Partenaires du réseau.
            </p>
            <p className="mt-1">Siège : 11 Rue du Pigeonnier, 57070 Metz</p>
            <p>Contact DPO : dpo@f2f-manager.fr</p>
          </Section>

          <Section title="2. Données collectées">
            <p>Nous collectons les catégories de données suivantes :</p>
            <ul className="list-disc pl-5 space-y-1 mt-2">
              <li><strong>Utilisateurs (collecteurs, managers) :</strong> nom, prénom, email professionnel, rôle, organisation, équipe</li>
              <li><strong>Donateurs (adhésions) :</strong> nom, prénom, email, téléphone, adresse, date de naissance, IBAN (chiffré AES-256-GCM)</li>
              <li><strong>Partenaires candidats :</strong> nom entreprise, SIRET, forme juridique, contact, expérience, motivation</li>
              <li><strong>Données de navigation :</strong> logs de connexion, adresse IP (anonymisée), actions (audit trail)</li>
              <li><strong>Données terrain :</strong> géolocalisation des check-ins (avec consentement), horaires de pointage</li>
            </ul>
          </Section>

          <Section title="3. Finalités du traitement">
            <ul className="list-disc pl-5 space-y-1">
              <li>Gestion des campagnes de collecte face-à-face pour le compte des ONG</li>
              <li>Suivi de la qualité et de la rétention des adhésions (scoring, taux de survie)</li>
              <li>Facturation et rétrocession entre MS Conseils et les Partenaires</li>
              <li>Pilotage de la performance des équipes terrain</li>
              <li>Certification des Partenaires (évaluation qualité, label)</li>
              <li>Accompagnement des PME partenaires (formation, onboarding)</li>
              <li>Traitement des candidatures de nouveaux Partenaires</li>
              <li>Sécurité et prévention de la fraude</li>
              <li>Statistiques anonymisées (benchmarks réseau)</li>
            </ul>
          </Section>

          <Section title="4. Bases légales">
            <ul className="list-disc pl-5 space-y-1">
              <li><strong>Exécution du contrat :</strong> traitement des adhésions, facturation</li>
              <li><strong>Intérêt légitime :</strong> pilotage qualité, analytics, sécurité</li>
              <li><strong>Consentement :</strong> géolocalisation, cookies non essentiels</li>
              <li><strong>Obligation légale :</strong> conservation des factures, conformité fiscale</li>
            </ul>
          </Section>

          <Section title="5. Durée de conservation">
            <ul className="list-disc pl-5 space-y-1">
              <li>Données utilisateurs : durée du contrat + 3 ans</li>
              <li>Données donateurs : 13 mois après la dernière interaction</li>
              <li>Données de facturation : 10 ans (obligation légale)</li>
              <li>Logs de connexion : 12 mois</li>
              <li>IBAN : supprimé après validation et transmission à l&apos;ONG</li>
            </ul>
          </Section>

          <Section title="6. Destinataires des données">
            <p>Les données sont accessibles selon les principes de minimisation et de nécessité :</p>
            <ul className="list-disc pl-5 space-y-1 mt-2">
              <li><strong>MS Conseils (équipes internes habilitées)</strong> — orchestration, support, qualité</li>
              <li><strong>L&apos;ONG Cliente concernée</strong> — données donateurs validées de ses campagnes uniquement</li>
              <li><strong>Le Partenaire de collecte</strong> — uniquement les données des adhésions qu&apos;il a lui-même collectées (isolation multi-tenant)</li>
              <li><strong>Sous-traitants techniques</strong> — hébergement, email, SMS (voir article 7)</li>
            </ul>
            <p className="mt-3 font-semibold text-[#0f172a]">Isolation des données entre Partenaires</p>
            <p className="mt-1">
              L&apos;architecture multi-tenant de la plateforme garantit qu&apos;aucun Partenaire ne peut
              accéder aux données d&apos;un autre Partenaire. Cette isolation est architecturale
              (appliquée systématiquement à chaque requête) et non optionnelle.
            </p>
            <p className="mt-2">Aucun transfert hors UE n&apos;est effectué (sauf SMS via Twilio, encadré par CCT).</p>
          </Section>

          <Section title="7. Sous-traitants">
            <p className="font-semibold text-[#0f172a]">7.1 Partenaires de collecte (sous-traitants ultérieurs)</p>
            <p className="mt-1">
              Les PME partenaires du réseau MS Conseils collectent les données sur le terrain.
              Elles sont encadrées par une convention de partenariat incluant un DPA miroir
              et soumises à certification qualité continue.
            </p>
            <p className="mt-1">
              La liste des Partenaires actifs est consultable sur la{" "}
              <a href="/partners" className="text-blue-400">page réseau</a>.
            </p>

            <p className="font-semibold text-[#0f172a] mt-4">7.2 Prestataires techniques</p>
            <div className="mt-2 rounded-lg border border-[#e2e8f0] overflow-hidden">
              <table className="w-full text-xs">
                <thead className="bg-[#f1f5f9]">
                  <tr>
                    <th className="px-3 py-2 text-left">Prestataire</th>
                    <th className="px-3 py-2 text-left">Finalité</th>
                    <th className="px-3 py-2 text-left">Localisation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  <tr><td className="px-3 py-2">Vercel</td><td className="px-3 py-2">Hébergement applicatif</td><td className="px-3 py-2">UE (fra1)</td></tr>
                  <tr><td className="px-3 py-2">Brevo (Sendinblue)</td><td className="px-3 py-2">Emails transactionnels</td><td className="px-3 py-2">France</td></tr>
                  <tr><td className="px-3 py-2">Twilio</td><td className="px-3 py-2">SMS transactionnels</td><td className="px-3 py-2">UE + USA (CCT)</td></tr>
                  <tr><td className="px-3 py-2">Stripe</td><td className="px-3 py-2">Webhooks paiement</td><td className="px-3 py-2">UE + USA (CCT)</td></tr>
                  <tr><td className="px-3 py-2">Turso (LibSQL)</td><td className="px-3 py-2">Base de données</td><td className="px-3 py-2">UE (fra)</td></tr>
                </tbody>
              </table>
            </div>
          </Section>

          <Section title="8. Sécurité des données">
            <ul className="list-disc pl-5 space-y-1">
              <li>Chiffrement des données en transit (TLS 1.3)</li>
              <li>Chiffrement des données sensibles au repos (IBAN, mots de passe hashés bcrypt)</li>
              <li>Authentification par JWT avec expiration 8h</li>
              <li>Isolation multi-tenant des données entre organisations</li>
              <li>Journalisation des accès et actions sensibles</li>
              <li>Tests de sécurité réguliers</li>
            </ul>
          </Section>

          <Section title="9. Vos droits (RGPD)">
            <p>Conformément au RGPD, vous disposez des droits suivants :</p>
            <ul className="list-disc pl-5 space-y-1 mt-2">
              <li><strong>Accès :</strong> obtenir une copie de vos données</li>
              <li><strong>Rectification :</strong> corriger des données inexactes</li>
              <li><strong>Effacement :</strong> demander la suppression de vos données</li>
              <li><strong>Portabilité :</strong> recevoir vos données dans un format structuré</li>
              <li><strong>Opposition :</strong> vous opposer à certains traitements</li>
              <li><strong>Limitation :</strong> demander la suspension d&apos;un traitement</li>
            </ul>
            <p className="mt-3">
              Pour exercer vos droits : <strong>dpo@f2f-manager.fr</strong>
            </p>
            <p className="mt-1">
              Délai de réponse : 30 jours maximum.
            </p>
            <p className="mt-3">
              En cas de litige, vous pouvez saisir la CNIL :
              <a href="https://www.cnil.fr" className="text-blue-400 ml-1">www.cnil.fr</a>
            </p>
          </Section>

          <Section title="10. Cookies">
            <p>La plateforme utilise uniquement des cookies techniques strictement nécessaires :</p>
            <ul className="list-disc pl-5 space-y-1 mt-2">
              <li><code className="text-xs bg-white/10 px-1 rounded">f2f-token</code> : session d&apos;authentification (httpOnly, 8h)</li>
            </ul>
            <p className="mt-2">
              Aucun cookie publicitaire ou de tracking n&apos;est utilisé.
              Aucun consentement cookies n&apos;est requis pour les cookies strictement nécessaires
              (Art. 82 de la Loi Informatique et Libertés).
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

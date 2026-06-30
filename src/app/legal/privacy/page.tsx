export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-white">
      <div className="max-w-3xl mx-auto px-6 py-16">
        <h1 className="text-3xl font-bold mb-2">Politique de confidentialité</h1>
        <p className="text-sm text-slate-400 mb-8">Dernière mise à jour : janvier 2027</p>

        <div className="space-y-8 text-sm text-slate-600 leading-relaxed">
          <Section title="1. Responsable du traitement">
            <p>
              MS Conseils (SIREN 939 086 773, RCS Metz) est responsable du traitement
              des données personnelles collectées via la plateforme F2F Manager.
            </p>
            <p>Siège : 11 Rue du Pigeonnier, 57070 Metz</p>
            <p>Contact DPO : dpo@f2f-manager.fr</p>
          </Section>

          <Section title="2. Données collectées">
            <p>Nous collectons les catégories de données suivantes :</p>
            <ul className="list-disc pl-5 space-y-1 mt-2">
              <li><strong>Utilisateurs (recruteurs, managers) :</strong> nom, prénom, email professionnel, rôle, organisation</li>
              <li><strong>Donateurs (adhésions) :</strong> nom, prénom, email, téléphone, adresse, IBAN</li>
              <li><strong>Données de navigation :</strong> logs de connexion, adresse IP (anonymisée)</li>
              <li><strong>Données terrain :</strong> géolocalisation des check-ins (avec consentement)</li>
            </ul>
          </Section>

          <Section title="3. Finalités du traitement">
            <ul className="list-disc pl-5 space-y-1">
              <li>Gestion des campagnes de collecte face-to-face</li>
              <li>Suivi de la qualité et de la rétention des adhésions</li>
              <li>Facturation entre prestataires et ONG</li>
              <li>Pilotage de la performance des équipes terrain</li>
              <li>Sécurité et prévention de la fraude</li>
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
            <p>Les données sont accessibles uniquement :</p>
            <ul className="list-disc pl-5 space-y-1 mt-2">
              <li>Aux équipes internes habilitées de F2F Manager</li>
              <li>À l&apos;ONG partenaire concernée (données donateurs validées)</li>
              <li>Aux sous-traitants techniques (hébergement, email) — voir liste ci-dessous</li>
            </ul>
            <p className="mt-2">Aucun transfert hors UE n&apos;est effectué.</p>
          </Section>

          <Section title="7. Sous-traitants">
            <div className="mt-2 rounded-lg border border-slate-200 overflow-hidden">
              <table className="w-full text-xs">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-3 py-2 text-left">Prestataire</th>
                    <th className="px-3 py-2 text-left">Finalité</th>
                    <th className="px-3 py-2 text-left">Localisation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  <tr><td className="px-3 py-2">[Hébergeur]</td><td className="px-3 py-2">Hébergement</td><td className="px-3 py-2">France</td></tr>
                  <tr><td className="px-3 py-2">[Email provider]</td><td className="px-3 py-2">Emails transactionnels</td><td className="px-3 py-2">UE</td></tr>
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
              <li><code className="text-xs bg-slate-100 px-1 rounded">f2f-token</code> : session d&apos;authentification (httpOnly, 8h)</li>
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
      <h2 className="text-lg font-bold text-white mb-3">{title}</h2>
      <div>{children}</div>
    </div>
  )
}

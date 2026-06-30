export default function CGUPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-white">
      <div className="max-w-3xl mx-auto px-6 py-16">
        <h1 className="text-3xl font-bold mb-2">Conditions Générales d&apos;Utilisation</h1>
        <p className="text-sm text-slate-400 mb-8">Dernière mise à jour : janvier 2027</p>

        <div className="space-y-8 text-sm text-slate-600 leading-relaxed">
          <Section title="1. Objet">
            <p>
              Les présentes Conditions Générales d&apos;Utilisation (CGU) régissent
              l&apos;accès et l&apos;utilisation de la plateforme F2F Manager, éditée
              par MS Conseils (SIREN 939 086 773, RCS Metz), dont le siège est
              situé au 11 Rue du Pigeonnier, 57070 Metz.
            </p>
          </Section>

          <Section title="2. Accès à la plateforme">
            <p>
              L&apos;accès à la plateforme est réservé aux utilisateurs disposant
              d&apos;un compte créé par un administrateur de leur organisation.
              Chaque utilisateur est responsable de la confidentialité de ses
              identifiants.
            </p>
          </Section>

          <Section title="3. Description du service">
            <p>F2F Manager propose les services suivants :</p>
            <ul className="list-disc pl-5 space-y-1 mt-2">
              <li>Gestion des campagnes de collecte face-to-face</li>
              <li>Enregistrement et suivi des adhésions</li>
              <li>Scoring qualité et prédiction d&apos;attrition</li>
              <li>Facturation et pilotage financier</li>
              <li>Gestion des équipes terrain</li>
              <li>Reporting et analytics</li>
            </ul>
          </Section>

          <Section title="4. Obligations de l'utilisateur">
            <ul className="list-disc pl-5 space-y-1">
              <li>Fournir des informations exactes et à jour</li>
              <li>Ne pas partager ses identifiants de connexion</li>
              <li>Respecter la réglementation en vigueur (RGPD, droit de la consommation)</li>
              <li>Ne pas tenter d&apos;accéder aux données d&apos;autres organisations</li>
              <li>Signaler immédiatement toute faille de sécurité constatée</li>
            </ul>
          </Section>

          <Section title="5. Données personnelles des donateurs">
            <p>
              L&apos;utilisateur s&apos;engage à collecter les données des donateurs
              dans le respect du RGPD, notamment en obtenant leur consentement
              éclairé et en les informant de leurs droits. L&apos;utilisateur est
              co-responsable du traitement des données collectées sur le terrain.
            </p>
          </Section>

          <Section title="6. Propriété intellectuelle">
            <p>
              La plateforme, son code source, son design et ses algorithmes
              (notamment le Quality Engine) sont la propriété exclusive de
              F2F Manager SAS. Toute reproduction, modification ou exploitation
              non autorisée est interdite.
            </p>
          </Section>

          <Section title="7. Disponibilité">
            <p>
              F2F Manager s&apos;engage à une disponibilité de 99.5% (hors maintenance
              planifiée). Les maintenances sont communiquées 48h à l&apos;avance.
              Pour les clients Enterprise, le SLA est de 99.9%.
            </p>
          </Section>

          <Section title="8. Responsabilité">
            <p>
              F2F Manager ne saurait être tenu responsable des dommages indirects,
              pertes de données résultant d&apos;une utilisation non conforme, ou
              interruptions liées à des causes extérieures (hébergeur, réseau).
            </p>
            <p className="mt-2">
              La responsabilité de F2F Manager est plafonnée au montant des
              sommes versées par le client au cours des 12 derniers mois.
            </p>
          </Section>

          <Section title="9. Résiliation">
            <p>
              Chaque partie peut résilier le contrat avec un préavis de 30 jours.
              En cas de manquement grave, la résiliation peut être immédiate.
              À la résiliation, les données de l&apos;utilisateur sont exportables
              pendant 30 jours, puis supprimées.
            </p>
          </Section>

          <Section title="10. Droit applicable">
            <p>
              Les présentes CGU sont régies par le droit français. En cas de
              litige, les tribunaux de Paris sont compétents, sauf disposition
              légale contraire.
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

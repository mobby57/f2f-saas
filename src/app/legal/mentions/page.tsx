export default function MentionsLegalesPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-white">
      <div className="max-w-3xl mx-auto px-6 py-16">
        <h1 className="text-3xl font-bold mb-8">Mentions légales</h1>

        <div className="space-y-8 text-sm text-slate-600 leading-relaxed">
          <Section title="Éditeur du site">
            <p>F2F Manager SAS</p>
            <p>Adresse : [Adresse du siège social]</p>
            <p>SIRET : [Numéro SIRET]</p>
            <p>RCS : [Ville] B [Numéro]</p>
            <p>Capital social : [Montant] €</p>
            <p>Directeur de la publication : [Nom du dirigeant]</p>
            <p>Email : contact@f2f-manager.fr</p>
          </Section>

          <Section title="Hébergement">
            <p>Le site est hébergé en France par :</p>
            <p>[Nom de l&apos;hébergeur]</p>
            <p>[Adresse de l&apos;hébergeur]</p>
            <p>Les données sont stockées exclusivement sur des serveurs situés en Union Européenne.</p>
          </Section>

          <Section title="Propriété intellectuelle">
            <p>
              L&apos;ensemble des contenus (textes, images, code source, base de données)
              présents sur ce site est protégé par le droit d&apos;auteur et le droit
              des bases de données. Toute reproduction sans autorisation préalable
              est interdite.
            </p>
          </Section>

          <Section title="Responsabilité">
            <p>
              F2F Manager s&apos;efforce de fournir des informations exactes et à jour.
              Toutefois, la société ne saurait être tenue responsable des erreurs,
              omissions ou résultats obtenus suite à l&apos;utilisation de ces informations.
            </p>
          </Section>

          <Section title="Délégué à la Protection des Données (DPO)">
            <p>Nom : [Nom du DPO]</p>
            <p>Email : dpo@f2f-manager.fr</p>
            <p>
              Pour toute question relative à la protection de vos données personnelles,
              vous pouvez contacter notre DPO à l&apos;adresse ci-dessus.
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
      <div className="space-y-1">{children}</div>
    </div>
  )
}

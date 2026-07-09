export default function MentionsLegalesPage() {
  return (
    <div className="min-h-screen bg-[#f8fafc] text-[#0f172a]">
      <div className="max-w-3xl mx-auto px-6 py-16">
        <h1 className="text-3xl font-bold mb-8">Mentions légales</h1>

        <div className="space-y-8 text-sm text-[#334155] leading-relaxed">
          <Section title="Éditeur du site">
            <p><strong>MS Conseils</strong></p>
            <p>11 Rue du Pigeonnier, 57070 Metz, France</p>
            <p>SIREN : 939 086 773</p>
            <p>RCS Metz</p>
            <p>Capital social : 2,00 €</p>
            <p>Co-gérants : Moro SIDIBE &amp; Sarra BOUDJELLAL</p>
            <p>Email : contact@f2f-manager.fr</p>
          </Section>

          <Section title="Activité">
            <p>
              Conseil et assistance aux entreprises dans les domaines du digital
              et de l&apos;insertion sociale et professionnelle.
            </p>
          </Section>

          <Section title="Hébergement">
            <p>Le site est hébergé en France / Union Européenne.</p>
            <p>
              Les données sont stockées exclusivement sur des serveurs situés
              en Union Européenne, conformément au RGPD.
            </p>
          </Section>

          <Section title="Propriété intellectuelle">
            <p>
              L&apos;ensemble des contenus (textes, images, code source, base de données,
              algorithmes dont le Quality Engine) présents sur ce site est la propriété
              exclusive de MS Conseils. Toute reproduction sans autorisation préalable
              est interdite.
            </p>
          </Section>

          <Section title="Responsabilité">
            <p>
              MS Conseils s&apos;efforce de fournir des informations exactes et à jour.
              Toutefois, la société ne saurait être tenue responsable des erreurs,
              omissions ou résultats obtenus suite à l&apos;utilisation de ces informations.
            </p>
          </Section>

          <Section title="Délégué à la Protection des Données (DPO)">
            <p>Contact DPO : dpo@f2f-manager.fr</p>
            <p>
              Pour toute question relative à la protection de vos données personnelles,
              vous pouvez nous contacter à l&apos;adresse ci-dessus.
            </p>
          </Section>

          <Section title="Immatriculation">
            <p>SIREN : 939 086 773</p>
            <p>RCS : Metz</p>
            <p>Date d&apos;immatriculation : 13/02/2025</p>
            <p>Greffe du Tribunal Judiciaire de Metz</p>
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
      <div className="space-y-1">{children}</div>
    </div>
  )
}

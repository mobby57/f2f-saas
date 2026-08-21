import Link from "next/link"

export function PricingSection() {
  return (
    <section id="pricing" className="py-24 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <span className="text-xs uppercase tracking-widest text-blue-400 font-medium">Tarification</span>
          <h2 className="text-4xl font-bold mt-4">Simple. Transparent. Scalable.</h2>
          <p className="text-slate-500 mt-4 max-w-xl mx-auto text-lg">
            Commencez petit, évoluez sans limite. Pas de frais cachés.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {/* Starter */}
          <PricingCard
            name="Starter"
            price="149"
            period="/mois"
            description="Pour les petites agences débutantes"
            features={[
              "5 recruteurs",
              "3 campagnes",
              "Dashboard recruteur + manager",
              "Validation IBAN",
              "Support email",
            ]}
            cta="Commencer"
            ctaStyle="border"
          />

          {/* Pro — highlighted */}
          <PricingCard
            name="Pro"
            price="499"
            period="/mois"
            description="Pour les agences en croissance"
            features={[
              "30 recruteurs",
              "15 campagnes",
              "Quality Engine (attrition)",
              "Facturation automatique",
              "Mode offline + PWA",
              "Emails automation",
              "API & webhooks",
            ]}
            cta="Essai gratuit 14j"
            ctaStyle="gradient"
            highlighted
            badge="Populaire"
          />

          {/* Enterprise */}
          <PricingCard
            name="Enterprise"
            price="1 299"
            period="/mois"
            description="Pour les leaders du secteur"
            features={[
              "Recruteurs illimités",
              "Multi-tenant (sous-agences)",
              "Portail client ONG",
              "IA prédiction attrition",
              "SLA 99.9% + support dédié",
              "Export FEC + audit RGPD",
              "Account manager",
            ]}
            cta="Nous contacter"
            ctaStyle="border"
          />
        </div>

        <p className="text-center text-sm text-slate-400 mt-10">
          Tous les plans incluent : hébergement France 🇫🇷 · chiffrement · RGPD · mises à jour illimitées
        </p>
      </div>
    </section>
  )
}

function PricingCard({
  name,
  price,
  period,
  description,
  features,
  cta,
  ctaStyle,
  highlighted,
  badge,
}: {
  name: string
  price: string
  period: string
  description: string
  features: string[]
  cta: string
  ctaStyle: "gradient" | "border"
  highlighted?: boolean
  badge?: string
}) {
  return (
    <div
      className={`relative rounded-2xl p-8 transition-all duration-300 ${
        highlighted
          ? "border-2 border-blue-500/40 bg-gradient-to-b from-blue-950/30 to-transparent shadow-xl shadow-blue-900/10 scale-[1.02]"
          : "border border-white/[0.06] bg-white/[0.02] hover:border-slate-200"
      }`}
    >
      {badge && (
        <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 text-xs font-medium shadow-lg">
          {badge}
        </span>
      )}

      <h3 className="text-lg font-bold">{name}</h3>
      <p className="text-sm text-slate-400 mt-1">{description}</p>

      <div className="mt-6">
        <span className="text-4xl font-bold">{price} €</span>
        <span className="text-slate-500 text-sm">{period}</span>
      </div>

      <ul className="mt-8 space-y-3">
        {features.map((f) => (
          <li key={f} className="flex items-start gap-3 text-sm">
            <svg className="w-4 h-4 text-blue-400 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
            <span className="text-slate-600">{f}</span>
          </li>
        ))}
      </ul>

      <Link
        href="/login"
        className={`block w-full text-center mt-8 py-3 px-6 rounded-xl font-semibold text-sm transition-all ${
          ctaStyle === "gradient"
            ? "bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 shadow-lg shadow-blue-600/20"
            : "border border-slate-200 hover:border-slate-300 hover:bg-slate-50"
        }`}
      >
        {cta}
      </Link>
    </div>
  )
}

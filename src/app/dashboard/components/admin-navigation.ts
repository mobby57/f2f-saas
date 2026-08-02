export type AdminNavigationSection = {
  section: string
  items: Array<{
    href: string
    label: string
    icon: string
  }>
}

export const ADMIN_NAVIGATION: AdminNavigationSection[] = [
  {
    section: "Orchestrateur",
    items: [
      { href: "/dashboard/orchestrator", label: "Vue réseau", icon: "🎛️" },
      { href: "/dashboard/orchestrator/contracts", label: "Contrats ONG", icon: "📄" },
      { href: "/dashboard/orchestrator/contracts/new", label: "Nouveau contrat", icon: "➕" },
      { href: "/dashboard/orchestrator/applications", label: "Candidatures PME", icon: "📋" },
      { href: "/dashboard/orchestrator/portfolio", label: "Portefeuille PME", icon: "🗂️" },
      { href: "/dashboard/orchestrator/accompaniment", label: "Accompagnement", icon: "🎓" },
      { href: "/dashboard/orchestrator/partners", label: "Réseau partenaires", icon: "🤝" },
    ],
  },
  {
    section: "Opérations",
    items: [
      { href: "/dashboard/campaigns", label: "Campagnes", icon: "🎯" },
      { href: "/dashboard/adhesions", label: "Adhésions", icon: "📋" },
      { href: "/dashboard/missions", label: "Missions", icon: "📍" },
      { href: "/dashboard/teams", label: "Équipes", icon: "👥" },
      { href: "/dashboard/transparency", label: "Transparence", icon: "🔍" },
      { href: "/dashboard/benchmark", label: "Benchmark", icon: "📊" },
    ],
  },
  {
    section: "Finance & Qualité",
    items: [
      { href: "/dashboard/billing", label: "Facturation", icon: "💰" },
      { href: "/dashboard/quality", label: "Qualité", icon: "✅" },
      { href: "/dashboard/automation", label: "Automation", icon: "⚡" },
      { href: "/dashboard/alerts", label: "Alertes", icon: "🔔" },
      { href: "/dashboard/rgpd", label: "RGPD", icon: "🔒" },
      { href: "/dashboard/settings/data-access", label: "Accès données formulaires", icon: "🛡️" },
      { href: "/dashboard/settings", label: "Paramètres", icon: "⚙️" },
    ],
  },
]

export const ADMIN_NAVIGATION_ITEMS = ADMIN_NAVIGATION.flatMap((section) =>
  section.items.map((item) => ({ ...item, section: section.section }))
)

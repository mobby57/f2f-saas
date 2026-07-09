"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

interface SidebarProps {
  user: {
    name: string
    email: string
    role: "ADMIN" | "MANAGER" | "FIELD" | "CLIENT"
  }
}

interface NavItem {
  href: string
  label: string
  icon: string
  roles: string[]
}

const NAV_ITEMS: NavItem[] = [
  // Commun
  { href: "/dashboard", label: "Accueil", icon: "🏠", roles: ["ADMIN", "MANAGER", "FIELD", "CLIENT"] },

  // Recruteur terrain
  { href: "/dashboard/adhesions/new", label: "Nouvelle adhésion", icon: "➕", roles: ["FIELD"] },
  { href: "/dashboard/my-day", label: "Ma journée", icon: "📊", roles: ["FIELD"] },
  { href: "/dashboard/my-missions", label: "Mes missions", icon: "📍", roles: ["FIELD"] },

  // Manager (Partenaire)
  { href: "/dashboard/partner", label: "Mon réseau", icon: "🤝", roles: ["MANAGER"] },
  { href: "/dashboard/partner/contracts", label: "Mes contrats", icon: "📄", roles: ["MANAGER"] },
  { href: "/dashboard/partner/invoices", label: "Mes factures", icon: "💰", roles: ["MANAGER"] },
  { href: "/dashboard/team", label: "Mon équipe", icon: "👥", roles: ["MANAGER"] },
  { href: "/dashboard/missions", label: "Missions", icon: "📍", roles: ["MANAGER", "ADMIN"] },
  { href: "/dashboard/performance", label: "Performance", icon: "📈", roles: ["MANAGER", "ADMIN"] },
  { href: "/dashboard/quality", label: "Qualité", icon: "✅", roles: ["MANAGER", "ADMIN"] },
  { href: "/dashboard/certification", label: "Certification", icon: "🏅", roles: ["MANAGER"] },
  { href: "/dashboard/alerts", label: "Alertes", icon: "🔔", roles: ["MANAGER", "ADMIN"] },
  { href: "/dashboard/planning", label: "Planning", icon: "📅", roles: ["MANAGER", "ADMIN"] },

  // Orchestrateur (Admin = MS Conseil)
  { href: "/dashboard/orchestrator", label: "Orchestrateur", icon: "🎛️", roles: ["ADMIN"] },
  { href: "/dashboard/orchestrator/contracts", label: "Contrats ONG", icon: "📄", roles: ["ADMIN"] },
  { href: "/dashboard/orchestrator/applications", label: "Candidatures", icon: "📋", roles: ["ADMIN"] },
  { href: "/dashboard/orchestrator/accompaniment", label: "Accompagnement", icon: "🎓", roles: ["ADMIN"] },
  { href: "/dashboard/orchestrator/partners", label: "Réseau PME", icon: "🤝", roles: ["ADMIN"] },

  // Admin — opérationnel
  { href: "/dashboard/campaigns", label: "Campagnes", icon: "🎯", roles: ["ADMIN", "MANAGER"] },
  { href: "/dashboard/adhesions", label: "Adhésions", icon: "📋", roles: ["ADMIN", "MANAGER"] },
  { href: "/dashboard/billing", label: "Facturation", icon: "💰", roles: ["ADMIN"] },
  { href: "/dashboard/teams", label: "Équipes", icon: "👥", roles: ["ADMIN"] },
  { href: "/dashboard/quality", label: "Qualité", icon: "✅", roles: ["ADMIN", "MANAGER"] },
  { href: "/dashboard/automation", label: "Automation", icon: "⚡", roles: ["ADMIN", "MANAGER"] },

  // Client ONG
  { href: "/dashboard/client/portal", label: "Portail", icon: "🏢", roles: ["CLIENT"] },
  { href: "/dashboard/client/contracts", label: "Mes contrats", icon: "📄", roles: ["CLIENT"] },
  { href: "/dashboard/client/kpi", label: "Mes KPI", icon: "📊", roles: ["CLIENT"] },
  { href: "/dashboard/client/campaigns", label: "Campagnes", icon: "🎯", roles: ["CLIENT"] },
  { href: "/dashboard/client/reports", label: "Rapports", icon: "📄", roles: ["CLIENT"] },
  { href: "/dashboard/client/form-config", label: "Formulaires", icon: "📝", roles: ["CLIENT"] },
  { href: "/dashboard/client/audit", label: "Audit RGPD", icon: "🔒", roles: ["CLIENT"] },
]

export function Sidebar({ user }: SidebarProps) {
  const pathname = usePathname()

  const visibleItems = NAV_ITEMS.filter((item) => item.roles.includes(user.role))

  const roleLabels: Record<string, string> = {
    ADMIN: "Administrateur",
    MANAGER: "Manager",
    FIELD: "Recruteur",
    CLIENT: "Client ONG",
  }

  return (
    <aside className="hidden lg:flex lg:flex-col w-64 border-r border-white/10 bg-[#0d1117]">
      {/* Logo */}
      <div className="p-5 border-b border-white/10">
        <h1 className="text-lg font-bold tracking-tight">F2F<span className="text-blue-400">OS</span></h1>
        <p className="text-xs text-gray-500 mt-0.5">Field Fundraising Platform</p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto p-3 space-y-0.5" aria-label="Navigation principale">
        {visibleItems.map((item) => {
          const isActive = pathname === item.href ||
            (item.href !== "/dashboard" && pathname.startsWith(item.href))

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                isActive
                  ? "bg-blue-500/15 text-blue-400 font-medium"
                  : "text-gray-400 hover:text-white hover:bg-white/[0.05]"
              }`}
              aria-current={isActive ? "page" : undefined}
            >
              <span className="text-base" aria-hidden="true">{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          )
        })}
      </nav>

      {/* User info */}
      <div className="p-4 border-t border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center text-sm font-medium text-blue-400">
            {user.name.charAt(0)}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{user.name}</p>
            <p className="text-xs text-gray-500">{roleLabels[user.role]}</p>
          </div>
        </div>
      </div>
    </aside>
  )
}

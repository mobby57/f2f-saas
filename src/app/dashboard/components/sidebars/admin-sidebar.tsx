"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

interface Props {
  user: { name: string; role: string }
  branding?: { orgName?: string }
}

const NAV = [
  { section: "Orchestrateur", items: [
    { href: "/dashboard/orchestrator", label: "Vue réseau", icon: "🎛️" },
    { href: "/dashboard/orchestrator/contracts", label: "Contrats ONG", icon: "📄" },
    { href: "/dashboard/orchestrator/contracts/new", label: "Nouveau contrat", icon: "➕" },
    { href: "/dashboard/orchestrator/applications", label: "Candidatures PME", icon: "📋" },
    { href: "/dashboard/orchestrator/accompaniment", label: "Accompagnement", icon: "🎓" },
    { href: "/dashboard/orchestrator/partners", label: "Réseau partenaires", icon: "🤝" },
  ]},
  { section: "Opérations", items: [
    { href: "/dashboard/campaigns", label: "Campagnes", icon: "🎯" },
    { href: "/dashboard/adhesions", label: "Adhésions", icon: "📋" },
    { href: "/dashboard/missions", label: "Missions", icon: "📍" },
    { href: "/dashboard/teams", label: "Équipes", icon: "👥" },
  ]},
  { section: "Finance & Qualité", items: [
    { href: "/dashboard/billing", label: "Facturation", icon: "💰" },
    { href: "/dashboard/quality", label: "Qualité", icon: "✅" },
    { href: "/dashboard/automation", label: "Automation", icon: "⚡" },
    { href: "/dashboard/alerts", label: "Alertes", icon: "🔔" },
  ]},
  { section: "Outils", items: [
    { href: "/dashboard/simulation", label: "Simulation", icon: "📐" },
    { href: "/dashboard/onboarding", label: "Onboarding", icon: "🚀" },
    { href: "/dashboard/plan", label: "Plan 2027", icon: "📅" },
  ]},
]

export function AdminSidebar({ user, branding }: Props) {
  const pathname = usePathname()

  return (
    <aside className="flex flex-col w-64 h-full border-r border-white/10 bg-[#0d1117]">
      <div className="p-5 border-b border-white/10">
        <h1 className="text-lg font-bold tracking-tight text-white">F2F<span className="text-blue-400">Manager</span></h1>
        <p className="text-xs text-gray-500 mt-0.5">MS Conseil — Orchestrateur</p>
      </div>

      <nav className="flex-1 overflow-y-auto p-3 space-y-4" aria-label="Navigation admin">
        {NAV.map((section) => (
          <div key={section.section}>
            <p className="text-[10px] uppercase tracking-wider text-gray-500 px-3 mb-1">{section.section}</p>
            <div className="space-y-0.5">
              {section.items.map((item) => {
                const isActive = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href))
                return (
                  <Link key={item.href} href={item.href}
                    className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                      isActive ? "bg-blue-500/15 text-blue-400 font-medium" : "text-gray-400 hover:text-white hover:bg-white/[0.05]"
                    }`}>
                    <span className="text-base">{item.icon}</span>
                    <span>{item.label}</span>
                  </Link>
                )
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="p-4 border-t border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center text-sm font-medium text-blue-400">
            {user.name.charAt(0)}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">{user.name}</p>
            <p className="text-xs text-gray-500">Administrateur</p>
          </div>
        </div>
      </div>
    </aside>
  )
}

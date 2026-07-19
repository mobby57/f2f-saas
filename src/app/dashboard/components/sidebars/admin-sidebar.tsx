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
    { href: "/dashboard/orchestrator/portfolio", label: "Portefeuille PME", icon: "🗂️" },
    { href: "/dashboard/orchestrator/accompaniment", label: "Accompagnement", icon: "🎓" },
    { href: "/dashboard/orchestrator/partners", label: "Réseau partenaires", icon: "🤝" },
  ]},
  { section: "Opérations", items: [
    { href: "/dashboard/campaigns", label: "Campagnes", icon: "🎯" },
    { href: "/dashboard/adhesions", label: "Adhésions", icon: "📋" },
    { href: "/dashboard/missions", label: "Missions", icon: "📍" },
    { href: "/dashboard/teams", label: "Équipes", icon: "👥" },
    { href: "/dashboard/transparency", label: "Transparence", icon: "🔍" },
    { href: "/dashboard/benchmark", label: "Benchmark", icon: "📊" },
  ]},
  { section: "Finance & Qualité", items: [
    { href: "/dashboard/billing", label: "Facturation", icon: "💰" },
    { href: "/dashboard/quality", label: "Qualité", icon: "✅" },
    { href: "/dashboard/automation", label: "Automation", icon: "⚡" },
    { href: "/dashboard/alerts", label: "Alertes", icon: "🔔" },
    { href: "/dashboard/rgpd", label: "RGPD", icon: "🔒" },
    { href: "/dashboard/settings", label: "Paramètres", icon: "⚙️" },
  ]},
]

export function AdminSidebar({ user }: Props) {
  const pathname = usePathname()

  return (
    <aside className="flex flex-col w-64 h-full border-r border-slate-200 bg-slate-800">
      <div className="p-5 border-b border-slate-700">
        <h1 className="text-lg font-bold text-white">F2F Manager</h1>
        <p className="text-xs text-slate-400 mt-0.5">MS Conseil — Admin</p>
      </div>

      <nav className="flex-1 overflow-y-auto p-3 space-y-5">
        {NAV.map((section) => (
          <div key={section.section}>
            <p className="text-[10px] uppercase tracking-wider text-slate-400 px-3 mb-1.5 font-semibold">{section.section}</p>
            <div className="space-y-0.5">
              {section.items.map((item) => {
                const isActive = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href))
                return (
                  <Link key={item.href} href={item.href}
                    className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                      isActive ? "bg-white/10 text-white font-medium" : "text-slate-300 hover:text-white hover:bg-white/5"
                    }`}>
                    <span className="text-sm">{item.icon}</span>
                    <span>{item.label}</span>
                  </Link>
                )
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-700">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-sm font-medium text-white">
            {user.name.charAt(0)}
          </div>
          <div>
            <p className="text-sm font-medium text-white">{user.name}</p>
            <p className="text-xs text-slate-400">Administrateur</p>
          </div>
        </div>
      </div>
    </aside>
  )
}

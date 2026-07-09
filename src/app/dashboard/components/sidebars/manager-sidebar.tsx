"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

interface Props {
  user: { name: string; role: string }
  branding?: { orgName?: string }
}

const NAV = [
  { section: "Mon entreprise", items: [
    { href: "/dashboard/partner", label: "Tableau de bord", icon: "🏠" },
    { href: "/dashboard/partner/contracts", label: "Mes contrats", icon: "📄" },
    { href: "/dashboard/partner/invoices", label: "Factures & rétrocession", icon: "💰" },
    { href: "/dashboard/certification", label: "Ma certification", icon: "🏅" },
  ]},
  { section: "Terrain", items: [
    { href: "/dashboard/team", label: "Mon équipe", icon: "👥" },
    { href: "/dashboard/missions", label: "Missions", icon: "📍" },
    { href: "/dashboard/missions/new", label: "Nouvelle mission", icon: "➕" },
    { href: "/dashboard/planning", label: "Planning", icon: "📅" },
    { href: "/dashboard/adhesions/new", label: "Saisir une adhésion", icon: "✍️" },
  ]},
  { section: "Performance", items: [
    { href: "/dashboard/adhesions", label: "Adhésions", icon: "📋" },
    { href: "/dashboard/performance", label: "Performance", icon: "📈" },
    { href: "/dashboard/quality", label: "Qualité", icon: "✅" },
    { href: "/dashboard/alerts", label: "Alertes", icon: "🔔" },
  ]},
  { section: "Paramètres", items: [
    { href: "/dashboard/campaigns", label: "Campagnes", icon: "🎯" },
    { href: "/dashboard/automation", label: "Automation", icon: "⚡" },
    { href: "/dashboard/onboarding", label: "Onboarding", icon: "🚀" },
  ]},
]

export function ManagerSidebar({ user, branding }: Props) {
  const pathname = usePathname()

  return (
    <aside className="flex flex-col w-64 h-full border-r border-emerald-900/20 bg-[#0f1419]">
      <div className="p-5 border-b border-white/10">
        <h1 className="text-lg font-bold tracking-tight text-white">
          {branding?.orgName || "F2F Manager"}
        </h1>
        <p className="text-xs text-emerald-400/70 mt-0.5">Espace partenaire</p>
      </div>

      <nav className="flex-1 overflow-y-auto p-3 space-y-4">
        {NAV.map((section) => (
          <div key={section.section}>
            <p className="text-[10px] uppercase tracking-wider text-gray-500 px-3 mb-1">{section.section}</p>
            <div className="space-y-0.5">
              {section.items.map((item) => {
                const isActive = pathname === item.href || (item.href !== "/dashboard/partner" && pathname.startsWith(item.href))
                return (
                  <Link key={item.href} href={item.href}
                    className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                      isActive ? "bg-emerald-500/15 text-emerald-400 font-medium" : "text-gray-400 hover:text-white hover:bg-white/[0.05]"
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
          <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center text-sm font-medium text-emerald-400">
            {user.name.charAt(0)}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">{user.name}</p>
            <p className="text-xs text-gray-500">Manager partenaire</p>
          </div>
        </div>
      </div>
    </aside>
  )
}

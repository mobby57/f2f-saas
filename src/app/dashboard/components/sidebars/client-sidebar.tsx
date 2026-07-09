"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

interface Props {
  user: { name: string; role: string }
  branding?: { orgName?: string; primaryColor?: string; logoUrl?: string }
}

const NAV = [
  { section: "Suivi", items: [
    { href: "/dashboard/client/portal", label: "Tableau de bord", icon: "📊" },
    { href: "/dashboard/client/contracts", label: "Mes contrats", icon: "📄" },
    { href: "/dashboard/client/kpi", label: "Indicateurs qualité", icon: "✅" },
    { href: "/dashboard/client/campaigns", label: "Campagnes en cours", icon: "🎯" },
  ]},
  { section: "Données", items: [
    { href: "/dashboard/client/reports", label: "Rapports", icon: "📑" },
    { href: "/dashboard/client/audit", label: "Audit RGPD", icon: "🔒" },
  ]},
  { section: "Configuration", items: [
    { href: "/dashboard/client/form-config", label: "Formulaires de collecte", icon: "📝" },
  ]},
]

export function ClientSidebar({ user, branding }: Props) {
  const pathname = usePathname()
  const accentColor = branding?.primaryColor || "indigo"

  return (
    <aside className="flex flex-col w-64 h-full border-r border-slate-200 bg-white">
      {/* Header avec branding ONG */}
      <div className="p-5 border-b border-slate-100">
        {branding?.logoUrl ? (
          <img src={branding.logoUrl} alt={branding.orgName} className="h-8 mb-1" />
        ) : (
          <h1 className="text-lg font-bold tracking-tight text-slate-800">
            {branding?.orgName || "Portail Client"}
          </h1>
        )}
        <p className="text-xs text-slate-400 mt-0.5">Portail de suivi — F2F Manager</p>
      </div>

      <nav className="flex-1 overflow-y-auto p-3 space-y-4">
        {NAV.map((section) => (
          <div key={section.section}>
            <p className="text-[10px] uppercase tracking-wider text-slate-400 px-3 mb-1 font-medium">{section.section}</p>
            <div className="space-y-0.5">
              {section.items.map((item) => {
                const isActive = pathname === item.href || (item.href !== "/dashboard/client/portal" && pathname.startsWith(item.href))
                return (
                  <Link key={item.href} href={item.href}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                      isActive
                        ? "bg-indigo-50 text-indigo-700 font-medium border border-indigo-100"
                        : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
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

      {/* Footer avec info */}
      <div className="p-4 border-t border-slate-100">
        <div className="bg-slate-50 rounded-lg p-3 text-center mb-3">
          <p className="text-xs text-slate-500">Besoin d'aide ?</p>
          <a href="mailto:support@f2f-manager.fr" className="text-xs text-indigo-600 hover:underline">
            support@f2f-manager.fr
          </a>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-sm font-medium text-indigo-600">
            {user.name.charAt(0)}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-slate-800 truncate">{user.name}</p>
            <p className="text-xs text-slate-400">Client ONG</p>
          </div>
        </div>
      </div>
    </aside>
  )
}

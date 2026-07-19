import Link from "next/link"
import type { SessionUser } from "@/lib/auth"

const navItems = [
  { label: "Dashboard", href: "/dashboard", icon: "📊" },
  { label: "Campagnes", href: "/dashboard/campaigns", icon: "🎯" },
  { label: "Adhésions", href: "/dashboard/adhesions", icon: "🤝" },
  { label: "Missions", href: "/dashboard/missions", icon: "📍" },
  { label: "Qualité", href: "/dashboard/quality", icon: "⭐" },
  { label: "Facturation", href: "/dashboard/billing", icon: "💰" },
  { label: "Équipes", href: "/dashboard/teams", icon: "👥" },
]

const managerItems = [
  { label: "Ma journée", href: "/dashboard/my-day", icon: "☀️" },
  { label: "Performance", href: "/dashboard/performance", icon: "📈" },
  { label: "Benchmark", href: "/dashboard/manager/benchmark", icon: "🏆" },
]

const clientItems = [
  { label: "Portail", href: "/dashboard/client/portal", icon: "🏠" },
  { label: "KPIs", href: "/dashboard/client/kpi", icon: "📊" },
  { label: "Campagnes", href: "/dashboard/client/campaigns", icon: "🎯" },
  { label: "Rapports", href: "/dashboard/client/reports", icon: "📄" },
  { label: "Audit", href: "/dashboard/client/audit", icon: "🔍" },
  { label: "Formulaire", href: "/dashboard/client/form-config", icon: "📝" },
]

const adminItems = [
  { label: "Orchestrateur", href: "/dashboard/orchestrator", icon: "🎛️" },
  { label: "Contrats", href: "/dashboard/orchestrator/contracts", icon: "📑" },
  { label: "Partenaires", href: "/dashboard/orchestrator/partners", icon: "🏢" },
  { label: "Candidatures", href: "/dashboard/orchestrator/applications", icon: "📬" },
  { label: "Automation", href: "/dashboard/automation", icon: "⚡" },
  { label: "Simulation", href: "/dashboard/simulation", icon: "🧮" },
  { label: "Marketplace", href: "/dashboard/admin/marketplace", icon: "🛒" },
]

const fieldItems = [
  { label: "Ma journée", href: "/dashboard/my-day", icon: "☀️" },
  { label: "Mes missions", href: "/dashboard/my-missions", icon: "📍" },
  { label: "Nouvelle adhésion", href: "/dashboard/adhesions/new", icon: "➕" },
]

export function Sidebar({ user }: { user?: SessionUser | null }) {
  const role = user?.role || "FIELD"

  let items = navItems
  if (role === "FIELD") items = fieldItems
  else if (role === "CLIENT") items = clientItems
  else if (role === "ADMIN") items = [...navItems, ...adminItems]
  else if (role === "MANAGER") items = [...managerItems, ...navItems]

  return (
    <aside className="w-64 shrink-0 h-screen flex flex-col bg-[#1e293b]">
      {/* Logo */}
      <div className="p-6 pb-4">
        <h1 className="text-xl font-bold text-white tracking-tight">
          F2F <span className="text-[#60a5fa]">Manager</span>
        </h1>
        <p className="text-xs text-[#94a3b8] mt-1">Pilotage terrain</p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 space-y-0.5 overflow-y-auto">
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-[#cbd5e1] hover:text-white hover:bg-white/[0.08] transition-colors"
          >
            <span className="text-base">{item.icon}</span>
            {item.label}
          </Link>
        ))}
      </nav>

      {/* Footer utilisateur */}
      <div className="p-4 border-t border-white/[0.08]">
        {user && (
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[#2563eb] flex items-center justify-center text-sm font-bold text-white">
              {user.name?.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-[#e2e8f0] truncate">{user.name}</p>
              <p className="text-xs text-[#94a3b8]">{user.role}</p>
            </div>
          </div>
        )}
      </div>
    </aside>
  )
}

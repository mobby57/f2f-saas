import Link from "next/link"
import type { SessionUser } from "@/lib/auth"

const navItems = [
  { label: "Dashboard", href: "/dashboard", icon: "📊" },
  { label: "Campagnes", href: "/dashboard/campaigns", icon: "🎯" },
  { label: "Adhésions", href: "/dashboard/donations", icon: "🤝" },
  { label: "Missions", href: "/dashboard/missions", icon: "📍" },
  { label: "Qualité", href: "/dashboard/quality", icon: "⭐" },
  { label: "Facturation", href: "/dashboard/billing", icon: "💰" },
  { label: "Équipes", href: "/dashboard/teams", icon: "👥" },
  { label: "Pricing", href: "/dashboard/pricing", icon: "📋" },
  { label: "Simulation", href: "/dashboard/simulation", icon: "📈" },
  { label: "Stratégie", href: "/dashboard/strategie", icon: "🧭" },
]

export function Sidebar({ user }: { user?: SessionUser | null }) {
  return (
    <aside className="w-64 shrink-0 h-screen flex flex-col bg-[#1e293b] text-white">
      {/* Logo */}
      <div className="p-6 pb-4">
        <h1 className="text-xl font-bold tracking-tight text-white">
          F2F <span className="text-blue-400">Manager</span>
        </h1>
        <p className="text-xs text-slate-400 mt-1">Pilotage terrain</p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 space-y-0.5 overflow-y-auto">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-slate-300 hover:text-white hover:bg-slate-700/60 transition-colors"
          >
            <span className="text-base">{item.icon}</span>
            {item.label}
          </Link>
        ))}
      </nav>

      {/* Footer utilisateur */}
      <div className="p-4 border-t border-slate-700/50">
        {user && (
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-xs font-bold">
              {user.name?.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-slate-200 truncate">{user.name}</p>
              <p className="text-xs text-slate-400">{user.role}</p>
            </div>
          </div>
        )}
      </div>
    </aside>
  )
}

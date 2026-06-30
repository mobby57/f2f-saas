import Link from "next/link"
import type { SessionUser } from "@/lib/auth"

const navItems = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "Campagnes", href: "/dashboard/campaigns" },
  { label: "Adhésions", href: "/dashboard/donations" },
  { label: "Qualité", href: "/dashboard/quality" },
  { label: "Facturation", href: "/dashboard/billing" },
  { label: "Pricing", href: "/dashboard/pricing" },
  { label: "Simulation", href: "/dashboard/simulation" },
  { label: "Stratégie", href: "/dashboard/strategie" },
]

export function Sidebar({ user }: { user?: SessionUser | null }) {
  return (
    <aside className="w-64 shrink-0 p-6 border-r border-white/10 flex flex-col">
      <h1 className="text-lg font-bold mb-8 tracking-tight">F2F Manager</h1>
      <nav className="space-y-1 flex-1">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="block px-3 py-2 rounded-lg text-sm text-gray-300 hover:text-white hover:bg-white/5 transition"
          >
            {item.label}
          </Link>
        ))}
      </nav>
      <div className="pt-4 border-t border-white/10 space-y-2">
        {user && (
          <div className="text-xs text-gray-400">
            <p className="font-medium text-gray-300">{user.name}</p>
            <p>{user.role}</p>
          </div>
        )}
        <p className="text-xs text-gray-600">v0.3.0 — Business</p>
      </div>
    </aside>
  )
}

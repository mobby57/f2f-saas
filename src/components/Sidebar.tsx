import Link from "next/link"

const navItems = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "Campagnes", href: "/dashboard/campaigns" },
  { label: "Adhésions", href: "/dashboard/donations" },
  { label: "Qualité", href: "/dashboard/quality" },
  { label: "Facturation", href: "/dashboard/billing" },
]

export function Sidebar() {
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
      <div className="pt-4 border-t border-white/10 text-xs text-gray-500">
        v0.1.0 — MVP
      </div>
    </aside>
  )
}

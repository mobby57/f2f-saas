"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

interface Props {
  user: { name: string; role: string }
  branding?: { orgName?: string }
}

const NAV = [
  { href: "/dashboard/my-day", label: "Ma journée", icon: "☀️" },
  { href: "/dashboard/my-missions", label: "Mes missions", icon: "📍" },
  { href: "/dashboard/adhesions/new", label: "Nouvelle adhésion", icon: "➕" },
  { href: "/dashboard/performance", label: "Ma performance", icon: "📈" },
]

export function FieldSidebar({ user, branding }: Props) {
  const pathname = usePathname()

  return (
    <aside className="flex flex-col w-64 h-full border-r border-slate-200 bg-slate-800">
      <div className="p-5 border-b border-slate-700">
        <h1 className="text-lg font-bold text-white">F2F Terrain</h1>
        <p className="text-xs text-slate-400 mt-0.5">{branding?.orgName || "Collecte face-à-face"}</p>
      </div>

      <nav className="flex-1 overflow-y-auto p-4 space-y-2">
        {NAV.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link key={item.href} href={item.href}
              className={`flex items-center gap-3 px-4 py-3.5 rounded-xl text-base transition-colors ${
                isActive ? "bg-white/10 text-white font-semibold" : "text-slate-300 hover:text-white hover:bg-white/5"
              }`}>
              <span className="text-xl">{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          )
        })}
      </nav>

      <div className="p-4 border-t border-slate-700">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-amber-500 flex items-center justify-center text-sm font-bold text-white">
            {user.name.charAt(0)}
          </div>
          <div>
            <p className="text-sm font-medium text-white">{user.name}</p>
            <p className="text-xs text-slate-400">Collecteur</p>
          </div>
        </div>
      </div>
    </aside>
  )
}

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
    <aside className="flex flex-col w-64 h-full border-r border-white/10 bg-[#111827]">
      <div className="p-5 border-b border-white/10">
        <h1 className="text-lg font-bold tracking-tight text-white">F2F<span className="text-amber-400">Terrain</span></h1>
        <p className="text-xs text-gray-500 mt-0.5">{branding?.orgName || "Collecte face-à-face"}</p>
      </div>

      <nav className="flex-1 overflow-y-auto p-3 space-y-1">
        {NAV.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link key={item.href} href={item.href}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition-colors ${
                isActive ? "bg-amber-500/15 text-amber-300 font-medium" : "text-gray-400 hover:text-white hover:bg-white/[0.05]"
              }`}>
              <span className="text-xl">{item.icon}</span>
              <span className="text-base">{item.label}</span>
            </Link>
          )
        })}
      </nav>

      {/* Quick stats */}
      <div className="p-4 border-t border-white/10 space-y-2">
        <div className="bg-amber-500/10 rounded-lg p-3 text-center">
          <p className="text-xs text-amber-400">Objectif du jour</p>
          <p className="text-2xl font-bold text-white">4</p>
          <p className="text-xs text-gray-500">adhésions</p>
        </div>
      </div>

      <div className="p-4 border-t border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-amber-500/20 flex items-center justify-center text-sm font-medium text-amber-400">
            {user.name.charAt(0)}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">{user.name}</p>
            <p className="text-xs text-gray-500">Collecteur terrain</p>
          </div>
        </div>
      </div>
    </aside>
  )
}

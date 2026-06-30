"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"

interface MobileNavProps {
  user: {
    name: string
    role: "ADMIN" | "MANAGER" | "FIELD" | "CLIENT"
  }
}

const MOBILE_ITEMS: Record<string, { href: string; label: string; icon: string }[]> = {
  FIELD: [
    { href: "/dashboard", label: "Accueil", icon: "🏠" },
    { href: "/dashboard/adhesions/new", label: "Adhésion", icon: "➕" },
    { href: "/dashboard/my-day", label: "Ma journée", icon: "📊" },
    { href: "/dashboard/my-missions", label: "Missions", icon: "📍" },
  ],
  MANAGER: [
    { href: "/dashboard", label: "Accueil", icon: "🏠" },
    { href: "/dashboard/team", label: "Équipe", icon: "👥" },
    { href: "/dashboard/alerts", label: "Alertes", icon: "🔔" },
    { href: "/dashboard/planning", label: "Planning", icon: "📅" },
  ],
  ADMIN: [
    { href: "/dashboard", label: "Accueil", icon: "🏠" },
    { href: "/dashboard/adhesions", label: "Adhésions", icon: "📋" },
    { href: "/dashboard/invoices", label: "Factures", icon: "🧾" },
    { href: "/dashboard/alerts", label: "Alertes", icon: "🔔" },
  ],
  CLIENT: [
    { href: "/dashboard", label: "Accueil", icon: "🏠" },
    { href: "/dashboard/client/kpi", label: "KPI", icon: "📊" },
    { href: "/dashboard/client/campaigns", label: "Campagnes", icon: "🎯" },
    { href: "/dashboard/client/reports", label: "Rapports", icon: "📄" },
  ],
}

export function MobileNav({ user }: MobileNavProps) {
  const pathname = usePathname()
  const items = MOBILE_ITEMS[user.role] ?? MOBILE_ITEMS.FIELD

  return (
    <nav
      className="lg:hidden fixed bottom-0 left-0 right-0 z-50 border-t border-slate-200 bg-slate-50/95 backdrop-blur-sm"
      aria-label="Navigation mobile"
    >
      <div className="flex items-center justify-around py-2">
        {items.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-lg transition-colors ${
                isActive ? "text-blue-400" : "text-slate-400"
              }`}
              aria-current={isActive ? "page" : undefined}
            >
              <span className="text-lg" aria-hidden="true">{item.icon}</span>
              <span className="text-[10px] font-medium">{item.label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}

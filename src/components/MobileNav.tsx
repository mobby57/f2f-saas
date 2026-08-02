"use client"

import { useState } from "react"
import Link from "next/link"
import type { SessionUser } from "@/lib/auth"
import { ADMIN_NAVIGATION } from "@/app/dashboard/components/admin-navigation"

const navItems = [
  { label: "Dashboard", href: "/dashboard", icon: "📊" },
  { label: "Campagnes", href: "/dashboard/campaigns", icon: "🎯" },
  { label: "Adhésions", href: "/dashboard/adhesions", icon: "🤝" },
  { label: "Missions", href: "/dashboard/missions", icon: "📍" },
  { label: "Qualité", href: "/dashboard/quality", icon: "⭐" },
  { label: "Facturation", href: "/dashboard/billing", icon: "💰" },
  { label: "Équipes", href: "/dashboard/teams", icon: "👥" },
]

export function MobileNav({ user }: { user?: SessionUser | null }) {
  const [open, setOpen] = useState(false)
  const items =
    user?.role === "ADMIN" ? ADMIN_NAVIGATION.flatMap((section) => section.items) : navItems

  return (
    <div className="lg:hidden">
      {/* Top bar */}
      <div className="flex items-center justify-between px-4 py-3 bg-white border-b border-slate-200 shadow-sm">
        <span className="font-bold text-slate-800">
          F2F <span className="text-blue-600">Manager</span>
        </span>
        <button
          onClick={() => setOpen(!open)}
          className="p-2 rounded-lg hover:bg-slate-100 transition text-slate-600"
          aria-label="Menu"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {open ? (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            ) : (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 6h16M4 12h16M4 18h16"
              />
            )}
          </svg>
        </button>
      </div>

      {/* Dropdown nav */}
      {open && (
        <nav className="absolute top-[53px] left-0 right-0 z-50 bg-white border-b border-slate-200 shadow-lg p-4 space-y-0.5">
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition"
            >
              <span>{item.icon}</span>
              {item.label}
            </Link>
          ))}
          {user && (
            <div className="pt-3 mt-3 border-t border-slate-200 text-xs text-slate-500">
              <p className="font-medium text-slate-700">{user.name}</p>
              <p>{user.role}</p>
            </div>
          )}
        </nav>
      )}
    </div>
  )
}

"use client"

import { useState } from "react"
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

export function MobileNav({ user }: { user?: SessionUser | null }) {
  const [open, setOpen] = useState(false)

  return (
    <div className="lg:hidden">
      {/* Top bar */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
        <span className="font-bold">F2F Manager</span>
        <button
          onClick={() => setOpen(!open)}
          className="p-2 rounded-lg hover:bg-white/5 transition"
          aria-label="Menu"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            {open ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
      </div>

      {/* Dropdown nav */}
      {open && (
        <nav className="absolute top-[53px] left-0 right-0 z-50 bg-[#0b0f19] border-b border-white/10 p-4 space-y-1">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="block px-3 py-2 rounded-lg text-sm text-gray-300 hover:text-white hover:bg-white/5 transition"
            >
              {item.label}
            </Link>
          ))}
          {user && (
            <div className="pt-3 mt-3 border-t border-white/10 text-xs text-gray-500">
              <p className="font-medium text-gray-300">{user.name}</p>
              <p>{user.role}</p>
            </div>
          )}
        </nav>
      )}
    </div>
  )
}

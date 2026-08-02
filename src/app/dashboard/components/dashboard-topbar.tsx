"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { ADMIN_NAVIGATION_ITEMS } from "./admin-navigation"

export function DashboardTopbar({ userName, role }: { userName: string; role: string }) {
  const pathname = usePathname()
  const current = ADMIN_NAVIGATION_ITEMS.filter(
    (item) => pathname === item.href || pathname.startsWith(`${item.href}/`)
  ).sort((left, right) => right.href.length - left.href.length)[0]

  return (
    <header className="flex min-h-16 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur lg:px-8">
      <div className="min-w-0">
        <p className="truncate text-xs font-medium uppercase tracking-[0.16em] text-slate-400">
          {current?.section ?? "Espace de travail"}
        </p>
        <div className="mt-0.5 flex items-center gap-2">
          {current && <span aria-hidden="true">{current.icon}</span>}
          <span className="truncate text-sm font-semibold text-slate-800">
            {current?.label ?? "Tableau de bord"}
          </span>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Link
          href="/dashboard/alerts"
          className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
        >
          Alertes
        </Link>
        <div className="hidden border-l border-slate-200 pl-3 text-right sm:block">
          <p className="text-sm font-medium text-slate-700">{userName}</p>
          <p className="text-xs text-slate-400">{role}</p>
        </div>
        <form action="/api/auth/logout" method="POST">
          <button
            type="submit"
            className="rounded-lg px-3 py-2 text-sm font-medium text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
            title="Déconnexion"
          >
            ↪ Sortir
          </button>
        </form>
      </div>
    </header>
  )
}

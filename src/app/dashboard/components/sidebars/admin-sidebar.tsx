"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { ADMIN_NAVIGATION } from "../admin-navigation"

interface Props {
  user: { name: string; role: string }
  branding?: { orgName?: string }
}

export function AdminSidebar({ user }: Props) {
  const pathname = usePathname()

  return (
    <aside className="flex h-full w-64 flex-col border-r border-slate-700 bg-slate-900">
      <div className="border-b border-slate-700 p-5">
        <h1 className="text-lg font-bold text-white">F2F Manager</h1>
        <p className="mt-0.5 text-xs text-slate-400">MS Conseil — Admin</p>
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto p-3" aria-label="Navigation administrateur">
        {ADMIN_NAVIGATION.map((section) => (
          <div key={section.section}>
            <p className="mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              {section.section}
            </p>
            <div className="space-y-0.5">
              {section.items.map((item) => {
                const isActive =
                  pathname === item.href ||
                  (item.href !== "/dashboard" && pathname.startsWith(item.href))

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
                      isActive
                        ? "bg-white/10 font-medium text-white"
                        : "text-slate-300 hover:bg-white/5 hover:text-white"
                    }`}
                  >
                    <span className="text-sm" aria-hidden="true">
                      {item.icon}
                    </span>
                    <span>{item.label}</span>
                  </Link>
                )
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-slate-700 p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-600 text-sm font-medium text-white">
            {user.name.charAt(0)}
          </div>
          <div>
            <p className="text-sm font-medium text-white">{user.name}</p>
            <p className="text-xs text-slate-400">Administrateur</p>
          </div>
        </div>
      </div>
    </aside>
  )
}

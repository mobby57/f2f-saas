import Link from "next/link"
import { getSession } from "@/lib/auth"
import { redirect } from "next/navigation"

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: "📊" },
  { name: "Campagnes", href: "/dashboard/campaigns", icon: "🎯" },
  { name: "Équipes", href: "/dashboard/teams", icon: "👥" },
  { name: "Adhésions", href: "/dashboard/adhesions", icon: "📋" },
  { name: "Missions", href: "/dashboard/missions", icon: "📍" },
  { name: "Facturation", href: "/dashboard/billing", icon: "💰" },
  { name: "Qualité", href: "/dashboard/quality", icon: "✅" },
]

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await getSession()
  if (!session) redirect("/login")

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col border-r border-white/10 bg-white/[0.02]">
        {/* Logo */}
        <div className="flex h-16 items-center gap-2 px-6 border-b border-white/10">
          <span className="text-xl font-bold tracking-tight">F2F</span>
          <span className="text-xs font-medium text-gray-500 bg-white/10 px-2 py-0.5 rounded-full">
            OS
          </span>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          {navigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-gray-300 hover:bg-white/[0.05] hover:text-white transition-colors"
            >
              <span className="text-base">{item.icon}</span>
              <span>{item.name}</span>
            </Link>
          ))}
        </nav>

        {/* User */}
        <div className="border-t border-white/10 p-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-xs font-bold">
              {session.name.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{session.name}</p>
              <p className="text-xs text-gray-500 truncate">{session.role}</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile header */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="md:hidden flex h-14 items-center gap-4 border-b border-white/10 px-4">
          <span className="text-lg font-bold">F2F OS</span>
          <span className="ml-auto text-xs text-gray-500">{session.name}</span>
        </header>

        {/* Main content */}
        <main className="flex-1 overflow-y-auto p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  )
}

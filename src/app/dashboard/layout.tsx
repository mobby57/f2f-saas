import { getSession } from "@/lib/auth"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/prisma"
import { AdminSidebar } from "./components/sidebars/admin-sidebar"
import { ManagerSidebar } from "./components/sidebars/manager-sidebar"
import { FieldSidebar } from "./components/sidebars/field-sidebar"
import { ClientSidebar } from "./components/sidebars/client-sidebar"
import { MobileNav } from "@/components/MobileNav"
import { DashboardTopbar } from "./components/dashboard-topbar"

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession()
  if (!session) redirect("/login")

  // Charger le branding de l'organisation
  let branding: {
    orgName?: string
    logoUrl?: string
    primaryColor?: string
    accentColor?: string
  } = {}
  if (session.organizationId) {
    const org = await prisma.organization.findUnique({
      where: { id: session.organizationId },
      select: { name: true, logoUrl: true, primaryColor: true, accentColor: true },
    })
    if (org) {
      branding = {
        orgName: org.name,
        logoUrl: org.logoUrl || undefined,
        primaryColor: org.primaryColor || undefined,
        accentColor: org.accentColor || undefined,
      }
    }
  }

  // Sidebar par rôle
  const SidebarComponent = {
    ADMIN: AdminSidebar,
    MANAGER: ManagerSidebar,
    FIELD: FieldSidebar,
    CLIENT: ClientSidebar,
  }[session.role]

  // CSS variables custom pour le branding client
  const customStyle = branding.primaryColor
    ? ({
        "--color-brand": branding.primaryColor,
        "--color-brand-hover": branding.accentColor || branding.primaryColor,
      } as React.CSSProperties)
    : undefined

  return (
    <div className="flex h-screen overflow-hidden" style={customStyle}>
      {/* Desktop sidebar */}
      <div className="hidden lg:block">
        <SidebarComponent user={session} branding={branding} />
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden bg-slate-50">
        <MobileNav user={session} />
        <DashboardTopbar userName={session.name} role={session.role} />
        <main className="flex-1 overflow-y-auto p-4 lg:p-8">
          <div className="mx-auto w-full max-w-[1600px]">{children}</div>
        </main>
      </div>
    </div>
  )
}

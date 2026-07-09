import { getSession } from "@/lib/auth"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/prisma"
import { AdminSidebar } from "./components/sidebars/admin-sidebar"
import { ManagerSidebar } from "./components/sidebars/manager-sidebar"
import { FieldSidebar } from "./components/sidebars/field-sidebar"
import { ClientSidebar } from "./components/sidebars/client-sidebar"
import { MobileNav } from "@/components/MobileNav"

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await getSession()
  if (!session) redirect("/login")

  // Charger le branding de l'organisation (pour les clients ONG)
  let branding: { primaryColor?: string; logoUrl?: string; orgName?: string } = {}
  if (session.organizationId) {
    const org = await prisma.organization.findUnique({
      where: { id: session.organizationId },
      select: { name: true },
    })
    if (org) branding.orgName = org.name
  }

  // Sélectionner la sidebar selon le rôle
  const SidebarComponent = {
    ADMIN: AdminSidebar,
    MANAGER: ManagerSidebar,
    FIELD: FieldSidebar,
    CLIENT: ClientSidebar,
  }[session.role]

  // Couleur de fond selon le rôle
  const bgColor = {
    ADMIN: "bg-[#f8fafc]",
    MANAGER: "bg-[#f8fafb]",
    FIELD: "bg-[#fafafa]",
    CLIENT: "bg-[#f9fafb]",
  }[session.role]

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Desktop sidebar — différent par rôle */}
      <div className="hidden lg:block">
        <SidebarComponent user={session} branding={branding} />
      </div>

      {/* Main content */}
      <div className={`flex-1 flex flex-col overflow-hidden ${bgColor}`}>
        {/* Mobile header */}
        <MobileNav user={session} />

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-8">{children}</main>
      </div>
    </div>
  )
}

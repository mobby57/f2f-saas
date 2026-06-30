import { getSession } from "@/lib/auth"
import { redirect } from "next/navigation"
import { Sidebar } from "./components/sidebar"
import { MobileNav } from "./components/mobile-nav"

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await getSession()
  if (!session) redirect("/login")

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar user={session} />
      <main className="flex-1 overflow-y-auto p-4 pb-20 lg:p-8 lg:pb-8">
        {children}
      </main>
      <MobileNav user={session} />
    </div>
  )
}

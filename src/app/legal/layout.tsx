import Link from "next/link"

export default function LegalLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-[#f8fafc]">
      <header className="sticky top-0 z-50 border-b border-[#e2e8f0] bg-white/80 backdrop-blur-lg">
        <div className="max-w-3xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="text-lg font-bold text-[#0f172a] tracking-tight">
            F2F <span className="text-blue-600">Manager</span>
          </Link>
          <nav className="hidden sm:flex items-center gap-3 text-sm text-[#64748b]">
            <Link href="/legal/mentions" className="hover:text-[#0f172a] transition">Mentions</Link>
            <Link href="/legal/privacy" className="hover:text-[#0f172a] transition">Confidentialité</Link>
            <Link href="/legal/cgu" className="hover:text-[#0f172a] transition">CGU</Link>
            <Link href="/legal/cgv" className="hover:text-[#0f172a] transition">CGV</Link>
            <Link href="/legal/dpa" className="hover:text-[#0f172a] transition">DPA</Link>
          </nav>
          <Link
            href="/login"
            className="px-4 py-2 rounded-lg bg-blue-600 text-sm font-semibold text-white hover:bg-blue-700 transition sm:ml-4"
          >
            Connexion
          </Link>
        </div>
      </header>
      {children}
    </div>
  )
}

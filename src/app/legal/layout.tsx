import Link from "next/link"

export default function LegalLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/80 backdrop-blur-lg">
        <div className="max-w-3xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="text-lg font-bold text-slate-900 tracking-tight">
            F2F <span className="text-blue-600">Manager</span>
          </Link>
          <nav className="hidden sm:flex items-center gap-3 text-sm text-slate-500">
            <Link href="/legal/mentions" className="hover:text-slate-900 transition">Mentions</Link>
            <Link href="/legal/privacy" className="hover:text-slate-900 transition">Confidentialité</Link>
            <Link href="/legal/cgu" className="hover:text-slate-900 transition">CGU</Link>
            <Link href="/legal/cgv" className="hover:text-slate-900 transition">CGV</Link>
            <Link href="/legal/dpa" className="hover:text-slate-900 transition">DPA</Link>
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

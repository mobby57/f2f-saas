import Link from "next/link"

export default function LegalLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div>
      <header className="border-b border-white/5 bg-slate-50">
        <div className="max-w-3xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="text-lg font-bold text-white tracking-tight">
            F2F Manager
          </Link>
          <nav className="flex items-center gap-4 text-sm text-slate-500">
            <Link href="/legal/mentions" className="hover:text-slate-900 transition">Mentions</Link>
            <Link href="/legal/privacy" className="hover:text-slate-900 transition">Confidentialité</Link>
            <Link href="/legal/cgu" className="hover:text-slate-900 transition">CGU</Link>
          </nav>
        </div>
      </header>
      {children}
    </div>
  )
}

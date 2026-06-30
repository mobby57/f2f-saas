import Link from "next/link"

export function Navbar() {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b border-white/5 bg-[#0a0d14]/80 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-sm font-bold">
              F2
            </div>
            <span className="text-lg font-bold tracking-tight">
              F2F<span className="text-blue-400">OS</span>
            </span>
          </Link>
          <nav className="hidden md:flex items-center gap-6 text-sm text-slate-500" aria-label="Navigation principale">
            <a href="#product" className="hover:text-slate-900 transition-colors">Produit</a>
            <a href="#features" className="hover:text-slate-900 transition-colors">Fonctionnalités</a>
            <a href="#pricing" className="hover:text-slate-900 transition-colors">Tarifs</a>
            <a href="#how" className="hover:text-slate-900 transition-colors">Comment ça marche</a>
          </nav>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/login" className="hidden sm:inline-flex text-sm text-slate-500 hover:text-slate-900 transition-colors px-3 py-2">
            Se connecter
          </Link>
          <Link
            href="/login"
            className="text-sm px-5 py-2.5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 font-medium transition-all shadow-lg shadow-blue-600/20"
          >
            Essai gratuit
          </Link>
        </div>
      </div>
    </header>
  )
}

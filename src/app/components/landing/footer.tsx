import Link from "next/link"

export function Footer() {
  return (
    <footer className="border-t border-white/5 bg-[#080a10]">
      <div className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand */}
          <div className="lg:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-sm font-bold">
                F2
              </div>
              <span className="text-lg font-bold">F2F<span className="text-blue-400">OS</span></span>
            </div>
            <p className="text-sm text-slate-400 max-w-xs leading-relaxed">
              La plateforme de référence pour le Face-to-Face fundraising. Gérez vos équipes, optimisez votre qualité, pilotez votre rentabilité.
            </p>
            <div className="flex items-center gap-4 mt-6">
              <span className="text-xs text-slate-400 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-green-400" aria-hidden="true" />
                Tous les systèmes opérationnels
              </span>
            </div>
          </div>

          {/* Product */}
          <div>
            <h4 className="text-sm font-semibold text-slate-600 mb-4">Produit</h4>
            <ul className="space-y-3 text-sm text-slate-400">
              <li><a href="#features" className="hover:text-slate-900 transition-colors">Fonctionnalités</a></li>
              <li><a href="#pricing" className="hover:text-slate-900 transition-colors">Tarifs</a></li>
              <li><a href="#how" className="hover:text-slate-900 transition-colors">Comment ça marche</a></li>
              <li><Link href="/login" className="hover:text-slate-900 transition-colors">API & Intégrations</Link></li>
              <li><Link href="/login" className="hover:text-slate-900 transition-colors">Changelog</Link></li>
            </ul>
          </div>

          {/* Ressources */}
          <div>
            <h4 className="text-sm font-semibold text-slate-600 mb-4">Ressources</h4>
            <ul className="space-y-3 text-sm text-slate-400">
              <li><Link href="/login" className="hover:text-slate-900 transition-colors">Documentation</Link></li>
              <li><Link href="/login" className="hover:text-slate-900 transition-colors">Blog</Link></li>
              <li><Link href="/login" className="hover:text-slate-900 transition-colors">Guides</Link></li>
              <li><Link href="/login" className="hover:text-slate-900 transition-colors">Status</Link></li>
            </ul>
          </div>

          {/* Légal */}
          <div>
            <h4 className="text-sm font-semibold text-slate-600 mb-4">Légal</h4>
            <ul className="space-y-3 text-sm text-slate-400">
              <li><Link href="/legal/mentions" className="hover:text-slate-900 transition-colors">Mentions légales</Link></li>
              <li><Link href="/legal/privacy" className="hover:text-slate-900 transition-colors">Confidentialité</Link></li>
              <li><Link href="/legal/cgu" className="hover:text-slate-900 transition-colors">CGU</Link></li>
              <li><Link href="/login" className="hover:text-slate-900 transition-colors">DPA (RGPD)</Link></li>
              <li><Link href="/login" className="hover:text-slate-900 transition-colors">Sécurité</Link></li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-white/5 mt-12 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-slate-400">
            © 2027 F2F OS. Tous droits réservés. Hébergé en France 🇫🇷 · Conforme RGPD
          </p>
          <div className="flex items-center gap-6 text-xs text-slate-400">
            <a href="mailto:contact@f2f-os.com" className="hover:text-slate-900 transition-colors">contact@f2f-os.com</a>
            <span>Paris, France</span>
          </div>
        </div>
      </div>
    </footer>
  )
}

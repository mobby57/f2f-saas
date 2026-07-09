"use client"

import { useState, useEffect } from "react"

export default function BrandingPage() {
  const [logoUrl, setLogoUrl] = useState("")
  const [primaryColor, setPrimaryColor] = useState("#2563eb")
  const [accentColor, setAccentColor] = useState("#1d4ed8")
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    fetch("/api/branding")
      .then((r) => r.json())
      .then((data) => {
        if (data.logoUrl) setLogoUrl(data.logoUrl)
        if (data.primaryColor) setPrimaryColor(data.primaryColor)
        if (data.accentColor) setAccentColor(data.accentColor)
      })
      .catch(() => {})
  }, [])

  async function handleSave() {
    setSaving(true)
    setSaved(false)

    await fetch("/api/branding", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        logoUrl: logoUrl || undefined,
        primaryColor,
        accentColor,
      }),
    })

    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  return (
    <div className="max-w-2xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Personnalisation</h1>
        <p className="text-slate-500 text-sm mt-1">
          Configurez l'apparence de votre portail avec vos couleurs et votre logo.
        </p>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-6">
        {/* Logo */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Logo de votre organisation</label>
          <input
            type="url"
            value={logoUrl}
            onChange={(e) => setLogoUrl(e.target.value)}
            placeholder="https://votre-site.org/logo.png"
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <p className="text-xs text-slate-400 mt-1">URL directe vers votre logo (PNG, SVG, max 200px de haut)</p>
          {logoUrl && (
            <div className="mt-3 p-4 bg-slate-50 rounded-lg">
              <p className="text-xs text-slate-500 mb-2">Aperçu :</p>
              <img src={logoUrl} alt="Logo" className="h-10 max-w-[200px] object-contain" />
            </div>
          )}
        </div>

        {/* Couleur primaire */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Couleur primaire</label>
          <div className="flex items-center gap-3">
            <input
              type="color"
              value={primaryColor}
              onChange={(e) => setPrimaryColor(e.target.value)}
              className="w-12 h-12 rounded-lg border border-slate-300 cursor-pointer p-1"
            />
            <input
              type="text"
              value={primaryColor}
              onChange={(e) => setPrimaryColor(e.target.value)}
              placeholder="#2563eb"
              className="flex-1 border border-slate-300 rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <p className="text-xs text-slate-400 mt-1">Utilisée pour les boutons, liens actifs et éléments de navigation</p>
        </div>

        {/* Couleur secondaire */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Couleur secondaire (accent)</label>
          <div className="flex items-center gap-3">
            <input
              type="color"
              value={accentColor}
              onChange={(e) => setAccentColor(e.target.value)}
              className="w-12 h-12 rounded-lg border border-slate-300 cursor-pointer p-1"
            />
            <input
              type="text"
              value={accentColor}
              onChange={(e) => setAccentColor(e.target.value)}
              placeholder="#1d4ed8"
              className="flex-1 border border-slate-300 rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <p className="text-xs text-slate-400 mt-1">Utilisée pour les hover et éléments secondaires</p>
        </div>

        {/* Aperçu */}
        <div className="border-t border-slate-100 pt-6">
          <p className="text-sm font-medium text-slate-700 mb-3">Aperçu de votre interface</p>
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            {/* Mini sidebar preview */}
            <div className="flex">
              <div className="w-48 bg-white border-r border-slate-200 p-4 space-y-2">
                {logoUrl && <img src={logoUrl} alt="Logo" className="h-6 mb-3" />}
                {!logoUrl && <div className="h-6 w-24 bg-slate-200 rounded mb-3" />}
                <div className="px-3 py-2 rounded-lg text-xs font-medium" style={{ backgroundColor: `${primaryColor}15`, color: primaryColor }}>
                  📊 Tableau de bord
                </div>
                <div className="px-3 py-2 rounded-lg text-xs text-slate-500">📄 Mes contrats</div>
                <div className="px-3 py-2 rounded-lg text-xs text-slate-500">✅ Qualité</div>
              </div>
              <div className="flex-1 p-4 bg-slate-50">
                <div className="flex gap-3">
                  <div className="h-16 flex-1 rounded-lg border border-slate-200 bg-white p-2">
                    <div className="h-2 w-12 rounded bg-slate-200 mb-1" />
                    <div className="text-lg font-bold" style={{ color: primaryColor }}>847</div>
                  </div>
                  <div className="h-16 flex-1 rounded-lg border border-slate-200 bg-white p-2">
                    <div className="h-2 w-16 rounded bg-slate-200 mb-1" />
                    <div className="text-lg font-bold text-slate-800">92%</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bouton sauvegarder */}
        <div className="flex items-center gap-3">
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-6 py-2.5 rounded-lg text-sm font-medium text-white transition disabled:opacity-50"
            style={{ backgroundColor: primaryColor }}
          >
            {saving ? "Enregistrement..." : "Enregistrer"}
          </button>
          {saved && (
            <span className="text-sm text-green-600 font-medium">✓ Sauvegardé</span>
          )}
        </div>
      </div>
    </div>
  )
}

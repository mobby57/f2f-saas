"use client"

import { useEffect, useState } from "react"

interface Addon {
  id: string
  slug: string
  name: string
  description?: string
  price: number
  active: boolean
  organizationId: string
}

const AVAILABLE_ADDONS = [
  { slug: "geo-intelligence", name: "Géo-Intelligence", description: "Zones performantes, scoring horaire", price: 99 },
  { slug: "crm-sync", name: "CRM Sync", description: "Salesforce + HubSpot bidirectionnel", price: 149 },
  { slug: "esignature", name: "Signature électronique", description: "eIDAS, Yousign, DocuSign", price: 79 },
  { slug: "advanced-reporting", name: "Reporting avancé", description: "PDF mensuel + benchmark", price: 49 },
  { slug: "ml-prediction", name: "IA Prédictive", description: "Score attrition ML temps réel", price: 199 },
]

export default function MarketplacePage() {
  const [addons, setAddons] = useState<Addon[]>([])
  const [orgId, setOrgId] = useState("")
  const [loading, setLoading] = useState(false)
  const [msg, setMsg] = useState("")

  useEffect(() => {
    fetch("/api/auth/me").then((r) => r.json()).then((u) => {
      if (u.organizationId) {
        setOrgId(u.organizationId)
        fetch(`/api/addons?orgId=${u.organizationId}`)
          .then((r) => r.json())
          .then(setAddons)
      }
    })
  }, [])

  const isActive = (slug: string) => addons.some((a) => a.slug === slug && a.active)
  const getAddon = (slug: string) => addons.find((a) => a.slug === slug)

  async function toggle(slug: string, name: string, price: number) {
    setLoading(true)
    setMsg("")
    const existing = getAddon(slug)

    if (existing) {
      await fetch(`/api/addons/${existing.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: !existing.active }),
      })
    } else {
      await fetch("/api/addons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, name, price, organizationId: orgId }),
      })
    }

    const updated = await fetch(`/api/addons?orgId=${orgId}`).then((r) => r.json())
    setAddons(updated)
    setMsg("Mis à jour")
    setLoading(false)
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-2">Marketplace</h1>
      <p className="text-gray-500 mb-6">Activez les modules additionnels pour votre organisation.</p>

      {msg && <p className="mb-4 text-green-600 text-sm">{msg}</p>}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {AVAILABLE_ADDONS.map((a) => {
          const active = isActive(a.slug)
          return (
            <div key={a.slug} className="border rounded-lg p-4 flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="font-semibold">{a.name}</span>
                <span className={`text-xs px-2 py-0.5 rounded-full ${active ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                  {active ? "Actif" : "Inactif"}
                </span>
              </div>
              <p className="text-sm text-gray-500">{a.description}</p>
              <div className="flex items-center justify-between mt-2">
                <span className="text-sm font-medium">{a.price}€/mois</span>
                <button
                  onClick={() => toggle(a.slug, a.name, a.price)}
                  disabled={loading}
                  className={`text-sm px-3 py-1 rounded ${active ? "bg-red-50 text-red-600 hover:bg-red-100" : "bg-blue-600 text-white hover:bg-blue-700"}`}
                >
                  {active ? "Désactiver" : "Activer"}
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

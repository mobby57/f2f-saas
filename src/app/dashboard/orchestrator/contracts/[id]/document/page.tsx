"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"

interface Clause {
  code: string
  title: string
  category: string
  body: string
  order: number
}

interface ValidationResult {
  valid: boolean
  unresolved: { clause: string; variables: string[] }[]
}

interface AvailableClause {
  code: string
  title: string
  category: string
  isRequired: boolean
  isEditable: boolean
  hasCondition: boolean
}

export default function ContractDocumentPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const router = useRouter()
  const [contractId, setContractId] = useState("")
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)
  const [error, setError] = useState("")

  // Data
  const [clauses, setClauses] = useState<Clause[]>([])
  const [variables, setVariables] = useState<Record<string, string | number | boolean | undefined>>({})
  const [validation, setValidation] = useState<ValidationResult>({ valid: false, unresolved: [] })
  const [availableClauses, setAvailableClauses] = useState<AvailableClause[]>([])
  const [reference, setReference] = useState("")
  const [clientName, setClientName] = useState("")

  // Options
  const [excludedClauses, setExcludedClauses] = useState<string[]>([])
  const [watermark, setWatermark] = useState<"BROUILLON" | "CONFIDENTIEL" | "">("BROUILLON")
  const [editedVariables, setEditedVariables] = useState<Record<string, string | number | boolean>>({})

  async function fetchDocument(docId: string) {
    setLoading(true)
    setError("")
    try {
      const res = await fetch(`/api/contracts/${docId}/document`)
      if (!res.ok) throw new Error("Erreur chargement")
      const data = await res.json()
      setClauses(data.clauses)
      setVariables(data.variables)
      setValidation(data.validation)
      setAvailableClauses(data.availableClauses)
      setReference(data.reference)
      setClientName(data.clientName)
    } catch {
      setError("Impossible de charger le document")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    params.then(({ id }) => {
      setContractId(id)
      fetchDocument(id)
    })
  }, [params])

  async function handlePreview() {
    setGenerating(true)
    setError("")
    try {
      const res = await fetch(`/api/contracts/${contractId}/document`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          variables: Object.keys(editedVariables).length > 0 ? editedVariables : undefined,
          excludeClauses: excludedClauses.length > 0 ? excludedClauses : undefined,
          format: "preview",
          watermark,
        }),
      })
      if (!res.ok) {
        const data = await res.json()
        setError(data.error || "Erreur")
        return
      }
      const data = await res.json()
      setClauses(data.clauses)
      setValidation(data.validation)
    } catch {
      setError("Erreur de prévisualisation")
    } finally {
      setGenerating(false)
    }
  }

  async function handleGeneratePDF() {
    setGenerating(true)
    setError("")
    try {
      const res = await fetch(`/api/contracts/${contractId}/document`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          variables: Object.keys(editedVariables).length > 0 ? editedVariables : undefined,
          excludeClauses: excludedClauses.length > 0 ? excludedClauses : undefined,
          format: "pdf",
          watermark,
        }),
      })
      if (!res.ok) {
        const data = await res.json()
        setError(data.error || "Erreur génération PDF")
        return
      }
      // Download PDF
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      window.open(url, "_blank")
    } catch {
      setError("Erreur de génération")
    } finally {
      setGenerating(false)
    }
  }

  function toggleClause(code: string) {
    setExcludedClauses((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]
    )
  }

  function updateVariable(key: string, value: string) {
    setEditedVariables((prev) => ({ ...prev, [key]: value }))
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-pulse text-slate-400">Chargement du document...</div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Génération contractuelle</h1>
          <p className="text-slate-500 text-sm mt-1">
            {clientName} — {reference}
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={handlePreview}
            disabled={generating}
            className="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-200 disabled:opacity-50 transition"
          >
            Rafraîchir l&apos;aperçu
          </button>
          <button
            onClick={handleGeneratePDF}
            disabled={generating || !validation.valid}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition"
          >
            {generating ? "Génération..." : "📄 Générer le PDF"}
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 text-red-700 px-4 py-3 rounded-lg text-sm">{error}</div>
      )}

      {!validation.valid && validation.unresolved.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 px-4 py-3 rounded-lg text-sm text-amber-800">
          <strong>Variables manquantes :</strong>
          <ul className="mt-1 list-disc list-inside">
            {validation.unresolved.map((u) => (
              <li key={u.clause}>
                {u.clause} : {u.variables.join(", ")}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="grid grid-cols-12 gap-6">
        {/* Sidebar — Configuration */}
        <aside className="col-span-4 space-y-4">
          {/* Clauses toggle */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
            <h3 className="text-sm font-semibold text-slate-700 mb-3">Clauses incluses</h3>
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {availableClauses.map((c) => (
                <label
                  key={c.code}
                  className={`flex items-center gap-2 text-sm px-2 py-1.5 rounded ${
                    c.isRequired ? "text-slate-500" : "text-slate-700 hover:bg-slate-50 cursor-pointer"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={!excludedClauses.includes(c.code)}
                    disabled={c.isRequired}
                    onChange={() => toggleClause(c.code)}
                    className="rounded border-slate-300"
                  />
                  <span className={excludedClauses.includes(c.code) ? "line-through text-slate-400" : ""}>
                    {c.title}
                  </span>
                  {c.hasCondition && (
                    <span className="text-xs bg-purple-100 text-purple-700 px-1.5 py-0.5 rounded">
                      conditionnel
                    </span>
                  )}
                </label>
              ))}
            </div>
          </div>

          {/* Variables éditables */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
            <h3 className="text-sm font-semibold text-slate-700 mb-3">Variables du contrat</h3>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {Object.entries(variables)
                .filter(([, v]) => v !== undefined && v !== "")
                .slice(0, 20)
                .map(([key, value]) => (
                  <div key={key}>
                    <label className="block text-xs text-slate-500 mb-0.5">{key}</label>
                    <input
                      type="text"
                      defaultValue={String(value)}
                      onChange={(e) => updateVariable(key, e.target.value)}
                      className="w-full border border-slate-200 rounded px-2 py-1 text-sm focus:ring-1 focus:ring-blue-500 focus:outline-none"
                    />
                  </div>
                ))}
            </div>
          </div>

          {/* Options */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
            <h3 className="text-sm font-semibold text-slate-700 mb-3">Options PDF</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-xs text-slate-500 mb-1">Filigrane</label>
                <select
                  value={watermark}
                  onChange={(e) => setWatermark(e.target.value as typeof watermark)}
                  className="w-full border border-slate-200 rounded px-2 py-1.5 text-sm"
                >
                  <option value="BROUILLON">BROUILLON</option>
                  <option value="CONFIDENTIEL">CONFIDENTIEL</option>
                  <option value="">Aucun (version finale)</option>
                </select>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="exclusivity"
                  onChange={(e) => updateVariable("hasExclusivity", e.target.checked ? "true" : "false")}
                  className="rounded border-slate-300"
                />
                <label htmlFor="exclusivity" className="text-sm text-slate-700">Activer exclusivité zonale</label>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="sla"
                  onChange={(e) => updateVariable("hasSLA", e.target.checked ? "true" : "false")}
                  className="rounded border-slate-300"
                />
                <label htmlFor="sla" className="text-sm text-slate-700">Activer SLA opérationnel</label>
              </div>
            </div>
          </div>
        </aside>

        {/* Main — Aperçu du document */}
        <main className="col-span-8">
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-8 space-y-6 min-h-[600px]">
            {/* En-tête document */}
            <div className="text-center border-b border-slate-200 pb-6">
              <p className="text-xs text-slate-400 uppercase tracking-wide">MS Conseils — SIREN 939 086 773</p>
              <h2 className="text-xl font-bold text-slate-800 mt-4">
                Convention de collecte F2F
              </h2>
              <p className="text-slate-500 text-sm mt-1">{clientName}</p>
              <p className="text-slate-400 text-xs mt-1">Réf. {reference}</p>
              {watermark && (
                <span className="inline-block mt-3 text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded font-medium">
                  {watermark}
                </span>
              )}
            </div>

            {/* Corps des clauses */}
            {clauses.map((clause) => (
              <article key={clause.code} className="space-y-2">
                {clause.category !== "PREAMBULE" && (
                  <h3 className="text-sm font-bold text-slate-800">{clause.title}</h3>
                )}
                <div className="text-sm text-slate-600 whitespace-pre-line leading-relaxed">
                  {clause.body}
                </div>
              </article>
            ))}

            {clauses.length === 0 && (
              <p className="text-slate-400 text-center py-12">Aucune clause à afficher</p>
            )}
          </div>
        </main>
      </div>

      {/* Footer actions */}
      <div className="flex justify-between items-center bg-white rounded-xl border border-slate-200 shadow-sm px-6 py-4">
        <button
          onClick={() => router.push(`/dashboard/orchestrator/contracts/${contractId}`)}
          className="text-sm text-slate-500 hover:text-slate-700"
        >
          ← Retour au contrat
        </button>
        <div className="flex gap-3">
          <span className={`text-xs px-2 py-1 rounded ${
            validation.valid
              ? "bg-green-100 text-green-700"
              : "bg-red-100 text-red-700"
          }`}>
            {validation.valid ? "✓ Document complet" : `✗ ${validation.unresolved.length} variable(s) manquante(s)`}
          </span>
        </div>
      </div>
    </div>
  )
}

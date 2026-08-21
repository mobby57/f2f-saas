"use client"

import { useEffect, useState } from "react"

interface Percentiles { p25: number; p50: number; p75: number; p90: number }
interface BenchmarkData {
  sampleSize: number
  retentionM1: Percentiles
  retentionM3: Percentiles
  retentionM6: Percentiles
  retentionM12: Percentiles
  monthlyVolume: Percentiles
  yourStats: { m1Rate: number; m3Rate: number; m6Rate: number; m12Rate: number; monthlyVolume: number } | null
  generatedAt: string
}

function pct(v: number) { return `${Math.round(v * 100)}%` }

function Row({ label, data, yours }: { label: string; data: Percentiles; yours?: number }) {
  return (
    <tr className="border-b">
      <td className="py-2 pr-4 text-sm font-medium">{label}</td>
      <td className="py-2 px-3 text-center text-sm text-gray-400">{pct(data.p25)}</td>
      <td className="py-2 px-3 text-center text-sm">{pct(data.p50)}</td>
      <td className="py-2 px-3 text-center text-sm text-blue-600">{pct(data.p75)}</td>
      <td className="py-2 px-3 text-center text-sm text-green-600">{pct(data.p90)}</td>
      {yours !== undefined && (
        <td className="py-2 px-3 text-center text-sm font-bold">
          <span className={yours >= data.p75 ? "text-green-600" : yours >= data.p50 ? "text-blue-600" : "text-orange-500"}>
            {pct(yours)}
          </span>
        </td>
      )}
    </tr>
  )
}

export default function BenchmarkPage() {
  const [data, setData] = useState<BenchmarkData | null>(null)
  const [error, setError] = useState("")

  useEffect(() => {
    fetch("/api/benchmark")
      .then((r) => r.json())
      .then((d) => { if (d.error) setError(d.error); else setData(d) })
      .catch(() => setError("Erreur de chargement"))
  }, [])

  if (error) return <div className="p-6 text-red-500">{error}</div>
  if (!data) return <div className="p-6 text-gray-400">Chargement...</div>

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-1">Benchmark Réseau</h1>
      <p className="text-sm text-gray-500 mb-6">
        Données anonymisées — {data.sampleSize} partenaires — {new Date(data.generatedAt).toLocaleDateString("fr-FR")}
      </p>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b text-xs text-gray-400 uppercase">
              <th className="py-2 pr-4 text-left">Indicateur</th>
              <th className="py-2 px-3">P25</th>
              <th className="py-2 px-3">Médiane</th>
              <th className="py-2 px-3 text-blue-500">P75</th>
              <th className="py-2 px-3 text-green-500">P90</th>
              {data.yourStats && <th className="py-2 px-3">Vous</th>}
            </tr>
          </thead>
          <tbody>
            <Row label="Maintien M1" data={data.retentionM1} yours={data.yourStats?.m1Rate} />
            <Row label="Maintien M3" data={data.retentionM3} yours={data.yourStats?.m3Rate} />
            <Row label="Maintien M6" data={data.retentionM6} yours={data.yourStats?.m6Rate} />
            <Row label="Maintien M12" data={data.retentionM12} yours={data.yourStats?.m12Rate} />
          </tbody>
        </table>
      </div>
      <div className="mt-6 p-4 bg-gray-50 rounded-lg">
        <p className="text-sm font-medium mb-2">Volume mensuel (adhésions/30j)</p>
        <div className="flex gap-6 text-sm">
          {(["p25", "p50", "p75", "p90"] as const).map((p) => (
            <div key={p}><span className="text-gray-400 uppercase text-xs">{p} </span><span className="font-medium">{data.monthlyVolume[p]}</span></div>
          ))}
          {data.yourStats && <div><span className="text-gray-400 uppercase text-xs">Vous </span><span className="font-bold">{data.yourStats.monthlyVolume}</span></div>}
        </div>
      </div>
    </div>
  )
}

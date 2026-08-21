"use client"

import { useState } from "react"
import {
  evaluateCertification,
  calculateMonthlyAdjustments,
  getCertificationLabel,
  getCertificationColor,
  CERTIFICATION_CRITERIA,
  BONUS_RULES,
  PENALTY_RULES,
  type CertificationLevel,
} from "@/lib/certification.service"

function LevelBadge({ level }: { level: CertificationLevel }) {
  const color = getCertificationColor(level)
  return (
    <span
      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-semibold"
      style={{ backgroundColor: `${color}20`, color, border: `1px solid ${color}40` }}
    >
      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
      {getCertificationLabel(level)}
    </span>
  )
}

function CriteriaCard({ level, criteria }: { level: CertificationLevel; criteria: typeof CERTIFICATION_CRITERIA[0] }) {
  return (
    <div className="p-4 rounded-lg bg-white border border-slate-200">
      <div className="flex items-center justify-between mb-3">
        <LevelBadge level={level} />
        <span className="text-xs text-slate-500">{criteria.minMonths} mois min</span>
      </div>
      <div className="space-y-1.5 text-xs text-slate-500">
        {criteria.minSurvivalM3 !== null && <p>Survie M+3 ≥ {(criteria.minSurvivalM3 * 100).toFixed(0)} %</p>}
        {criteria.minSurvivalM6 !== null && <p>Survie M+6 ≥ {(criteria.minSurvivalM6 * 100).toFixed(0)} %</p>}
        {criteria.minSurvivalM12 !== null && <p>Survie M+12 ≥ {(criteria.minSurvivalM12 * 100).toFixed(0)} %</p>}
        {criteria.minComplianceRate !== null && <p>Conformité ≥ {(criteria.minComplianceRate * 100).toFixed(0)} %</p>}
        {criteria.minAuditScore !== null && <p>Audit ≥ {criteria.minAuditScore}/100</p>}
      </div>
    </div>
  )
}

function KpiCard({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="p-4 rounded-lg bg-white border border-slate-200">
      <p className="text-xs text-slate-500 mb-1">{label}</p>
      <p className="text-xl font-bold text-slate-800">{value}</p>
      {sub && <p className="text-xs text-slate-500 mt-1">{sub}</p>}
    </div>
  )
}

export default function CertificationPage() {
  // Simulation state
  const [months, setMonths] = useState(8)
  const [survM3, setSurvM3] = useState(0.82)
  const [survM6, setSurvM6] = useState(0.71)
  const [survM12, setSurvM12] = useState(0.58)
  const [compliance, setCompliance] = useState(0.96)
  const [audit, setAudit] = useState(65)
  const [currentLevel, setCurrentLevel] = useState<CertificationLevel>("BRONZE")

  // Bonus/malus state
  const [totalAdhesions, setTotalAdhesions] = useState(150)
  const [attrM1, setAttrM1] = useState(0.12)
  const [attrM3, setAttrM3] = useState(0.22)
  const [attrM6, setAttrM6] = useState(0.30)

  // Evaluation
  const evaluation = evaluateCertification({
    organizationId: "demo",
    monthsInNetwork: months,
    survivalM3: survM3,
    survivalM6: survM6,
    survivalM12: survM12,
    complianceRate: compliance,
    auditScore: audit,
    currentLevel,
  })

  // Adjustments
  const adjustments = calculateMonthlyAdjustments({
    organizationId: "demo",
    period: new Date().toISOString().slice(0, 7),
    totalAdhesions,
    survivalM3: survM3,
    survivalM6: survM6,
    survivalM12: survM12,
    attritionM1: attrM1,
    attritionM3: attrM3,
    attritionM6: attrM6,
  })

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Certification & Qualité</h1>
        <p className="text-sm text-slate-400 mt-1">
          Évaluation du niveau de certification et simulation des bonus/malus qualité.
        </p>
      </div>

      {/* Niveaux de certification */}
      <section>
        <h2 className="text-lg font-semibold mb-3">Niveaux de certification</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {CERTIFICATION_CRITERIA.map((c) => (
            <CriteriaCard key={c.level} level={c.level} criteria={c} />
          ))}
        </div>
      </section>

      {/* Évaluation en cours */}
      <section>
        <h2 className="text-lg font-semibold mb-3">Évaluation de votre organisation</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-4">
          <div>
            <label className="text-xs text-slate-500 block mb-1">Ancienneté (mois)</label>
            <input type="number" value={months} onChange={(e) => setMonths(Number(e.target.value))} className="w-full px-2 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/50" />
          </div>
          <div>
            <label className="text-xs text-slate-500 block mb-1">Survie M+3</label>
            <input type="number" step="0.01" value={survM3} onChange={(e) => setSurvM3(Number(e.target.value))} className="w-full px-2 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/50" />
          </div>
          <div>
            <label className="text-xs text-slate-500 block mb-1">Survie M+6</label>
            <input type="number" step="0.01" value={survM6} onChange={(e) => setSurvM6(Number(e.target.value))} className="w-full px-2 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/50" />
          </div>
          <div>
            <label className="text-xs text-slate-500 block mb-1">Survie M+12</label>
            <input type="number" step="0.01" value={survM12} onChange={(e) => setSurvM12(Number(e.target.value))} className="w-full px-2 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/50" />
          </div>
          <div>
            <label className="text-xs text-slate-500 block mb-1">Conformité</label>
            <input type="number" step="0.01" value={compliance} onChange={(e) => setCompliance(Number(e.target.value))} className="w-full px-2 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/50" />
          </div>
          <div>
            <label className="text-xs text-slate-500 block mb-1">Audit (/100)</label>
            <input type="number" value={audit} onChange={(e) => setAudit(Number(e.target.value))} className="w-full px-2 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/50" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <KpiCard
            label="Niveau actuel"
            value={getCertificationLabel(currentLevel)}
          />
          <KpiCard
            label="Niveau recommandé"
            value={getCertificationLabel(evaluation.recommendedLevel)}
            sub={evaluation.eligible ? "✓ Éligible à la montée" : "Critères non atteints"}
          />
          <div className="p-4 rounded-lg bg-white border border-slate-200">
            <p className="text-xs text-slate-500 mb-1">Niveau simulé</p>
            <select
              value={currentLevel}
              onChange={(e) => setCurrentLevel(e.target.value as CertificationLevel)}
              className="w-full mt-1 px-2 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
            >
              <option value="BRONZE">Bronze</option>
              <option value="SILVER">Silver</option>
              <option value="GOLD">Gold</option>
              <option value="PLATINUM">Platinum</option>
            </select>
          </div>
        </div>

        {evaluation.missingCriteria.length > 0 && (
          <div className="mt-3 p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-800">
            <p className="font-semibold mb-1">Critères manquants pour le niveau supérieur :</p>
            <ul className="list-disc pl-4 space-y-0.5">
              {evaluation.missingCriteria.map((c, i) => <li key={i}>{c}</li>)}
            </ul>
          </div>
        )}
      </section>

      {/* Bonus / Malus */}
      <section>
        <h2 className="text-lg font-semibold mb-3">Simulation bonus / malus (mois en cours)</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
          <div>
            <label className="text-xs text-slate-500 block mb-1">Adhésions du mois</label>
            <input type="number" value={totalAdhesions} onChange={(e) => setTotalAdhesions(Number(e.target.value))} className="w-full px-2 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/50" />
          </div>
          <div>
            <label className="text-xs text-slate-500 block mb-1">Attrition M+1</label>
            <input type="number" step="0.01" value={attrM1} onChange={(e) => setAttrM1(Number(e.target.value))} className="w-full px-2 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/50" />
          </div>
          <div>
            <label className="text-xs text-slate-500 block mb-1">Attrition M+3</label>
            <input type="number" step="0.01" value={attrM3} onChange={(e) => setAttrM3(Number(e.target.value))} className="w-full px-2 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/50" />
          </div>
          <div>
            <label className="text-xs text-slate-500 block mb-1">Attrition M+6</label>
            <input type="number" step="0.01" value={attrM6} onChange={(e) => setAttrM6(Number(e.target.value))} className="w-full px-2 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/50" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
          <KpiCard
            label="Bonus total"
            value={`+${adjustments.bonuses.reduce((s, b) => s + b.totalAmount, 0).toLocaleString()} €`}
            sub={`${adjustments.bonuses.length} bonus actif(s)`}
          />
          <KpiCard
            label="Pénalités total"
            value={`${adjustments.penalties.reduce((s, p) => s + p.totalAmount, 0).toLocaleString()} €`}
            sub={`${adjustments.penalties.length} pénalité(s)`}
          />
          <KpiCard
            label="Net mensuel"
            value={`${adjustments.netAmount >= 0 ? "+" : ""}${adjustments.netAmount.toLocaleString()} €`}
            sub={adjustments.netAmount >= 0 ? "La qualité paie" : "Plan d'action recommandé"}
          />
        </div>

        {/* Détail bonus */}
        {adjustments.bonuses.length > 0 && (
          <div className="mb-3">
            <h3 className="text-sm font-medium text-green-700 mb-2">Bonus détaillés</h3>
            <div className="space-y-1">
              {adjustments.bonuses.map((b, i) => (
                <div key={i} className="flex justify-between text-xs p-2 rounded bg-green-50 border border-green-200">
                  <span className="text-slate-600">{b.type.replace("_", " ")} — {(b.rateUsed * 100).toFixed(0)} % (seuil {(b.thresholdUsed * 100).toFixed(0)} %)</span>
                  <span className="font-semibold text-green-700">+{b.totalAmount} € ({b.eligibleCount} × {b.amountPerUnit} €)</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Détail pénalités */}
        {adjustments.penalties.length > 0 && (
          <div>
            <h3 className="text-sm font-medium text-red-700 mb-2">Pénalités détaillées</h3>
            <div className="space-y-1">
              {adjustments.penalties.map((p, i) => (
                <div key={i} className="flex justify-between text-xs p-2 rounded bg-red-50 border border-red-200">
                  <span className="text-slate-600">{p.type.replace("_", " ")} — {(p.rateUsed * 100).toFixed(0)} % (seuil {(p.thresholdUsed * 100).toFixed(0)} %)</span>
                  <span className="font-semibold text-red-700">{p.totalAmount} € ({p.eligibleCount} × {p.amountPerUnit} €)</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Règles de référence */}
      <section>
        <h2 className="text-lg font-semibold mb-3">Règles de référence</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-lg bg-white border border-slate-200">
            <h3 className="text-sm font-semibold text-green-700 mb-2">Bonus qualité</h3>
            <div className="space-y-1 text-xs text-slate-600">
              {BONUS_RULES.map((r) => (
                <p key={r.type}>
                  {r.metric === "survivalM3" ? "Survie M+3" : r.metric === "survivalM6" ? "Survie M+6" : "Survie M+12"}
                  {" ≥ "}{(r.threshold * 100).toFixed(0)} % → <span className="text-green-700 font-medium">+{r.amountPerAdhesion} €/adhésion</span>
                </p>
              ))}
            </div>
          </div>
          <div className="p-4 rounded-lg bg-white border border-slate-200">
            <h3 className="text-sm font-semibold text-red-700 mb-2">Pénalités attrition</h3>
            <div className="space-y-1 text-xs text-slate-600">
              {PENALTY_RULES.map((r) => (
                <p key={r.type}>
                  {r.metric === "attritionM1" ? "Attrition M+1" : r.metric === "attritionM3" ? "Attrition M+3" : "Attrition M+6"}
                  {" > "}{(r.threshold * 100).toFixed(0)} % → <span className="text-red-700 font-medium">-{r.amountPerAdhesion} €/adhésion excédentaire</span>
                </p>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

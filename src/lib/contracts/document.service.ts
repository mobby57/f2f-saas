/**
 * Contract Document Service
 * 
 * - Résout les variables dans les clauses
 * - Évalue les conditions d'inclusion
 * - Génère un document figé (snapshot)
 * - Gère le workflow de validation
 */

import type { ContractVariables, ResolvedClause, ClauseCondition } from "./templates"

// ─── RESOLUTION DES VARIABLES ───────────────────────────────────────────────

/**
 * Remplace toutes les {{variables}} dans un texte par leurs valeurs.
 */
export function resolveVariables(text: string, variables: ContractVariables): string {
  return text.replace(/\{\{(\w+)\}\}/g, (match, key) => {
    const value = variables[key]
    if (value === undefined || value === null) return match // garde le placeholder si pas de valeur
    if (typeof value === "number") {
      // Formatage nombre/monnaie
      return value.toLocaleString("fr-FR")
    }
    return String(value)
  })
}

// ─── EVALUATION DES CONDITIONS ──────────────────────────────────────────────

/**
 * Évalue si une clause conditionnelle doit être incluse.
 */
export function evaluateCondition(
  condition: ClauseCondition | null | undefined,
  variables: ContractVariables
): boolean {
  if (!condition) return true // pas de condition = toujours incluse

  const fieldValue = variables[condition.field]
  const targetValue = condition.value

  switch (condition.operator) {
    case "==":
      return fieldValue == targetValue
    case "!=":
      return fieldValue != targetValue
    case ">":
      return Number(fieldValue) > Number(targetValue)
    case "<":
      return Number(fieldValue) < Number(targetValue)
    case ">=":
      return Number(fieldValue) >= Number(targetValue)
    case "<=":
      return Number(fieldValue) <= Number(targetValue)
    case "includes":
      return String(fieldValue).includes(String(targetValue))
    default:
      return true
  }
}

// ─── RESOLUTION COMPLETE D'UN TEMPLATE ──────────────────────────────────────

interface RawClause {
  code: string
  title: string
  category: string
  order: number
  body: string
  isRequired: boolean
  condition?: ClauseCondition | null
}

/**
 * Résout un template complet : filtre les clauses conditionnelles,
 * interpole les variables, et retourne les clauses finales ordonnées.
 */
export function resolveTemplate(
  clauses: RawClause[],
  variables: ContractVariables
): ResolvedClause[] {
  return clauses
    .filter((clause) => evaluateCondition(clause.condition, variables))
    .sort((a, b) => a.order - b.order)
    .map((clause) => ({
      code: clause.code,
      title: clause.title,
      category: clause.category,
      order: clause.order,
      body: resolveVariables(clause.body, variables),
    }))
}

// ─── EXTRACTION DES VARIABLES MANQUANTES ────────────────────────────────────

/**
 * Identifie les variables non résolues dans un texte.
 */
export function findUnresolvedVariables(text: string): string[] {
  const matches = text.match(/\{\{(\w+)\}\}/g)
  if (!matches) return []
  return [...new Set(matches.map((m) => m.slice(2, -2)))]
}

/**
 * Vérifie qu'un document est complet (toutes variables résolues).
 */
export function validateDocument(clauses: ResolvedClause[]): {
  valid: boolean
  unresolved: { clause: string; variables: string[] }[]
} {
  const issues: { clause: string; variables: string[] }[] = []

  for (const clause of clauses) {
    const unresolved = findUnresolvedVariables(clause.body)
    if (unresolved.length > 0) {
      issues.push({ clause: clause.code, variables: unresolved })
    }
  }

  return {
    valid: issues.length === 0,
    unresolved: issues,
  }
}

// ─── HELPERS ────────────────────────────────────────────────────────────────

/**
 * Crée les variables par défaut à partir d'un Contract existant.
 */
export function buildVariablesFromContract(contract: {
  clientName: string
  clientSiret?: string | null
  clientContact?: string | null
  clientEmail?: string | null
  reference: string
  zones?: string | null
  volumeTarget: number
  monthlyTarget?: number | null
  pricePerAdhesion: number
  retrocession: number
  msMargin: number
  startDate: Date
  endDate?: Date | null
}): ContractVariables {
  let zones = ""
  if (contract.zones) {
    try {
      zones = JSON.parse(contract.zones).join(", ")
    } catch {
      zones = contract.zones
    }
  }

  return {
    // Parties
    clientName: contract.clientName,
    clientSiret: contract.clientSiret || "",
    clientAddress: "", // À remplir par l'admin
    clientContact: contract.clientContact || "",
    clientEmail: contract.clientEmail || "",
    msName: "MS Conseils",
    msSiret: "93908677300015",
    msAddress: "11 Rue du Pigeonnier, 57070 Metz",
    msRepresentant: "M. [Nom du Gérant]",

    // Mission
    reference: contract.reference,
    zones,
    volumeTarget: contract.volumeTarget,
    monthlyTarget: contract.monthlyTarget || undefined,
    startDate: contract.startDate.toLocaleDateString("fr-FR"),
    endDate: contract.endDate?.toLocaleDateString("fr-FR") || "indéterminée",

    // Financier
    pricePerAdhesion: contract.pricePerAdhesion,
    retrocession: contract.retrocession,
    msMargin: contract.msMargin,

    // Qualité (défauts)
    qualityThresholdM3: 70,
    qualityThresholdM6: 60,
    bonusRate: 10,
    penaltyRate: 15,

    // Options (désactivées par défaut)
    hasExclusivity: false,
    hasSLA: false,

    // Meta
    today: new Date().toLocaleDateString("fr-FR"),
    signatureCity: "Metz",
  }
}

import { prisma } from "./prisma"

// Logistic regression weights (trained offline, hardcoded)
// Features: [bias, monthlyAmount_norm, age_norm, ibanValid, m1ok, m3ok, m6ok, daysSinceSigned_norm]
const WEIGHTS = [-1.2, -0.8, 0.3, -0.6, -1.4, -1.8, -2.1, 0.4]

function sigmoid(x: number): number {
  return 1 / (1 + Math.exp(-x))
}

function norm(value: number, min: number, max: number): number {
  return max === min ? 0 : Math.max(0, Math.min(1, (value - min) / (max - min)))
}

interface AdhesionFeatures {
  monthlyAmount: number
  donorAge: number | null
  ibanValid: boolean
  oneMonthOk: boolean | null
  threeMonthOk: boolean | null
  sixMonthOk: boolean | null
  daysSinceSigned: number
}

function score(f: AdhesionFeatures): number {
  const x = [
    1,
    norm(f.monthlyAmount, 5, 200),
    norm(f.donorAge ?? 35, 18, 80),
    f.ibanValid ? 1 : 0,
    f.oneMonthOk ? 1 : 0,
    f.threeMonthOk ? 1 : 0,
    f.sixMonthOk ? 1 : 0,
    norm(f.daysSinceSigned, 0, 365),
  ]
  return sigmoid(x.reduce((sum, xi, i) => sum + xi * WEIGHTS[i], 0))
}

export interface AttritionPrediction {
  adhesionId: string
  attritionProbability: number
  retentionProbability: number
  riskLevel: "LOW" | "MEDIUM" | "HIGH"
  confidence: "LOW" | "MEDIUM" | "HIGH"
}

export async function predictAttrition(adhesionId: string): Promise<AttritionPrediction> {
  const a = await prisma.adhesion.findUniqueOrThrow({
    where: { id: adhesionId },
    select: {
      id: true, monthlyAmount: true, donorAge: true, ibanValid: true,
      oneMonthOk: true, threeMonthOk: true, sixMonthOk: true, createdAt: true,
    },
  })

  const daysSinceSigned = Math.floor((Date.now() - a.createdAt.getTime()) / 86_400_000)
  const p = score({ ...a, daysSinceSigned })
  const knownMilestones = [a.oneMonthOk, a.threeMonthOk, a.sixMonthOk].filter((m) => m !== null).length

  return {
    adhesionId,
    attritionProbability: Math.round(p * 1000) / 1000,
    retentionProbability: Math.round((1 - p) * 1000) / 1000,
    riskLevel: p > 0.65 ? "HIGH" : p > 0.35 ? "MEDIUM" : "LOW",
    confidence: knownMilestones >= 2 ? "HIGH" : knownMilestones === 1 ? "MEDIUM" : "LOW",
  }
}

export async function batchPredict(orgId: string): Promise<AttritionPrediction[]> {
  const adhesions = await prisma.adhesion.findMany({
    where: { campaign: { organizationId: orgId }, status: { in: ["PENDING", "VALIDATED"] } },
    select: { id: true },
  })
  return Promise.all(adhesions.map((a) => predictAttrition(a.id)))
}

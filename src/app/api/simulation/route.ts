import { NextRequest, NextResponse } from "next/server"
import { simulateMarge, SCENARIOS } from "@/lib/margeSimulation"

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const scenario = searchParams.get("scenario") || "optimiste"

  const input = SCENARIOS[scenario] || SCENARIOS.optimiste

  // Allow overrides via query params
  const overrides: Record<string, number> = {}
  for (const [key, value] of searchParams.entries()) {
    if (key !== "scenario" && !isNaN(Number(value))) {
      overrides[key] = Number(value)
    }
  }

  const finalInput = { ...input, ...overrides }
  const result = simulateMarge(finalInput)

  // Run all 3 scenarios for comparison
  const comparison = Object.entries(SCENARIOS).map(([name, inp]) => ({
    scenario: name,
    ...simulateMarge(inp),
  }))

  return NextResponse.json({
    input: finalInput,
    result,
    comparison,
    scenarios: Object.keys(SCENARIOS),
  })
}

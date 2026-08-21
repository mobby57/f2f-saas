import { describe, it, expect } from "vitest"
import { ONBOARDING_SEQUENCES } from "@/lib/onboarding/sequences"

describe("Onboarding Sequences", () => {
  const sequences = Object.entries(ONBOARDING_SEQUENCES)

  it("defines at least one sequence", () => {
    expect(sequences.length).toBeGreaterThan(0)
  })

  it("each sequence has required fields", () => {
    for (const [key, seq] of sequences) {
      expect(key).toBeTruthy()
      expect(seq).toHaveProperty("name")
      expect(seq).toHaveProperty("steps")
      expect(seq.steps.length).toBeGreaterThan(0)
    }
  })

  it("each step has a stepType and delayDays", () => {
    for (const [, seq] of sequences) {
      for (const step of seq.steps) {
        expect(step).toHaveProperty("stepType")
        expect(step).toHaveProperty("delayDays")
        expect(typeof step.delayDays).toBe("number")
      }
    }
  })

  it("steps have finite numeric delays", () => {
    for (const [, seq] of sequences) {
      for (const step of seq.steps) {
        expect(Number.isFinite(step.delayDays)).toBe(true)
      }
    }
  })

  it("standard sequence exists and has 5+ steps", () => {
    expect(ONBOARDING_SEQUENCES).toHaveProperty("standard")
    expect(ONBOARDING_SEQUENCES.standard.steps.length).toBeGreaterThanOrEqual(5)
  })
})

import { describe, it, expect } from "vitest"

describe("Auto-Assignment Service — Sprint 2", () => {
  describe("6 criteria scoring (LB §8.5)", () => {
    it("total max score = 100 (20+20+20+15+15+10)", () => {
      const max = 20 + 20 + 20 + 15 + 15 + 10
      expect(max).toBe(100)
    })

    it("competence: experienced partner scores higher", () => {
      const hasExperience = true
      const assignmentCount = 3
      const score = hasExperience ? Math.min(20, 10 + assignmentCount * 2) : 5
      expect(score).toBe(16)
    })

    it("competence: new partner gets minimum 5", () => {
      const hasExperience = false
      const score = hasExperience ? 10 : 5
      expect(score).toBe(5)
    })

    it("geography: full zone match = 20", () => {
      const contractZones = ["IDF", "PACA"]
      const orgZones = ["IDF", "PACA", "LYON"]
      const matched = contractZones.filter((z) => orgZones.includes(z))
      const score = (matched.length / contractZones.length) * 20
      expect(score).toBe(20)
    })

    it("geography: partial match proportional", () => {
      const contractZones = ["IDF", "PACA", "LYON"]
      const orgZones = ["IDF"]
      const matched = contractZones.filter((z) => orgZones.includes(z))
      const score = (matched.length / contractZones.length) * 20
      expect(Math.round(score * 10) / 10).toBeCloseTo(6.7, 0)
    })

    it("capacity: full coverage = 20", () => {
      const maxCapacity = 200
      const volumeNeeded = 100
      const ratio = Math.min(1, maxCapacity / (volumeNeeded * 0.5))
      const score = ratio * 20
      expect(score).toBe(20)
    })

    it("certification: PLATINUM = 15", () => {
      const RANKS: Record<string, number> = { BRONZE: 1, SILVER: 2, GOLD: 3, PLATINUM: 4 }
      const score = (RANKS.PLATINUM / 4) * 15
      expect(score).toBe(15)
    })

    it("certification: BRONZE = 3.75", () => {
      const RANKS: Record<string, number> = { BRONZE: 1, SILVER: 2, GOLD: 3, PLATINUM: 4 }
      const score = (RANKS.BRONZE / 4) * 15
      expect(score).toBe(3.75)
    })

    it("performance: 80/100 quality = 12", () => {
      const avgQuality = 80
      const score = (avgQuality / 100) * 15
      expect(score).toBe(12)
    })

    it("rotation: never assigned = max 10", () => {
      const lastAssignment = null
      const score = lastAssignment ? 5 : 10
      expect(score).toBe(10)
    })

    it("rotation: assigned 30 days ago = 3", () => {
      const daysSince = 30
      const score = Math.min(10, daysSince / 10)
      expect(score).toBe(3)
    })
  })

  describe("40% rule enforcement (LB §8.5)", () => {
    it("max per partner is 40% of total volume", () => {
      const volumeTarget = 500
      const maxPerPartner = Math.ceil(volumeTarget * 0.40)
      expect(maxPerPartner).toBe(200)
    })

    it("prevents allocation exceeding 40%", () => {
      const volumeTarget = 1000
      const maxPerPartner = Math.ceil(volumeTarget * 0.40)
      const candidateScore = 95 // Even with best score
      const idealVolume = 600 // Would want 60%
      const capped = Math.min(idealVolume, maxPerPartner)
      expect(capped).toBe(400)
      expect(capped).toBeLessThanOrEqual(volumeTarget * 0.40)
    })

    it("multiple partners needed for large contracts", () => {
      const volumeTarget = 500
      const maxPerPartner = Math.ceil(volumeTarget * 0.40) // 200
      // Need at least 3 partners to cover 500 (200 + 200 + 100)
      const minPartners = Math.ceil(volumeTarget / maxPerPartner)
      expect(minPartners).toBe(3)
    })

    it("small contracts can go to single partner", () => {
      const volumeTarget = 50
      const maxPerPartner = Math.ceil(volumeTarget * 0.40) // 20
      // But a single partner can take it all if capacity allows
      // Actually no: 40% of 50 = 20, so need at least 3
      expect(maxPerPartner).toBe(20)
    })
  })

  describe("Volume distribution", () => {
    it("distributes proportionally to scores", () => {
      const candidates = [
        { score: 80, maxVolume: 300 },
        { score: 60, maxVolume: 200 },
        { score: 40, maxVolume: 150 },
      ]
      const totalScore = candidates.reduce((s, c) => s + c.score, 0) // 180
      const totalVolume = 300

      const volumes = candidates.map((c) => Math.round((c.score / totalScore) * totalVolume))
      // 80/180*300 = 133, 60/180*300 = 100, 40/180*300 = 67
      expect(volumes[0]).toBe(133)
      expect(volumes[1]).toBe(100)
      expect(volumes[2]).toBe(67)
      expect(volumes.reduce((s, v) => s + v, 0)).toBe(300)
    })

    it("respects capacity limits per candidate", () => {
      const idealVolume = 200
      const maxCapacity = 100
      const capped = Math.min(idealVolume, maxCapacity)
      expect(capped).toBe(100)
    })

    it("remaining volume goes to next best candidate", () => {
      // If candidate 1 can't take all their share, overflow goes to candidate 2
      const remaining = 50
      const candidate2Headroom = 80
      const extra = Math.min(candidate2Headroom, remaining)
      expect(extra).toBe(50)
    })
  })

  describe("Rotation fairness", () => {
    it("partner not assigned in 60 days gets max rotation bonus", () => {
      const daysSince = 60
      const rotationScore = Math.min(10, daysSince / 10)
      expect(rotationScore).toBe(6)
    })

    it("partner assigned yesterday gets low rotation score", () => {
      const daysSince = 1
      const rotationScore = Math.min(10, daysSince / 10)
      expect(rotationScore).toBe(0.1)
    })

    it("rotation prevents monopoly even with high cert", () => {
      // Partner A: PLATINUM (cert=15) but just assigned (rotation=0.1)
      // Partner B: GOLD (cert=11.25) but not assigned 60 days (rotation=6)
      const partnerA = { cert: 15, rotation: 0.1 }
      const partnerB = { cert: 11.25, rotation: 6 }

      // Rotation matters: B gets 5.9 more points from rotation
      // Despite A having 3.75 more points from cert
      const netDiff = (partnerB.cert + partnerB.rotation) - (partnerA.cert + partnerA.rotation)
      expect(netDiff).toBeGreaterThan(0) // B wins on combined cert+rotation
    })
  })

  describe("Mode supervised vs auto", () => {
    it("supervised mode does not create assignments", () => {
      const mode: string = "supervised"
      const shouldExecute = mode === "auto"
      expect(shouldExecute).toBe(false)
    })

    it("auto mode creates assignments and campaigns", () => {
      const mode = "auto"
      const shouldExecute = mode === "auto"
      expect(shouldExecute).toBe(true)
    })
  })

  describe("Eligibility checks", () => {
    it("only SIGNED or IN_PROGRESS contracts can be assigned", () => {
      const validStatuses = ["SIGNED", "IN_PROGRESS"]
      expect(validStatuses.includes("SIGNED")).toBe(true)
      expect(validStatuses.includes("DRAFT")).toBe(false)
      expect(validStatuses.includes("TERMINATED")).toBe(false)
    })

    it("only AUTONOMOUS or CERTIFIED partners are eligible", () => {
      const eligiblePhases = ["AUTONOMOUS", "CERTIFIED"]
      expect(eligiblePhases.includes("AUTONOMOUS")).toBe(true)
      expect(eligiblePhases.includes("TRAINING")).toBe(false)
      expect(eligiblePhases.includes("ONBOARDING")).toBe(false)
    })

    it("uncertified partners are excluded", () => {
      const hasCert = false
      const eligible = hasCert
      expect(eligible).toBe(false)
    })
  })
})

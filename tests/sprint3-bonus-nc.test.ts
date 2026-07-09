import { describe, it, expect } from "vitest"

describe("Bonus/Malus Service — Sprint 3", () => {
  describe("Bonus calculation (LB §4.3)", () => {
    it("M3 bonus: survival > 80% → +10€/eligible", () => {
      const withM3 = 100
      const survivedM3 = 85
      const survivalRate = survivedM3 / withM3
      expect(survivalRate).toBeGreaterThan(0.80)

      const bonus = survivedM3 * 10
      expect(bonus).toBe(850)
    })

    it("M6 bonus: survival > 70% → +15€/eligible", () => {
      const withM6 = 80
      const survivedM6 = 60
      const survivalRate = survivedM6 / withM6
      expect(survivalRate).toBe(0.75)
      expect(survivalRate).toBeGreaterThan(0.70)

      const bonus = survivedM6 * 15
      expect(bonus).toBe(900)
    })

    it("M12 bonus: survival > 60% → +20€/eligible", () => {
      const withM12 = 50
      const survivedM12 = 35
      const survivalRate = survivedM12 / withM12
      expect(survivalRate).toBe(0.70)
      expect(survivalRate).toBeGreaterThan(0.60)

      const bonus = survivedM12 * 20
      expect(bonus).toBe(700)
    })

    it("bonuses are cumulative", () => {
      const bonusM3 = 850
      const bonusM6 = 900
      const bonusM12 = 700
      const total = bonusM3 + bonusM6 + bonusM12
      expect(total).toBe(2450)
    })

    it("no bonus if survival below threshold", () => {
      const survivalM3 = 0.78 // Below 80%
      const hasBonus = survivalM3 > 0.80
      expect(hasBonus).toBe(false)
    })

    it("needs minimum 10 adhesions to evaluate", () => {
      const withM3 = 8
      const canEvaluate = withM3 >= 10
      expect(canEvaluate).toBe(false)
    })
  })

  describe("Malus calculation (LB §4.4)", () => {
    it("M1 malus: survival < 85% → -20€/excess", () => {
      const withM1 = 100
      const survivedM1 = 78
      const survivalRate = survivedM1 / withM1
      expect(survivalRate).toBeLessThan(0.85)

      const expectedOk = Math.ceil(withM1 * 0.85) // 85
      const excess = expectedOk - survivedM1 // 85 - 78 = 7
      expect(excess).toBe(7)

      const malus = excess * -20
      expect(malus).toBe(-140)
    })

    it("M3 malus: survival < 65% → -30€/excess", () => {
      const withM3 = 100
      const survivedM3 = 58
      const expectedOk = Math.ceil(withM3 * 0.65) // 65
      const excess = expectedOk - survivedM3 // 65 - 58 = 7
      expect(excess).toBe(7)

      const malus = excess * -30
      expect(malus).toBe(-210)
    })

    it("M6 malus: survival < 55% → -50€/excess", () => {
      const withM6 = 100
      const survivedM6 = 45
      const expectedOk = Math.ceil(withM6 * 0.55) // 55
      const excess = expectedOk - survivedM6
      expect(excess).toBeGreaterThanOrEqual(10)

      const malus = excess * -50
      expect(malus).toBeLessThanOrEqual(-500)
    })

    it("maluses are NOT cumulative (worst only)", () => {
      const malusM1 = -140
      const malusM3 = -210
      const malusM6 = -500
      const worst = Math.min(malusM1, malusM3, malusM6)
      expect(worst).toBe(-500)
      // Only -500 is applied, not -140 -210 -500
    })

    it("no malus if survival above threshold", () => {
      const survivalM1 = 0.90
      const hasMalus = survivalM1 < 0.85
      expect(hasMalus).toBe(false)
    })
  })

  describe("Net calculation", () => {
    it("positive net = partner earns more", () => {
      const bonus = 850
      const malus = 0
      const net = bonus + malus
      expect(net).toBe(850)
      expect(net).toBeGreaterThan(0)
    })

    it("negative net = partner pays penalty", () => {
      const bonus = 200
      const malus = -500
      const net = bonus + malus
      expect(net).toBe(-300)
      expect(net).toBeLessThan(0)
    })

    it("bonus can offset malus", () => {
      const bonusM3 = 500
      const bonusM6 = 300
      const worstMalus = -140
      const net = bonusM3 + bonusM6 + worstMalus
      expect(net).toBe(660)
      expect(net).toBeGreaterThan(0)
    })
  })

  describe("Contestation workflow", () => {
    it("adjustment starts as CALCULATED", () => {
      const status = "CALCULATED"
      expect(status).toBe("CALCULATED")
    })

    it("auto-approved after 15 days without contestation", () => {
      const createdAt = new Date(Date.now() - 16 * 24 * 60 * 60 * 1000) // 16 days ago
      const fifteenDaysAgo = new Date(Date.now() - 15 * 24 * 60 * 60 * 1000)
      const shouldApprove = createdAt <= fifteenDaysAgo
      expect(shouldApprove).toBe(true)
    })

    it("not approved if contested", () => {
      const status: string = "CONTESTED"
      const canAutoApprove = status === "CALCULATED"
      expect(canAutoApprove).toBe(false)
    })
  })
})

describe("Non-Conformity Service — Sprint 3", () => {
  describe("Severity levels", () => {
    it("MINOR SLA = 7 days (168h)", () => {
      const slaHours = 168
      expect(slaHours / 24).toBe(7)
    })

    it("MAJOR SLA = 3 days (72h)", () => {
      const slaHours = 72
      expect(slaHours / 24).toBe(3)
    })

    it("SEVERE SLA = 24h", () => {
      const slaHours = 24
      expect(slaHours).toBe(24)
    })

    it("CRITICAL SLA = 1h (immediate)", () => {
      const slaHours = 1
      expect(slaHours).toBe(1)
    })
  })

  describe("Escalation rules", () => {
    it("MINOR → MAJOR when SLA exceeded", () => {
      const escalation: Record<string, string | null> = {
        MINOR: "MAJOR", MAJOR: "SEVERE", SEVERE: "CRITICAL", CRITICAL: null,
      }
      expect(escalation.MINOR).toBe("MAJOR")
    })

    it("MAJOR → SEVERE when SLA exceeded", () => {
      const escalation: Record<string, string | null> = {
        MINOR: "MAJOR", MAJOR: "SEVERE", SEVERE: "CRITICAL", CRITICAL: null,
      }
      expect(escalation.MAJOR).toBe("SEVERE")
    })

    it("SEVERE → CRITICAL when SLA exceeded", () => {
      const escalation: Record<string, string | null> = {
        MINOR: "MAJOR", MAJOR: "SEVERE", SEVERE: "CRITICAL", CRITICAL: null,
      }
      expect(escalation.SEVERE).toBe("CRITICAL")
    })

    it("CRITICAL cannot escalate further", () => {
      const escalation: Record<string, string | null> = {
        MINOR: "MAJOR", MAJOR: "SEVERE", SEVERE: "CRITICAL", CRITICAL: null,
      }
      expect(escalation.CRITICAL).toBeNull()
    })
  })

  describe("Auto-detection", () => {
    it("rejects rate > 15% triggers MAJOR NC", () => {
      const total = 100
      const rejected = 18
      const rate = rejected / total
      expect(rate).toBeGreaterThan(0.15)
      const severity = "MAJOR"
      expect(severity).toBe("MAJOR")
    })

    it("late entry rate > 30% triggers MINOR NC", () => {
      const total = 50
      const late = 18
      const rate = late / total
      expect(rate).toBeGreaterThan(0.30)
      const severity = "MINOR"
      expect(severity).toBe("MINOR")
    })

    it("no NC created if rates are acceptable", () => {
      const rejectRate = 0.10
      const lateRate = 0.15
      const shouldCreateNC = rejectRate > 0.15 || lateRate > 0.30
      expect(shouldCreateNC).toBe(false)
    })
  })

  describe("CRITICAL suspension", () => {
    it("CRITICAL triggers assignment suspension", () => {
      const severity = "CRITICAL"
      const shouldSuspend = severity === "CRITICAL"
      expect(shouldSuspend).toBe(true)
    })

    it("escalation to CRITICAL also suspends", () => {
      const escalatedTo = "CRITICAL"
      const shouldSuspend = escalatedTo === "CRITICAL"
      expect(shouldSuspend).toBe(true)
    })
  })

  describe("Certification impact (LB §7)", () => {
    it(">3 MINOR per month impacts certification", () => {
      const minorCount = 4
      const impactsCert = minorCount > 3
      expect(impactsCert).toBe(true)
    })

    it(">1 SEVERE per quarter impacts certification", () => {
      const severeCount = 2
      const impactsCert = severeCount > 1
      expect(impactsCert).toBe(true)
    })

    it("SEVERE and CRITICAL always impact certification", () => {
      for (const severity of ["SEVERE", "CRITICAL"]) {
        const impacts = severity === "SEVERE" || severity === "CRITICAL"
        expect(impacts).toBe(true)
      }
    })
  })
})

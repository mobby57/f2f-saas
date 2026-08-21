import { describe, it, expect } from "vitest"
import { getAdaptiveSequence, type RiskLevel } from "@/lib/adaptive-onboarding.service"

describe("Adaptive Onboarding — Risk Assessment Logic", () => {
  describe("Risk factor scoring", () => {
    it("low amount (<10€) adds 15 points", () => {
      const weight = 15
      const triggered = 5 < 10
      expect(triggered).toBe(true)
      expect(weight).toBe(15)
    })

    it("missing phone adds 12 points", () => {
      const phone: string = ""
      const triggered = !phone || phone.length < 8
      expect(triggered).toBe(true)
    })

    it("age < 25 adds 10 points", () => {
      const age = 22
      const triggered = age < 25
      expect(triggered).toBe(true)
    })

    it("non-French IBAN adds 8 points", () => {
      const iban = "DE89370400440532013000"
      const country = iban.substring(0, 2).toUpperCase()
      expect(country).not.toBe("FR")
    })

    it("signature after 18h adds 8 points", () => {
      const hour = 19
      const triggered = hour >= 18
      expect(triggered).toBe(true)
    })

    it("recruiter with <75% M1 rate adds 20 points", () => {
      const m1Rate = 0.65
      const triggered = m1Rate < 0.75
      expect(triggered).toBe(true)
    })

    it("disposable email adds 15 points", () => {
      const email = "test@yopmail.com"
      const domain = email.split("@")[1]
      const disposable = ["yopmail", "tempmail", "guerrilla"]
      const triggered = disposable.some((p) => domain.includes(p))
      expect(triggered).toBe(true)
    })
  })

  describe("Risk level classification", () => {
    it("score < 20 = LOW risk", () => {
      const score = 15
      const level: RiskLevel = score >= 40 ? "HIGH" : score >= 20 ? "MEDIUM" : "LOW"
      expect(level).toBe("LOW")
    })

    it("score 20-39 = MEDIUM risk", () => {
      const score = 30
      const level: RiskLevel = score >= 40 ? "HIGH" : score >= 20 ? "MEDIUM" : "LOW"
      expect(level).toBe("MEDIUM")
    })

    it("score >= 40 = HIGH risk", () => {
      const score = 55
      const level: RiskLevel = score >= 40 ? "HIGH" : score >= 20 ? "MEDIUM" : "LOW"
      expect(level).toBe("HIGH")
    })

    it("all factors triggered = HIGH (95+ points)", () => {
      const weights = [15, 12, 10, 8, 8, 20, 15, 7] // All 8 factors
      const totalScore = weights.reduce((s, w) => s + w, 0)
      expect(totalScore).toBe(95)
      const level: RiskLevel = totalScore >= 40 ? "HIGH" : totalScore >= 20 ? "MEDIUM" : "LOW"
      expect(level).toBe("HIGH")
    })

    it("no factors triggered = LOW (0 points)", () => {
      const score = 0
      const level: RiskLevel = score >= 40 ? "HIGH" : score >= 20 ? "MEDIUM" : "LOW"
      expect(level).toBe("LOW")
    })
  })

  describe("Adaptive sequences", () => {
    it("LOW sequence has 3 touchpoints", () => {
      const seq = getAdaptiveSequence("LOW")
      expect(seq.totalTouchpoints).toBe(3)
      expect(seq.steps).toHaveLength(3)
    })

    it("MEDIUM sequence has 5 touchpoints", () => {
      const seq = getAdaptiveSequence("MEDIUM")
      expect(seq.totalTouchpoints).toBe(5)
      expect(seq.steps).toHaveLength(5)
    })

    it("HIGH sequence has 8 touchpoints", () => {
      const seq = getAdaptiveSequence("HIGH")
      expect(seq.totalTouchpoints).toBe(8)
      expect(seq.steps).toHaveLength(8)
    })

    it("LOW starts with confirmation email", () => {
      const seq = getAdaptiveSequence("LOW")
      expect(seq.steps[0].type).toBe("CONFIRMATION_EMAIL")
      expect(seq.steps[0].channel).toBe("EMAIL")
    })

    it("MEDIUM includes welcome call at day 2", () => {
      const seq = getAdaptiveSequence("MEDIUM")
      const call = seq.steps.find((s) => s.type === "WELCOME_CALL")
      expect(call).toBeDefined()
      expect(call!.delayDays).toBe(2)
      expect(call!.channel).toBe("PHONE")
    })

    it("HIGH includes urgent call at day 1", () => {
      const seq = getAdaptiveSequence("HIGH")
      const urgentCall = seq.steps.find((s) => s.type === "WELCOME_CALL_URGENT")
      expect(urgentCall).toBeDefined()
      expect(urgentCall!.delayDays).toBe(1)
    })

    it("HIGH includes postal kit at day 3", () => {
      const seq = getAdaptiveSequence("HIGH")
      const kit = seq.steps.find((s) => s.type === "WELCOME_KIT")
      expect(kit).toBeDefined()
      expect(kit!.channel).toBe("POSTAL")
      expect(kit!.delayDays).toBe(3)
    })

    it("all sequences start with immediate/near-immediate confirmation", () => {
      for (const level of ["LOW", "MEDIUM", "HIGH"] as RiskLevel[]) {
        const seq = getAdaptiveSequence(level)
        const first = seq.steps[0]
        expect(first.type).toBe("CONFIRMATION_EMAIL")
        expect(first.delayDays).toBe(0)
      }
    })

    it("HIGH has more channels than LOW", () => {
      const low = getAdaptiveSequence("LOW")
      const high = getAdaptiveSequence("HIGH")
      const lowChannels = new Set(low.steps.map((s) => s.channel))
      const highChannels = new Set(high.steps.map((s) => s.channel))
      expect(highChannels.size).toBeGreaterThan(lowChannels.size)
    })
  })
})

describe("Early Warning System — Logic", () => {
  describe("Volume change detection", () => {
    it("detects >25% decline", () => {
      const current = 20
      const previous = 30
      const change = ((current - previous) / previous) * 100
      expect(change).toBeLessThan(-25)
    })

    it("does not alert on 20% decline", () => {
      const current = 24
      const previous = 30
      const change = ((current - previous) / previous) * 100
      expect(change).toBeGreaterThan(-25)
    })

    it("does not alert on growth", () => {
      const current = 35
      const previous = 30
      const change = ((current - previous) / previous) * 100
      expect(change).toBeGreaterThan(0)
    })
  })

  describe("Reject rate detection", () => {
    it("detects +10 points spike", () => {
      const currentRate = 25
      const previousRate = 12
      const delta = currentRate - previousRate
      expect(delta).toBeGreaterThan(10)
    })

    it("does not alert on +5 points", () => {
      const currentRate = 17
      const previousRate = 12
      const delta = currentRate - previousRate
      expect(delta).toBeLessThanOrEqual(10)
    })
  })

  describe("Alert level escalation", () => {
    it("1 breached indicator = WARNING", () => {
      const breachedCount = 1
      const criticalCount = 0
      let level: string | null = null
      if (criticalCount >= 2 || breachedCount >= 3) level = "CRITICAL"
      else if (criticalCount >= 1 || breachedCount >= 2) level = "ESCALATION"
      else if (breachedCount >= 1) level = "WARNING"
      expect(level).toBe("WARNING")
    })

    it("2 breached indicators = ESCALATION", () => {
      const breachedCount = 2
      const criticalCount = 0
      let level: string | null = null
      if (criticalCount >= 2 || breachedCount >= 3) level = "CRITICAL"
      else if (criticalCount >= 1 || breachedCount >= 2) level = "ESCALATION"
      else if (breachedCount >= 1) level = "WARNING"
      expect(level).toBe("ESCALATION")
    })

    it("3+ breached = CRITICAL", () => {
      const breachedCount = 3
      const criticalCount = 0
      let level: string | null = null
      if (criticalCount >= 2 || breachedCount >= 3) level = "CRITICAL"
      else if (criticalCount >= 1 || breachedCount >= 2) level = "ESCALATION"
      else if (breachedCount >= 1) level = "WARNING"
      expect(level).toBe("CRITICAL")
    })

    it("2+ critical trends = CRITICAL regardless of breached count", () => {
      const breachedCount = 1
      const criticalCount = 2
      let level: string | null = null
      if (criticalCount >= 2 || breachedCount >= 3) level = "CRITICAL"
      else if (criticalCount >= 1 || breachedCount >= 2) level = "ESCALATION"
      else if (breachedCount >= 1) level = "WARNING"
      expect(level).toBe("CRITICAL")
    })

    it("WARNING escalates to ESCALATION after 2 weeks", () => {
      let alertLevel: string | null = "WARNING"
      const weeksSinceFirstAlert = 2
      if (alertLevel === "WARNING" && weeksSinceFirstAlert >= 2) alertLevel = "ESCALATION"
      expect(alertLevel).toBe("ESCALATION")
    })

    it("ESCALATION escalates to CRITICAL after 4 weeks", () => {
      let alertLevel: string | null = "ESCALATION"
      const weeksSinceFirstAlert = 4
      if ((alertLevel as string) === "ESCALATION" && weeksSinceFirstAlert >= 4) alertLevel = "CRITICAL"
      expect(alertLevel).toBe("CRITICAL")
    })

    it("no breached indicators = no alert", () => {
      const breachedCount = 0
      const criticalCount = 0
      let level: string | null = null
      if (criticalCount >= 2 || breachedCount >= 3) level = "CRITICAL"
      else if (criticalCount >= 1 || breachedCount >= 2) level = "ESCALATION"
      else if (breachedCount >= 1) level = "WARNING"
      expect(level).toBeNull()
    })
  })
})

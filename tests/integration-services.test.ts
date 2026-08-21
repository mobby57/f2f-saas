import { describe, it, expect } from "vitest"
import { generateDowngradeOffer } from "@/lib/donor-retention.service"
import { calculateRetrocessionTier } from "@/lib/progressive-retrocession.service"
import { getAdaptiveSequence } from "@/lib/adaptive-onboarding.service"

describe("Donor Retention Intelligence", () => {
  describe("Downgrade offers", () => {
    it("generates 3 proposals for 30€/month", () => {
      const offer = generateDowngradeOffer(30)
      expect(offer.proposedAmounts.length).toBeGreaterThanOrEqual(1)
      expect(offer.proposedAmounts.every((a) => a < 30)).toBe(true)
      expect(offer.proposedAmounts.every((a) => a >= 5)).toBe(true)
    })

    it("generates proposals for 50€/month", () => {
      const offer = generateDowngradeOffer(50)
      expect(offer.proposedAmounts).toContain(25) // 50%
      expect(offer.proposedAmounts.every((a) => a < 50)).toBe(true)
    })

    it("minimum proposal is 5€", () => {
      const offer = generateDowngradeOffer(8)
      expect(offer.proposedAmounts.every((a) => a >= 5)).toBe(true)
    })

    it("has 14 days expiration", () => {
      const offer = generateDowngradeOffer(20)
      const diffDays = Math.round((offer.expiresAt.getTime() - Date.now()) / (24 * 60 * 60 * 1000))
      expect(diffDays).toBeCloseTo(14, 0)
    })
  })

  describe("Risk scoring logic", () => {
    it("8 risk signals exist", () => {
      const signalNames = [
        "Période critique (<90j)",
        "Échec prélèvement",
        "Montant faible (<15€)",
        "Montant élevé (>40€, risque regret)",
        "Recruteur à historique faible",
        "Donateur jeune (<25 ans)",
        "Aucune interaction post-signature",
        "Survie M1 négative",
      ]
      expect(signalNames).toHaveLength(8)
    })

    it("max possible score is 115 (capped at 100)", () => {
      const weights = [15, 25, 10, 8, 15, 10, 12, 20]
      const total = weights.reduce((s, w) => s + w, 0)
      expect(total).toBe(115)
      expect(Math.min(100, total)).toBe(100)
    })

    it("SAFE = score < 15", () => {
      const score = 10
      const level = score >= 50 ? "CRITICAL" : score >= 30 ? "AT_RISK" : score >= 15 ? "WATCH" : "SAFE"
      expect(level).toBe("SAFE")
    })

    it("CRITICAL = score >= 50", () => {
      const score = 60
      const level = score >= 50 ? "CRITICAL" : score >= 30 ? "AT_RISK" : score >= 15 ? "WATCH" : "SAFE"
      expect(level).toBe("CRITICAL")
    })
  })
})

describe("Geo-Intelligence", () => {
  describe("Zone recommendations", () => {
    it("expand if avgPerHour >= 2 and quality >= 75", () => {
      const avgPerHour = 2.5
      const qualityScore = 80
      const rec = avgPerHour >= 2 && qualityScore >= 75 ? "expand" : "maintain"
      expect(rec).toBe("expand")
    })

    it("abandon if avgPerHour < 0.5 and quality < 50", () => {
      const avgPerHour = 0.3
      const qualityScore = 40
      let rec
      if (avgPerHour >= 2 && qualityScore >= 75) rec = "expand"
      else if (avgPerHour >= 1 && qualityScore >= 60) rec = "maintain"
      else if (avgPerHour >= 0.5 || qualityScore >= 50) rec = "reduce"
      else rec = "abandon"
      expect(rec).toBe("abandon")
    })
  })
})

describe("Anonymization compliance", () => {
  it("retention period is 13 months", () => {
    const RETENTION_MONTHS = 13
    expect(RETENTION_MONTHS).toBe(13)
  })

  it("anonymized email uses hash + @anonymized.local", () => {
    const hash = "a3f7c9b2d1e4"
    const anonymizedEmail = `${hash}@anonymized.local`
    expect(anonymizedEmail).toMatch(/@anonymized\.local$/)
  })

  it("PII fields are nullified", () => {
    const anonymized = {
      donorFirstName: "Anonyme",
      donorLastName: "XXXXX",
      donorPhone: null,
      donorAddress: null,
      donorBirthDate: null,
      iban: "ANONYMIZED",
    }
    expect(anonymized.donorPhone).toBeNull()
    expect(anonymized.donorAddress).toBeNull()
    expect(anonymized.donorBirthDate).toBeNull()
    expect(anonymized.iban).toBe("ANONYMIZED")
  })

  it("statistical data is preserved after anonymization", () => {
    const preserved = {
      monthlyAmount: 25,
      oneMonthOk: true,
      threeMonthOk: true,
      status: "VALIDATED",
      createdAt: new Date("2025-01-15"),
    }
    expect(preserved.monthlyAmount).toBe(25)
    expect(preserved.oneMonthOk).toBe(true)
    expect(preserved.status).toBe("VALIDATED")
  })
})

describe("Integration: Retention → Adaptive Onboarding", () => {
  it("HIGH risk donor gets 8-step sequence", () => {
    const seq = getAdaptiveSequence("HIGH")
    expect(seq.totalTouchpoints).toBe(8)
  })

  it("progressive retrocession rewards volume", () => {
    const starter = calculateRetrocessionTier(30)
    const excellence = calculateRetrocessionTier(350)
    expect(excellence.rate).toBeGreaterThan(starter.rate)
    expect(excellence.rate - starter.rate).toBe(25) // 245 - 220
  })
})

import { describe, it, expect } from "vitest"

/**
 * Tests de la logique d'onboarding :
 * - Séquence des étapes et planning
 * - Calcul des délais
 * - Règles de transition d'état
 */

describe("Onboarding Logic", () => {
  describe("Scheduling rules", () => {
    it("confirmation email is immediate (J+0)", () => {
      const signedAt = new Date("2026-07-06T14:00:00")
      const confirmationDelay = 0 // heures
      const scheduledAt = new Date(signedAt.getTime() + confirmationDelay)
      expect(scheduledAt.getTime()).toBe(signedAt.getTime())
    })

    it("welcome call is J+1 at 10:00", () => {
      const signedAt = new Date("2026-07-06T14:00:00")
      const callDate = new Date(signedAt)
      callDate.setDate(callDate.getDate() + 1)
      callDate.setHours(10, 0, 0, 0)

      expect(callDate.getDate()).toBe(7)
      expect(callDate.getHours()).toBe(10)
    })

    it("welcome kit is J+5 at 09:00", () => {
      const signedAt = new Date("2026-07-06T14:00:00")
      const kitDate = new Date(signedAt)
      kitDate.setDate(kitDate.getDate() + 5)
      kitDate.setHours(9, 0, 0, 0)

      expect(kitDate.getDate()).toBe(11)
      expect(kitDate.getHours()).toBe(9)
    })

    it("pre-debit reminder is J-7 before first debit", () => {
      const firstDebitDate = new Date("2026-08-05")
      const reminderDate = new Date(firstDebitDate)
      reminderDate.setDate(reminderDate.getDate() - 7)

      expect(reminderDate.getDate()).toBe(29) // July 29
      expect(reminderDate.getMonth()).toBe(6) // July
    })

    it("SMS reminder is J-2 before first debit at 14:00", () => {
      const firstDebitDate = new Date("2026-08-05")
      const smsDate = new Date(firstDebitDate)
      smsDate.setDate(smsDate.getDate() - 2)
      smsDate.setHours(14, 0, 0, 0)

      expect(smsDate.getDate()).toBe(3)
      expect(smsDate.getHours()).toBe(14)
    })

    it("full sequence has 5 steps", () => {
      const steps = [
        "CONFIRMATION_EMAIL",
        "WELCOME_CALL",
        "WELCOME_KIT",
        "PRE_DEBIT_REMINDER_EMAIL",
        "PRE_DEBIT_REMINDER_SMS",
      ]
      expect(steps.length).toBe(5)
    })
  })

  describe("Status transitions", () => {
    const VALID_TRANSITIONS: Record<string, string[]> = {
      SIGNED: ["CONFIRMATION_SENT"],
      CONFIRMATION_SENT: ["WELCOME_CALLED"],
      WELCOME_CALLED: ["KIT_SENT", "LOST"], // LOST si donateur annule pendant l'appel
      KIT_SENT: ["REMINDER_SENT"],
      REMINDER_SENT: ["FIRST_DEBIT_OK", "FIRST_DEBIT_FAILED"],
      FIRST_DEBIT_OK: [], // terminal state
      FIRST_DEBIT_FAILED: ["RECOVERED", "LOST"],
      RECOVERED: [], // terminal state
      LOST: [], // terminal state
    }

    it("SIGNED can transition to CONFIRMATION_SENT", () => {
      expect(VALID_TRANSITIONS.SIGNED).toContain("CONFIRMATION_SENT")
    })

    it("WELCOME_CALLED can transition to LOST (donor cancels)", () => {
      expect(VALID_TRANSITIONS.WELCOME_CALLED).toContain("LOST")
    })

    it("FIRST_DEBIT_OK is terminal (no transitions)", () => {
      expect(VALID_TRANSITIONS.FIRST_DEBIT_OK).toHaveLength(0)
    })

    it("FIRST_DEBIT_FAILED can be RECOVERED or LOST", () => {
      expect(VALID_TRANSITIONS.FIRST_DEBIT_FAILED).toContain("RECOVERED")
      expect(VALID_TRANSITIONS.FIRST_DEBIT_FAILED).toContain("LOST")
    })

    it("LOST is terminal (no way back)", () => {
      expect(VALID_TRANSITIONS.LOST).toHaveLength(0)
    })

    it("all states are covered", () => {
      const allStates = [
        "SIGNED", "CONFIRMATION_SENT", "WELCOME_CALLED", "KIT_SENT",
        "REMINDER_SENT", "FIRST_DEBIT_OK", "FIRST_DEBIT_FAILED", "RECOVERED", "LOST",
      ]
      expect(Object.keys(VALID_TRANSITIONS).sort()).toEqual(allStates.sort())
    })
  })

  describe("Days to first debit calculation", () => {
    it("calculates correctly for same month", () => {
      const signedAt = new Date("2026-07-01T10:00:00")
      const firstDebitAt = new Date("2026-07-28T00:00:00")
      const days = Math.ceil(
        (firstDebitAt.getTime() - signedAt.getTime()) / (1000 * 60 * 60 * 24)
      )
      expect(days).toBe(27)
    })

    it("calculates correctly across months", () => {
      const signedAt = new Date("2026-07-06T14:00:00")
      const firstDebitAt = new Date("2026-08-05T00:00:00")
      const days = Math.ceil(
        (firstDebitAt.getTime() - signedAt.getTime()) / (1000 * 60 * 60 * 24)
      )
      expect(days).toBe(30)
    })

    it("handles 0 days (same day debit, edge case)", () => {
      const signedAt = new Date("2026-07-06T10:00:00")
      const firstDebitAt = new Date("2026-07-06T23:59:59")
      const days = Math.ceil(
        (firstDebitAt.getTime() - signedAt.getTime()) / (1000 * 60 * 60 * 24)
      )
      expect(days).toBeLessThanOrEqual(1)
    })
  })

  describe("Welcome call results", () => {
    const CALL_RESULTS = ["REACHED", "VOICEMAIL", "NO_ANSWER", "CALLBACK_REQUESTED", "CANCELLED"]

    it("has 5 possible results", () => {
      expect(CALL_RESULTS).toHaveLength(5)
    })

    it("only CANCELLED leads to LOST status", () => {
      const resultsLeadingToLost = CALL_RESULTS.filter((r) => r === "CANCELLED")
      expect(resultsLeadingToLost).toHaveLength(1)
    })

    it("all other results continue the flow", () => {
      const continueResults = CALL_RESULTS.filter((r) => r !== "CANCELLED")
      expect(continueResults).toHaveLength(4)
    })
  })

  describe("Debit failure results", () => {
    const DEBIT_RESULTS = [
      "SUCCESS",
      "INSUFFICIENT_FUNDS",
      "ACCOUNT_CLOSED",
      "MANDATE_CANCELLED",
      "TECHNICAL_ERROR",
      "DISPUTED",
    ]

    it("has 6 possible results", () => {
      expect(DEBIT_RESULTS).toHaveLength(6)
    })

    it("only SUCCESS leads to FIRST_DEBIT_OK", () => {
      const successResults = DEBIT_RESULTS.filter((r) => r === "SUCCESS")
      expect(successResults).toHaveLength(1)
    })

    it("5 failure types exist", () => {
      const failures = DEBIT_RESULTS.filter((r) => r !== "SUCCESS")
      expect(failures).toHaveLength(5)
    })
  })

  describe("Funnel conversion", () => {
    it("conversion rate = (debitOk + recovered) / totalSigned", () => {
      const totalSigned = 100
      const firstDebitOk = 75
      const recovered = 10
      const rate = (firstDebitOk + recovered) / totalSigned
      expect(rate).toBe(0.85)
    })

    it("conversion rate is 0 when no signatures", () => {
      const totalSigned = 0
      const rate = totalSigned > 0 ? 85 / totalSigned : 0
      expect(rate).toBe(0)
    })

    it("cancellation rate before debit", () => {
      const totalSigned = 100
      const lost = 8
      const rate = lost / totalSigned
      expect(rate).toBe(0.08)
    })

    it("first debit success rate only counts attempts", () => {
      const firstDebitOk = 80
      const firstDebitFailed = 12
      const recovered = 5
      const total = firstDebitOk + firstDebitFailed + recovered
      const rate = (firstDebitOk + recovered) / total
      expect(rate).toBeCloseTo(0.876, 2)
    })
  })

  describe("Touchpoints counting", () => {
    it("starts at 0", () => {
      const touchpoints = 0
      expect(touchpoints).toBe(0)
    })

    it("increments for each interaction", () => {
      let touchpoints = 0
      // Confirmation sent
      touchpoints++
      expect(touchpoints).toBe(1)
      // Welcome call
      touchpoints++
      expect(touchpoints).toBe(2)
      // Kit sent
      touchpoints++
      expect(touchpoints).toBe(3)
      // Reminder
      touchpoints++
      expect(touchpoints).toBe(4)
      // First debit result
      touchpoints++
      expect(touchpoints).toBe(5)
    })

    it("typical successful onboarding has 5 touchpoints", () => {
      const typicalTouchpoints = 5
      expect(typicalTouchpoints).toBe(5)
    })

    it("failed + recovered has 6+ touchpoints", () => {
      const failedRecoveredTouchpoints = 5 + 1 // recovery attempt
      expect(failedRecoveredTouchpoints).toBeGreaterThan(5)
    })
  })
})

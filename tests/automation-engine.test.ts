import { describe, it, expect, vi } from "vitest"

/**
 * Test de l'automation engine — logique de matching et de dispatch.
 * On mock prisma pour éviter la DB.
 */

// Mock prisma
vi.mock("@/lib/prisma", () => ({
  prisma: {
    $executeRawUnsafe: vi.fn(),
  },
}))

import { processEvent, type AutomationEvent, type EventType } from "@/lib/automation.service"

describe("Automation Engine", () => {
  describe("Event processing", () => {
    it("processes adhesion.created and triggers actions", async () => {
      const event: AutomationEvent = {
        type: "adhesion.created",
        tenantId: "org-1",
        payload: { adhesionId: "adh-123", donorName: "Jean Dupont" },
        timestamp: new Date(),
      }

      const result = await processEvent(event)
      expect(result.event).toBe("adhesion.created")
      expect(result.actionsTriggered).toBeGreaterThan(0)
      expect(result.actions[0].status).toBe("executed")
    })

    it("processes adhesion.validated and sends welcome email + notification", async () => {
      const event: AutomationEvent = {
        type: "adhesion.validated",
        tenantId: "org-1",
        payload: { adhesionId: "adh-123", donorEmail: "donor@test.com" },
        timestamp: new Date(),
      }

      const result = await processEvent(event)
      expect(result.event).toBe("adhesion.validated")
      // 2 actions: email + notification
      expect(result.actionsTriggered).toBe(2)
    })

    it("processes adhesion.cancelled and triggers alert", async () => {
      const event: AutomationEvent = {
        type: "adhesion.cancelled",
        payload: { adhesionId: "adh-123", reason: "Rétractation" },
        timestamp: new Date(),
      }

      const result = await processEvent(event)
      expect(result.event).toBe("adhesion.cancelled")
      expect(result.actionsTriggered).toBe(2) // email + notification
    })

    it("processes mission.started", async () => {
      const event: AutomationEvent = {
        type: "mission.started",
        payload: { missionId: "mis-1", teamId: "team-1" },
        timestamp: new Date(),
      }

      const result = await processEvent(event)
      expect(result.event).toBe("mission.started")
      expect(result.actionsTriggered).toBeGreaterThan(0)
    })

    it("processes invoice.generated", async () => {
      const event: AutomationEvent = {
        type: "invoice.generated",
        payload: { invoiceId: "inv-1", amount: 2600 },
        timestamp: new Date(),
      }

      const result = await processEvent(event)
      expect(result.event).toBe("invoice.generated")
      expect(result.actionsTriggered).toBeGreaterThan(0)
    })
  })

  describe("Conditional triggers", () => {
    it("triggers quality alert when attritionRate > 20%", async () => {
      const event: AutomationEvent = {
        type: "quality.threshold_exceeded",
        payload: { campaignId: "camp-1", attritionRate: 0.25 },
        timestamp: new Date(),
      }

      const result = await processEvent(event)
      expect(result.actionsTriggered).toBe(2) // email + notification
    })

    it("does NOT trigger quality alert when attritionRate <= 20%", async () => {
      const event: AutomationEvent = {
        type: "quality.threshold_exceeded",
        payload: { campaignId: "camp-1", attritionRate: 0.15 },
        timestamp: new Date(),
      }

      const result = await processEvent(event)
      expect(result.actionsTriggered).toBe(0) // condition not met
    })

    it("does NOT trigger at exact 20% threshold", async () => {
      const event: AutomationEvent = {
        type: "quality.threshold_exceeded",
        payload: { campaignId: "camp-1", attritionRate: 0.2 },
        timestamp: new Date(),
      }

      const result = await processEvent(event)
      expect(result.actionsTriggered).toBe(0) // > 0.2, not >=
    })
  })

  describe("Event types", () => {
    const allEventTypes: EventType[] = [
      "adhesion.created",
      "adhesion.validated",
      "adhesion.rejected",
      "adhesion.cancelled",
      "mission.started",
      "mission.completed",
      "quality.threshold_exceeded",
      "invoice.generated",
    ]

    it("all event types can be processed without error", async () => {
      for (const type of allEventTypes) {
        const event: AutomationEvent = {
          type,
          payload: {},
          timestamp: new Date(),
        }
        const result = await processEvent(event)
        expect(result.event).toBe(type)
        expect(result.actionsTriggered).toBeGreaterThanOrEqual(0)
      }
    })

    it("unknown events trigger zero actions", async () => {
      // Events without configured triggers
      const noTriggerEvents: EventType[] = ["adhesion.rejected", "mission.completed"]
      for (const type of noTriggerEvents) {
        const event: AutomationEvent = {
          type,
          payload: {},
          timestamp: new Date(),
        }
        const result = await processEvent(event)
        expect(result.actionsTriggered).toBe(0)
      }
    })
  })

  describe("ProcessResult structure", () => {
    it("returns correct structure", async () => {
      const event: AutomationEvent = {
        type: "adhesion.created",
        payload: { adhesionId: "test" },
        timestamp: new Date(),
      }

      const result = await processEvent(event)
      expect(result).toHaveProperty("event")
      expect(result).toHaveProperty("actionsTriggered")
      expect(result).toHaveProperty("actions")
      expect(Array.isArray(result.actions)).toBe(true)
    })

    it("each action has type and status", async () => {
      const event: AutomationEvent = {
        type: "adhesion.validated",
        payload: { adhesionId: "test" },
        timestamp: new Date(),
      }

      const result = await processEvent(event)
      for (const action of result.actions) {
        expect(action).toHaveProperty("type")
        expect(action).toHaveProperty("status")
        expect(["executed", "failed"]).toContain(action.status)
      }
    })
  })
})

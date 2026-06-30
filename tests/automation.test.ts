import { describe, it, expect, vi } from "vitest"
import { processEvent, type AutomationEvent } from "@/lib/automation.service"

// Mock prisma
vi.mock("@/lib/prisma", () => ({
  prisma: {
    adhesion: { findUnique: vi.fn() },
    campaign: { findUnique: vi.fn() },
  },
}))

describe("Automation Engine - processEvent", () => {
  it("triggers actions for adhesion.created event", async () => {
    const consoleSpy = vi.spyOn(console, "log").mockImplementation(() => {})

    const event: AutomationEvent = {
      type: "adhesion.created",
      payload: {
        adhesionId: "test-123",
        donorEmail: "test@example.com",
        donorName: "Jean Test",
        recruiterName: "Lucas",
        campaignName: "Test Campaign",
      },
      timestamp: new Date(),
    }

    const result = await processEvent(event)

    expect(result.event).toBe("adhesion.created")
    expect(result.actionsTriggered).toBeGreaterThan(0)
    expect(result.actions.some((a) => a.type === "notification")).toBe(true)

    consoleSpy.mockRestore()
  })

  it("triggers email + notification for adhesion.validated", async () => {
    const consoleSpy = vi.spyOn(console, "log").mockImplementation(() => {})

    const event: AutomationEvent = {
      type: "adhesion.validated",
      payload: {
        adhesionId: "test-456",
        donorEmail: "donor@example.com",
        donorName: "Marie Test",
        recruiterName: "Emma",
        campaignName: "Greenpeace",
      },
      timestamp: new Date(),
    }

    const result = await processEvent(event)

    expect(result.event).toBe("adhesion.validated")
    expect(result.actions.some((a) => a.type === "email")).toBe(true)
    expect(result.actions.some((a) => a.type === "notification")).toBe(true)
    expect(result.actions.every((a) => a.status === "executed")).toBe(true)

    consoleSpy.mockRestore()
  })

  it("triggers quality alert only when attrition > 20%", async () => {
    const consoleSpy = vi.spyOn(console, "log").mockImplementation(() => {})

    // Under threshold — should NOT trigger
    const eventLow: AutomationEvent = {
      type: "quality.threshold_exceeded",
      payload: { attritionRate: 0.15, campaignName: "Test", admin_email: "a@b.com" },
      timestamp: new Date(),
    }
    const resultLow = await processEvent(eventLow)
    expect(resultLow.actionsTriggered).toBe(0)

    // Over threshold — should trigger
    const eventHigh: AutomationEvent = {
      type: "quality.threshold_exceeded",
      payload: { attritionRate: 0.25, campaignName: "Test", admin_email: "a@b.com" },
      timestamp: new Date(),
    }
    const resultHigh = await processEvent(eventHigh)
    expect(resultHigh.actionsTriggered).toBeGreaterThan(0)

    consoleSpy.mockRestore()
  })

  it("handles unknown event types gracefully", async () => {
    const consoleSpy = vi.spyOn(console, "log").mockImplementation(() => {})

    const event: AutomationEvent = {
      type: "invoice.generated",
      payload: { client_email: "client@ong.org" },
      timestamp: new Date(),
    }

    const result = await processEvent(event)
    expect(result.event).toBe("invoice.generated")
    // Should still work without errors
    expect(result.actions.every((a) => a.status === "executed")).toBe(true)

    consoleSpy.mockRestore()
  })
})

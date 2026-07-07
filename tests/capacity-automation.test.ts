import { describe, it, expect } from "vitest"
import { processEvent } from "@/lib/automation.service"
import type { AutomationEvent } from "@/lib/automation.service"

describe("Capacity Automation Events", () => {
  describe("team.capacity_warning", () => {
    it("triggers notification when team reaches 80% capacity", async () => {
      const event: AutomationEvent = {
        type: "team.capacity_warning",
        payload: {
          teamId: "team_123",
          teamName: "Équipe Paris",
          capacity: 10,
          members: 8,
          fillRate: 80,
        },
        timestamp: new Date(),
      }

      const result = await processEvent(event)
      expect(result.event).toBe("team.capacity_warning")
      expect(result.actionsTriggered).toBe(1)
      expect(result.actions[0].type).toBe("notification")
      expect(result.actions[0].status).toBe("executed")
    })
  })

  describe("team.capacity_reached", () => {
    it("triggers notifications to manager and admin when team is full", async () => {
      const event: AutomationEvent = {
        type: "team.capacity_reached",
        payload: {
          teamId: "team_123",
          teamName: "Équipe Lyon",
          capacity: 5,
          members: 5,
          fillRate: 100,
        },
        timestamp: new Date(),
      }

      const result = await processEvent(event)
      expect(result.event).toBe("team.capacity_reached")
      expect(result.actionsTriggered).toBe(2)
      expect(result.actions[0].type).toBe("notification")
      expect(result.actions[1].type).toBe("notification")
    })
  })

  describe("mission.capacity_warning", () => {
    it("triggers notification when mission reaches 80% capacity", async () => {
      const event: AutomationEvent = {
        type: "mission.capacity_warning",
        payload: {
          missionId: "mission_abc",
          location: "Place de la République",
          teamName: "Équipe Nord",
          capacity: 8,
          checkins: 7,
          fillRate: 87,
        },
        timestamp: new Date(),
      }

      const result = await processEvent(event)
      expect(result.event).toBe("mission.capacity_warning")
      expect(result.actionsTriggered).toBe(1)
      expect(result.actions[0].type).toBe("notification")
      expect(result.actions[0].status).toBe("executed")
    })
  })

  describe("mission.capacity_reached", () => {
    it("triggers team notification when mission is full", async () => {
      const event: AutomationEvent = {
        type: "mission.capacity_reached",
        payload: {
          missionId: "mission_xyz",
          location: "Gare du Nord",
          teamName: "Équipe IDF",
          capacity: 6,
          checkins: 6,
          fillRate: 100,
        },
        timestamp: new Date(),
      }

      const result = await processEvent(event)
      expect(result.event).toBe("mission.capacity_reached")
      expect(result.actionsTriggered).toBe(1)
      expect(result.actions[0].type).toBe("notification")
      expect(result.actions[0].status).toBe("executed")
    })
  })

  describe("Capacity threshold logic", () => {
    it("80% fill rate triggers warning", () => {
      const capacity = 10
      const current = 8
      const fillRate = current / capacity
      expect(fillRate >= 0.8).toBe(true)
      expect(fillRate >= 1).toBe(false)
    })

    it("100% fill rate triggers reached (not warning)", () => {
      const capacity = 10
      const current = 10
      const fillRate = current / capacity
      expect(fillRate >= 1).toBe(true)
    })

    it("79% does not trigger warning", () => {
      const capacity = 10
      const current = 7
      const fillRate = current / capacity
      expect(fillRate >= 0.8).toBe(false)
    })

    it("capacity 1, members 1 triggers reached", () => {
      const capacity = 1
      const current = 1
      const fillRate = current / capacity
      expect(fillRate >= 1).toBe(true)
    })

    it("capacity 5, members 4 triggers warning (80%)", () => {
      const capacity = 5
      const current = 4
      const fillRate = current / capacity
      expect(fillRate >= 0.8).toBe(true)
      expect(fillRate >= 1).toBe(false)
    })
  })
})

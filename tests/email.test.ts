import { describe, it, expect } from "vitest"
import { welcomeEmail, adhesionAlertEmail, invoiceReadyEmail } from "@/lib/email"

describe("Email Service", () => {
  describe("welcomeEmail template", () => {
    it("generates correct subject", () => {
      const email = welcomeEmail("Sophie")
      expect(email.subject).toBe("Bienvenue sur F2F Manager")
    })

    it("includes user name in HTML body", () => {
      const email = welcomeEmail("Thomas")
      expect(email.html).toContain("Thomas")
    })

    it("includes user name in text body", () => {
      const email = welcomeEmail("Claire")
      expect(email.text).toContain("Claire")
    })

    it("includes login link in HTML", () => {
      const email = welcomeEmail("Test")
      expect(email.html).toContain("/login")
    })
  })

  describe("adhesionAlertEmail template", () => {
    it("generates alert subject with donor name", () => {
      const email = adhesionAlertEmail("Thomas", "Jean Dupont", "Greenpeace Été")
      expect(email.subject).toContain("Jean Dupont")
      expect(email.subject).toContain("attrition")
    })

    it("includes campaign and recruiter info in HTML", () => {
      const email = adhesionAlertEmail("Marie", "Paul Martin", "MSF Printemps")
      expect(email.html).toContain("MSF Printemps")
      expect(email.html).toContain("Marie")
      expect(email.html).toContain("Paul Martin")
    })

    it("includes quality dashboard link", () => {
      const email = adhesionAlertEmail("A", "B", "C")
      expect(email.html).toContain("/dashboard/quality")
    })
  })

  describe("invoiceReadyEmail template", () => {
    it("generates correct subject with invoice number", () => {
      const email = invoiceReadyEmail("Greenpeace", "F2F-2026-001", 5200)
      expect(email.subject).toContain("F2F-2026-001")
    })

    it("includes org name and amount in body", () => {
      const email = invoiceReadyEmail("MSF", "F2F-2026-042", 12800)
      expect(email.html).toContain("MSF")
      expect(email.html).toContain("F2F-2026-042")
      // toLocaleString format varies, just check the number is present somehow
      expect(email.html).toMatch(/12[\s\u00a0.]?800/)
    })
  })
})

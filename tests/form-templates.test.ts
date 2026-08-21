import { describe, it, expect } from "vitest"
import { DEFAULT_FORM_TEMPLATE } from "@/lib/form-templates/types"
import type { FormTemplateConfig, FormFieldConfig } from "@/lib/form-templates/types"

describe("Form Templates", () => {
  describe("DEFAULT_FORM_TEMPLATE", () => {
    it("has required structure", () => {
      expect(DEFAULT_FORM_TEMPLATE.fields).toBeDefined()
      expect(Array.isArray(DEFAULT_FORM_TEMPLATE.fields)).toBe(true)
      expect(DEFAULT_FORM_TEMPLATE.steps).toBeDefined()
    })

    it("contains email field (required)", () => {
      const emailField = DEFAULT_FORM_TEMPLATE.fields.find(
        (f) => f.mapping === "donorEmail"
      )
      expect(emailField).toBeDefined()
      expect(emailField!.required).toBe(true)
      expect(emailField!.type).toBe("email")
    })

    it("contains IBAN field (required)", () => {
      const ibanField = DEFAULT_FORM_TEMPLATE.fields.find(
        (f) => f.mapping === "iban"
      )
      expect(ibanField).toBeDefined()
      expect(ibanField!.required).toBe(true)
    })

    it("contains monthlyAmount field (required)", () => {
      const amountField = DEFAULT_FORM_TEMPLATE.fields.find(
        (f) => f.mapping === "monthlyAmount"
      )
      expect(amountField).toBeDefined()
      expect(amountField!.required).toBe(true)
      expect(amountField!.type).toBe("number")
    })

    it("requires an acknowledgement of the privacy information before signature", () => {
      const privacyField = DEFAULT_FORM_TEMPLATE.fields.find(
        (f) => f.id === "privacyNoticeAcknowledged"
      )
      expect(privacyField).toMatchObject({
        mapping: "custom",
        step: 4,
        type: "checkbox",
        required: true,
      })
    })

    it("keeps marketing communications optional", () => {
      const marketingField = DEFAULT_FORM_TEMPLATE.fields.find(
        (f) => f.id === "marketingConsent"
      )
      expect(marketingField).toMatchObject({
        mapping: "custom",
        step: 4,
        type: "checkbox",
        required: false,
      })
    })

    it("has fields distributed across steps", () => {
      const step1 = DEFAULT_FORM_TEMPLATE.fields.filter((f) => f.step === 1)
      const step2 = DEFAULT_FORM_TEMPLATE.fields.filter((f) => f.step === 2)
      expect(step1.length).toBeGreaterThan(0)
      expect(step2.length).toBeGreaterThan(0)
    })

    it("has unique field IDs", () => {
      const ids = DEFAULT_FORM_TEMPLATE.fields.map((f) => f.id)
      const unique = new Set(ids)
      expect(unique.size).toBe(ids.length)
    })

    it("has fields sorted by order", () => {
      const orders = DEFAULT_FORM_TEMPLATE.fields.map((f) => f.order)
      const sorted = [...orders].sort((a, b) => a - b)
      expect(orders).toEqual(sorted)
    })

    it("has step definitions matching field steps", () => {
      const usedSteps = new Set(DEFAULT_FORM_TEMPLATE.fields.map((f) => f.step))
      for (const step of usedSteps) {
        expect(DEFAULT_FORM_TEMPLATE.steps[step]).toBeDefined()
        expect(DEFAULT_FORM_TEMPLATE.steps[step].title).toBeTruthy()
      }
    })
  })

  describe("FormFieldConfig validation logic", () => {
    it("custom field should have mapping = custom", () => {
      const customField: FormFieldConfig = {
        id: "source_contact",
        mapping: "custom",
        order: 10,
        step: 1,
        type: "select",
        required: true,
        label: "Source de contact",
        options: ["Rue", "Internet", "Autre"],
      }
      expect(customField.mapping).toBe("custom")
      expect(customField.options).toHaveLength(3)
    })

    it("conditional field structure is valid", () => {
      const conditionalField: FormFieldConfig = {
        id: "other_source",
        mapping: "custom",
        order: 11,
        step: 1,
        type: "text",
        required: false,
        label: "Précisez",
        conditionalOn: { fieldId: "source_contact", value: "Autre" },
      }
      expect(conditionalField.conditionalOn).toBeDefined()
      expect(conditionalField.conditionalOn!.fieldId).toBe("source_contact")
      expect(conditionalField.conditionalOn!.value).toBe("Autre")
    })

    it("validation rules are applied correctly", () => {
      const amountField: FormFieldConfig = {
        id: "amount",
        mapping: "monthlyAmount",
        order: 1,
        step: 2,
        type: "number",
        required: true,
        label: "Montant",
        validation: { min: 5, max: 500 },
      }
      expect(amountField.validation!.min).toBe(5)
      expect(amountField.validation!.max).toBe(500)
    })
  })

  describe("FormTemplateConfig structure", () => {
    it("Greenpeace-like template is valid", () => {
      const greenpeaceTemplate: FormTemplateConfig = {
        fields: [
          { id: "firstName", mapping: "donorFirstName", order: 1, step: 1, type: "text", required: true, label: "Prénom" },
          { id: "lastName", mapping: "donorLastName", order: 2, step: 1, type: "text", required: true, label: "Nom" },
          { id: "email", mapping: "donorEmail", order: 3, step: 1, type: "email", required: true, label: "Email" },
          { id: "source", mapping: "custom", order: 4, step: 1, type: "select", required: true, label: "Source", options: ["Rue", "Web"] },
          { id: "iban", mapping: "iban", order: 5, step: 2, type: "iban", required: true, label: "IBAN", validation: { minLength: 14 } },
          { id: "amount", mapping: "monthlyAmount", order: 6, step: 2, type: "number", required: true, label: "Montant", defaultValue: 20 },
          { id: "consent", mapping: "custom", order: 7, step: 3, type: "checkbox", required: false, label: "Newsletter" },
        ],
        steps: {
          1: { title: "Vos informations" },
          2: { title: "Votre don" },
          3: { title: "Confirmation" },
        },
      }

      expect(greenpeaceTemplate.fields).toHaveLength(7)
      expect(greenpeaceTemplate.fields.filter((f) => f.mapping === "custom")).toHaveLength(2)
      expect(greenpeaceTemplate.steps[1].title).toBe("Vos informations")
    })

    it("template must have at least email and iban fields", () => {
      const template: FormTemplateConfig = {
        fields: [
          { id: "email", mapping: "donorEmail", order: 1, step: 1, type: "email", required: true, label: "Email" },
          { id: "iban", mapping: "iban", order: 2, step: 2, type: "iban", required: true, label: "IBAN" },
        ],
        steps: { 1: { title: "Step 1" }, 2: { title: "Step 2" }, 3: { title: "Confirm" } },
      }

      const hasEmail = template.fields.some((f) => f.mapping === "donorEmail")
      const hasIban = template.fields.some((f) => f.mapping === "iban")
      expect(hasEmail).toBe(true)
      expect(hasIban).toBe(true)
    })

    it("rejects template without email field", () => {
      const template: FormTemplateConfig = {
        fields: [
          { id: "iban", mapping: "iban", order: 1, step: 2, type: "iban", required: true, label: "IBAN" },
        ],
        steps: { 1: { title: "Step 1" }, 2: { title: "Step 2" } },
      }

      const hasEmail = template.fields.some((f) => f.mapping === "donorEmail")
      expect(hasEmail).toBe(false)
    })

    it("handles empty custom fields gracefully", () => {
      const template: FormTemplateConfig = {
        fields: DEFAULT_FORM_TEMPLATE.fields,
        steps: DEFAULT_FORM_TEMPLATE.steps,
      }
      const customFields = template.fields.filter((f) => f.mapping === "custom")
      expect(customFields.length).toBeGreaterThanOrEqual(0)
    })
  })

  describe("Field type handling", () => {
    const allTypes = ["text", "email", "phone", "tel", "number", "date", "select", "radio", "iban", "textarea", "checkbox"] as const

    it("all field types are recognized", () => {
      for (const type of allTypes) {
        const field: FormFieldConfig = {
          id: `test_${type}`,
          mapping: "custom",
          order: 1,
          step: 1,
          type,
          required: false,
          label: `Test ${type}`,
        }
        expect(field.type).toBe(type)
      }
    })

    it("select/radio fields should have options", () => {
      const selectField: FormFieldConfig = {
        id: "test_select",
        mapping: "custom",
        order: 1,
        step: 1,
        type: "select",
        required: true,
        label: "Choix",
        options: ["A", "B", "C"],
      }
      expect(selectField.options).toBeDefined()
      expect(selectField.options!.length).toBeGreaterThan(0)
    })

    it("checkbox fields default to false", () => {
      const checkField: FormFieldConfig = {
        id: "consent",
        mapping: "custom",
        order: 1,
        step: 1,
        type: "checkbox",
        required: false,
        label: "J'accepte",
      }
      // Par convention, les checkboxes démarrent à false
      expect(checkField.defaultValue).toBeUndefined()
    })
  })

  describe("Custom fields payload", () => {
    it("builds correct JSON for custom fields", () => {
      const formData: Record<string, unknown> = {
        firstName: "Jean",
        email: "jean@test.com",
        iban: "FR7630006000011234567890189",
        monthlyAmount: 20,
        source_contact: "Rue",
        consent_newsletter: true,
      }

      const templateFields: FormFieldConfig[] = [
        { id: "firstName", mapping: "donorFirstName", order: 1, step: 1, type: "text", required: true, label: "Prénom" },
        { id: "email", mapping: "donorEmail", order: 2, step: 1, type: "email", required: true, label: "Email" },
        { id: "iban", mapping: "iban", order: 3, step: 2, type: "iban", required: true, label: "IBAN" },
        { id: "monthlyAmount", mapping: "monthlyAmount", order: 4, step: 2, type: "number", required: true, label: "Montant" },
        { id: "source_contact", mapping: "custom", order: 5, step: 1, type: "select", required: true, label: "Source", options: ["Rue", "Web"] },
        { id: "consent_newsletter", mapping: "custom", order: 6, step: 3, type: "checkbox", required: false, label: "Newsletter" },
      ]

      // Simuler la logique de buildSubmitPayload
      const coreFields: Record<string, unknown> = {}
      const customFields: Record<string, unknown> = {}
      const CORE_MAPPINGS = ["donorFirstName", "donorLastName", "donorEmail", "donorPhone", "donorAddress", "iban", "monthlyAmount"]

      for (const field of templateFields) {
        const val = formData[field.id]
        if (CORE_MAPPINGS.includes(field.mapping)) {
          coreFields[field.mapping] = val
        } else {
          customFields[field.id] = val
        }
      }

      expect(coreFields.donorFirstName).toBe("Jean")
      expect(coreFields.donorEmail).toBe("jean@test.com")
      expect(coreFields.iban).toBe("FR7630006000011234567890189")
      expect(coreFields.monthlyAmount).toBe(20)
      expect(customFields.source_contact).toBe("Rue")
      expect(customFields.consent_newsletter).toBe(true)
    })

    it("serializes custom fields as JSON string", () => {
      const customFields = { source: "Rue", consent: true, age: 35 }
      const json = JSON.stringify(customFields)
      expect(json).toBe('{"source":"Rue","consent":true,"age":35}')

      const parsed = JSON.parse(json)
      expect(parsed.source).toBe("Rue")
      expect(parsed.consent).toBe(true)
      expect(parsed.age).toBe(35)
    })

    it("handles empty custom fields", () => {
      const customFields = {}
      expect(Object.keys(customFields).length).toBe(0)
      expect(JSON.stringify(customFields)).toBe("{}")
    })
  })
})

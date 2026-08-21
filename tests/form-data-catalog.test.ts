import { describe, expect, it } from "vitest"
import { DEFAULT_FORM_TEMPLATE } from "@/lib/form-templates/types"
import {
  DEFAULT_ALLOWED_FORM_FIELD_IDS,
  parseAllowedFormFieldIds,
  validateTemplateFields,
} from "@/lib/form-data-catalog"

describe("form data access policy", () => {
  it("uses the approved baseline when no organization policy exists", () => {
    expect(parseAllowedFormFieldIds(null)).toEqual(DEFAULT_ALLOWED_FORM_FIELD_IDS)
  })

  it("rejects template fields not enabled for the organization", () => {
    const result = validateTemplateFields(DEFAULT_FORM_TEMPLATE, ["firstName", "email", "iban"])
    expect(result).toContain("Champs non autorisés")
  })

  it("allows business custom fields", () => {
    const config = {
      ...DEFAULT_FORM_TEMPLATE,
      fields: [...DEFAULT_FORM_TEMPLATE.fields, {
        id: "unapprovedData",
        mapping: "custom",
        order: 99,
        step: 1,
        type: "text" as const,
        label: "Donnée non approuvée",
        dataClassification: "business" as const,
      }],
    }
    expect(validateTemplateFields(config, DEFAULT_ALLOWED_FORM_FIELD_IDS)).toBeNull()
  })

  it("rejects sensitive custom fields pending approval", () => {
    const config = {
      ...DEFAULT_FORM_TEMPLATE,
      fields: [...DEFAULT_FORM_TEMPLATE.fields, {
        id: "sensitiveData",
        mapping: "custom",
        order: 99,
        step: 1,
        type: "text" as const,
        label: "Donnée sensible",
        dataClassification: "sensitive" as const,
      }],
    }
    expect(validateTemplateFields(config, DEFAULT_ALLOWED_FORM_FIELD_IDS)).toContain("données sensibles")
  })
})

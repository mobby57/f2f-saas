import { DEFAULT_FORM_TEMPLATE, FormTemplateConfig } from "@/lib/form-templates/types"

export type FormDataField = {
  id: string
  label: string
  category: "identity" | "contact" | "address" | "payment" | "consent"
  required: boolean
}

export const FORM_DATA_CATALOG: FormDataField[] = DEFAULT_FORM_TEMPLATE.fields.map((field) => ({
  id: field.id,
  label: field.label,
  category:
    field.section === "payment" ? "payment" :
    field.section === "custom" ? "consent" :
    field.id === "street" || field.id === "zip" || field.id === "city" || field.id === "country" ? "address" :
    field.id === "email" || field.id === "phone" ? "contact" : "identity",
  required: Boolean(field.required),
}))

export const DEFAULT_ALLOWED_FORM_FIELD_IDS = FORM_DATA_CATALOG.map((field) => field.id)
const catalogIds = new Set(DEFAULT_ALLOWED_FORM_FIELD_IDS)

export function parseAllowedFormFieldIds(value: string | null | undefined): string[] {
  if (!value) return DEFAULT_ALLOWED_FORM_FIELD_IDS

  try {
    const parsed: unknown = JSON.parse(value)
    if (Array.isArray(parsed) && parsed.every((id) => typeof id === "string" && catalogIds.has(id))) {
      return parsed
    }
  } catch {
    // An invalid policy must not silently grant access to additional data.
  }

  return []
}

export function validateTemplateFields(config: FormTemplateConfig, allowedIds: string[]): string | null {
  const unsupportedFields = config.fields.filter(
    (field) => !catalogIds.has(field.id) && (field.mapping !== "custom" || field.dataClassification === "sensitive")
  )
  if (unsupportedFields.length > 0) {
    return "Les données sensibles doivent être activées par MS Conseil dans le catalogue avant publication."
  }

  const blockedFields = config.fields
    .filter((field) => catalogIds.has(field.id) && !allowedIds.includes(field.id))
    .map((field) => field.label)

  if (blockedFields.length > 0) {
    return `Champs non autorisés pour cette organisation : ${blockedFields.join(", ")}`
  }

  return null
}

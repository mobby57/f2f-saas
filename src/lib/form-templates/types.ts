/**
 * Form Templates — Types and configuration for dynamic adhesion forms.
 *
 * Allows associations to customize the adhesion form fields
 * (required fields, custom fields, field order, validation rules).
 */

export type FieldType = "text" | "email" | "phone" | "tel" | "number" | "date" | "select" | "radio" | "iban" | "textarea" | "checkbox"

export interface FieldMapping {
  dbField: string // Nom du champ en base (ex: "donorFirstName")
  label: string
  type: FieldType
  required: boolean
  placeholder?: string
  options?: string[] // Pour les select
  min?: number
  max?: number
  pattern?: string
}

export interface FormFieldConfig {
  id: string
  mapping: string // DB field name (ex: "donorFirstName") or "custom" for custom fields
  order: number
  visible?: boolean
  section?: "donor" | "payment" | "custom"
  type?: FieldType
  defaultValue?: string | number | boolean
  step: number
  required?: boolean
  label: string
  placeholder?: string
  options?: string[] // For select/radio fields
  helpText?: string // Helper text below field
  conditionalOn?: { fieldId: string; value: string | number | boolean }
  validation?: {
    min?: number
    max?: number
    minLength?: number
    maxLength?: number
    pattern?: string
  }
}

export interface FormTemplateConfig {
  id?: string
  name?: string
  description?: string
  fields: FormFieldConfig[]
  sections?: {
    donor: { title: string; description?: string }
    payment: { title: string; description?: string }
    custom: { title: string; description?: string }
  }
  steps: Record<number, { title: string; description?: string }>
}

// ─── DEFAULT TEMPLATE ───────────────────────────────────────────────────────

export const DEFAULT_FORM_TEMPLATE: FormTemplateConfig = {
  id: "default",
  name: "Formulaire standard",
  description: "Formulaire d'adhésion par défaut avec les champs essentiels",
  steps: {
    1: { title: "Donateur", description: "Informations personnelles" },
    2: { title: "Paiement", description: "Coordonnées bancaires et montant" },
    3: { title: "Confirmation", description: "Vérification et validation" },
  },
  sections: {
    donor: { title: "Donateur", description: "Informations personnelles" },
    payment: { title: "Paiement", description: "Coordonnées bancaires et montant" },
    custom: { title: "Informations complémentaires" },
  },
  fields: [
    {
      id: "firstName",
      mapping: "donorFirstName",
      order: 1,
      visible: true,
      section: "donor",
      step: 1,
      type: "text",
      required: true,
      label: "Prénom",
      placeholder: "Prénom",
    },
    {
      id: "lastName",
      mapping: "donorLastName",
      order: 2,
      visible: true,
      section: "donor",
      step: 1,
      type: "text",
      required: true,
      label: "Nom",
      placeholder: "Nom de famille",
    },
    {
      id: "email",
      mapping: "donorEmail",
      order: 3,
      visible: true,
      section: "donor",
      step: 1,
      type: "email",
      required: true,
      label: "Email",
      placeholder: "email@exemple.com",
    },
    {
      id: "phone",
      mapping: "donorPhone",
      order: 4,
      visible: true,
      section: "donor",
      step: 1,
      type: "phone",
      required: false,
      label: "Téléphone",
      placeholder: "06 12 34 56 78",
    },
    {
      id: "address",
      mapping: "donorAddress",
      order: 5,
      visible: true,
      section: "donor",
      step: 1,
      type: "textarea",
      required: false,
      label: "Adresse",
      placeholder: "Adresse postale",
    },
    {
      id: "birthDate",
      mapping: "donorBirthDate",
      order: 6,
      visible: true,
      section: "donor",
      step: 1,
      type: "date",
      required: false,
      label: "Date de naissance",
    },
    {
      id: "iban",
      mapping: "iban",
      order: 10,
      visible: true,
      section: "payment",
      step: 2,
      type: "iban",
      required: true,
      label: "IBAN",
      placeholder: "FR76 3000 6000 0112 3456 7890 189",
      validation: { minLength: 14 },
    },
    {
      id: "monthlyAmount",
      mapping: "monthlyAmount",
      order: 11,
      visible: true,
      section: "payment",
      step: 2,
      type: "number",
      required: true,
      label: "Montant mensuel (€)",
      defaultValue: 15,
      validation: { min: 5, max: 1000 },
    },
  ],
}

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
  dataClassification?: "business" | "sensitive"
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
  templateId?: string
  templateUpdatedAt?: string
  legalText?: string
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
  name: "Adhésion terrain - mandat SEPA",
  description: "Collecte structurée des données utiles au mandat, au suivi donateur et à la conformité.",
  steps: {
    1: { title: "Identité et contact", description: "Informations nécessaires au suivi de l'adhésion." },
    2: { title: "Coordonnées postales", description: "Adresse de correspondance du donateur." },
    3: { title: "Mandat de prélèvement", description: "Coordonnées bancaires et montant du don régulier." },
    4: { title: "Consentements et signature", description: "Lecture des informations, choix de communication et signature du mandat." },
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
      order: 1, visible: true, section: "donor", step: 1,
      type: "text", required: true,
      label: "Prénom", placeholder: "Prénom",
    },
    {
      id: "lastName",
      mapping: "donorLastName",
      order: 2, visible: true, section: "donor", step: 1,
      type: "text", required: true,
      label: "Nom", placeholder: "Nom de famille",
    },
    {
      id: "email",
      mapping: "donorEmail",
      order: 3, visible: true, section: "donor", step: 1,
      type: "email", required: true,
      label: "Email", placeholder: "email@exemple.com",
    },
    {
      id: "phone",
      mapping: "donorPhone",
      order: 4, visible: true, section: "donor", step: 1,
      type: "phone", required: true,
      label: "Téléphone", placeholder: "06 12 34 56 78",
      helpText: "Requis pour le suivi du mandat SEPA",
    },
    {
      id: "birthDate",
      mapping: "donorBirthDate",
      order: 5, visible: true, section: "donor", step: 1,
      type: "date", required: true,
      label: "Date de naissance",
      helpText: "Requis pour l'identification du débiteur",
    },
    {
      id: "street",
      mapping: "donorStreet",
      order: 6, visible: true, section: "donor", step: 2,
      type: "text", required: true,
      label: "Adresse", placeholder: "12 rue de la Paix",
    },
    {
      id: "zip",
      mapping: "donorZip",
      order: 7, visible: true, section: "donor", step: 2,
      type: "text", required: true,
      label: "Code postal", placeholder: "75001",
      validation: { minLength: 4, maxLength: 10 },
    },
    {
      id: "city",
      mapping: "donorCity",
      order: 8, visible: true, section: "donor", step: 2,
      type: "text", required: true,
      label: "Ville", placeholder: "Paris",
    },
    {
      id: "country",
      mapping: "donorCountry",
      order: 9, visible: true, section: "donor", step: 2,
      type: "select", required: true,
      label: "Pays",
      options: ["FR", "BE", "CH", "LU", "DE", "ES", "IT", "NL", "PT"],
      defaultValue: "FR",
    },
    {
      id: "iban",
      mapping: "iban",
      order: 10, visible: true, section: "payment", step: 3,
      type: "iban", required: true,
      label: "IBAN", placeholder: "FR76 3000 6000 0112 3456 7890 189",
      validation: { minLength: 14 },
    },
    {
      id: "bic",
      mapping: "bic",
      order: 11, visible: true, section: "payment", step: 3,
      type: "text", required: true,
      label: "BIC / SWIFT", placeholder: "BNPAFRPPXXX",
      helpText: "8 ou 11 caractères — visible sur votre RIB",
      validation: { minLength: 8, maxLength: 11 },
    },
    {
      id: "monthlyAmount",
      mapping: "monthlyAmount",
      order: 12, visible: true, section: "payment", step: 3,
      type: "number", required: true,
      label: "Montant mensuel (€)",
      defaultValue: 15,
      validation: { min: 5, max: 1000 },
    },
    {
      id: "privacyNoticeAcknowledged",
      mapping: "custom",
      order: 13, visible: true, section: "custom", step: 4,
      type: "checkbox", required: true,
      label: "Le donateur confirme avoir reçu l'information sur le traitement de ses données personnelles.",
      helpText: "Cette confirmation est requise avant la signature du mandat.",
    },
    {
      id: "marketingConsent",
      mapping: "custom",
      order: 14, visible: true, section: "custom", step: 4,
      type: "checkbox", required: false,
      label: "Le donateur souhaite recevoir les actualités et appels à soutien de l'association.",
      helpText: "Facultatif : ce choix n'a aucune incidence sur l'adhésion.",
    },
  ],
}

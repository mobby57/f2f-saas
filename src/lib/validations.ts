import { z } from "zod"

// ─── AUTH ────────────────────────────────────────────────────────────────────────

export const loginSchema = z.object({
  email: z.string().email("Email invalide"),
  password: z.string().min(4, "Mot de passe trop court (min 4 caractères)"),
})

export const registerSchema = z
  .object({
    email: z.string().email("Email invalide"),
    password: z.string().min(8, "Mot de passe trop court (min 8 caractères)"),
    name: z.string().min(2, "Nom trop court"),
  })
  .strict()

// ─── ORGANIZATIONS ───────────────────────────────────────────────────────────────

export const createOrganizationSchema = z.object({
  name: z.string().min(2, "Nom requis (min 2 caractères)"),
  siret: z.string().optional(),
  email: z.string().email("Email invalide").optional(),
  phone: z.string().optional(),
  address: z.string().optional(),
  revenuePerAdhesion: z.number().positive().optional(),
  orgShare: z.number().positive().optional(),
  agencyShare: z.number().positive().optional(),
})

export const updateOrganizationSchema = createOrganizationSchema.partial()

// ─── TEAMS ───────────────────────────────────────────────────────────────────────

export const createTeamSchema = z.object({
  name: z.string().min(2, "Nom requis (min 2 caractères)"),
  organizationId: z.string().min(1, "Organisation requise"),
  capacity: z
    .number()
    .int("La capacité doit être un entier")
    .positive("La capacité doit être un entier positif supérieur à zéro"),
  memberIds: z.array(z.string()).optional(),
})

export const updateTeamSchema = createTeamSchema.partial()

// ─── CAMPAIGNS ───────────────────────────────────────────────────────────────────

export const createCampaignSchema = z.object({
  name: z.string().min(2, "Nom requis"),
  client: z.string().min(2, "Client requis"),
  budget: z.number().positive("Budget doit être positif"),
  startDate: z.string().datetime().or(z.string().min(10)),
  endDate: z.string().datetime().or(z.string().min(10)).optional(),
  organizationId: z.string().optional(),
})

// ─── MISSIONS ────────────────────────────────────────────────────────────────────

export const createMissionSchema = z.object({
  date: z.string().min(10, "Date requise").regex(
    /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}(:\d{2})?(\.\d+)?([+-]\d{2}:\d{2}|Z)?)?$/,
    "Format date ISO invalide (attendu: YYYY-MM-DD)"
  ),
  location: z.string().min(2, "Lieu requis"),
  teamId: z.string().min(1, "Équipe requise"),
  campaignId: z.string().min(1, "Campagne requise"),
  capacity: z
    .number()
    .int("La capacité doit être un entier")
    .positive("La capacité doit être un entier positif supérieur à zéro"),
})

export const updateMissionSchema = createMissionSchema.partial()

// ─── ADHESIONS ───────────────────────────────────────────────────────────────────

export const createAdhesionSchema = z.object({
  campaignId: z.string().min(1, "Campaign requis"),
  recruiterId: z.string().optional(),
  donorFirstName: z.string().min(2, "Prénom requis"),
  donorLastName: z.string().min(2, "Nom requis"),
  donorEmail: z.string().email("Email donateur invalide"),
  donorPhone: z.string().min(10, "Téléphone requis (min 10 chiffres)").optional(),
  donorAddress: z.string().optional(),
  donorStreet: z.string().min(2, "Adresse requise").optional(),
  donorZip: z.string().min(4, "Code postal requis").optional(),
  donorCity: z.string().min(2, "Ville requise").optional(),
  donorCountry: z.string().length(2, "Code pays ISO 2 lettres").default("FR").optional(),
  donorBirthDate: z.string().min(10, "Date de naissance requise").optional(),
  iban: z
    .string()
    .min(15, "IBAN invalide")
    .max(34, "IBAN trop long")
    .regex(/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/, "Format IBAN invalide (ex: FR7630006000011234567890189)"),
  bic: z.string().min(8, "BIC requis (8 ou 11 caractères)").max(11, "BIC invalide").optional(),
  monthlyAmount: z.number().positive("Montant doit être positif").min(5, "Minimum 5€"),
  customFields: z.string().optional(),
  signature: z
    .string()
    .regex(/^data:image\/png;base64,/, "Signature PNG requise")
    .max(1_500_000, "Signature trop volumineuse"),
})

// ─── INVOICES ────────────────────────────────────────────────────────────────────

export const createInvoiceSchema = z.object({
  organizationId: z.string().min(1, "Organisation requise"),
  periodStart: z.string().datetime().or(z.string().min(10)),
  periodEnd: z.string().datetime().or(z.string().min(10)),
})

// ─── HELPERS ─────────────────────────────────────────────────────────────────────

export type LoginInput = z.infer<typeof loginSchema>
export type RegisterInput = z.infer<typeof registerSchema>
export type CreateOrganizationInput = z.infer<typeof createOrganizationSchema>
export type CreateTeamInput = z.infer<typeof createTeamSchema>
export type CreateCampaignInput = z.infer<typeof createCampaignSchema>
export type CreateMissionInput = z.infer<typeof createMissionSchema>
export type CreateAdhesionInput = z.infer<typeof createAdhesionSchema>

/**
 * Validate input against a zod schema.
 * Returns { success: true, data } or { success: false, error: string }
 */
export function validate<T>(
  schema: z.ZodSchema<T>,
  data: unknown
): { success: true; data: T } | { success: false; error: string } {
  const result = schema.safeParse(data)
  if (result.success) {
    return { success: true, data: result.data }
  }
  const messages = result.error.issues.map((i) => i.message).join(", ")
  return { success: false, error: messages }
}

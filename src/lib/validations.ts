import { z } from "zod"

// ─── AUTH ────────────────────────────────────────────────────────────────────────

export const loginSchema = z.object({
  email: z.string().email("Email invalide"),
  password: z.string().min(4, "Mot de passe trop court (min 4 caractères)"),
})

export const registerSchema = z.object({
  email: z.string().email("Email invalide"),
  password: z.string().min(8, "Mot de passe trop court (min 8 caractères)"),
  name: z.string().min(2, "Nom trop court"),
  role: z.enum(["ADMIN", "MANAGER", "FIELD", "CLIENT"]).optional(),
  organizationId: z.string().optional(),
})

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

// ─── CAMPAIGNS ───────────────────────────────────────────────────────────────────

export const createCampaignSchema = z.object({
  name: z.string().min(2, "Nom requis"),
  client: z.string().min(2, "Client requis"),
  budget: z.number().positive("Budget doit être positif"),
  startDate: z.string().datetime().or(z.string().min(10)),
  endDate: z.string().datetime().or(z.string().min(10)).optional(),
  organizationId: z.string().optional(),
})

// ─── ADHESIONS ───────────────────────────────────────────────────────────────────

export const createAdhesionSchema = z.object({
  campaignId: z.string().min(1, "Campaign requis"),
  recruiterId: z.string().min(1, "Recruteur requis"),
  donorFirstName: z.string().min(2, "Prénom requis"),
  donorLastName: z.string().min(2, "Nom requis"),
  donorEmail: z.string().email("Email donateur invalide"),
  donorPhone: z.string().optional(),
  donorAddress: z.string().optional(),
  iban: z.string().min(15, "IBAN invalide").max(34, "IBAN trop long"),
  monthlyAmount: z.number().positive("Montant doit être positif").min(5, "Minimum 5€"),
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
export type CreateCampaignInput = z.infer<typeof createCampaignSchema>
export type CreateAdhesionInput = z.infer<typeof createAdhesionSchema>

/**
 * Validate input against a zod schema.
 * Returns { success: true, data } or { success: false, error: string }
 */
export function validate<T>(schema: z.ZodSchema<T>, data: unknown):
  | { success: true; data: T }
  | { success: false; error: string } {
  const result = schema.safeParse(data)
  if (result.success) {
    return { success: true, data: result.data }
  }
  const messages = result.error.issues.map((i) => i.message).join(", ")
  return { success: false, error: messages }
}

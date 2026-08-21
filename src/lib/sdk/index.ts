import type { z } from "zod"
import type {
  loginSchema,
  registerSchema,
  createOrganizationSchema,
  createCampaignSchema,
  createAdhesionSchema,
  createInvoiceSchema,
} from "@/lib/validations"

export type LoginInput = z.infer<typeof loginSchema>
export type RegisterInput = z.infer<typeof registerSchema>
export type CreateOrganizationInput = z.infer<typeof createOrganizationSchema>
export type CreateCampaignInput = z.infer<typeof createCampaignSchema>
export type CreateAdhesionInput = z.infer<typeof createAdhesionSchema>
export type CreateInvoiceInput = z.infer<typeof createInvoiceSchema>

export interface SDKConfig {
  baseUrl: string
  token?: string
}

export interface SDKResponse<T> {
  data?: T
  error?: string
  status: number
}

export class F2FClient {
  private baseUrl: string
  private token?: string

  constructor(config: SDKConfig) {
    this.baseUrl = config.baseUrl.replace(/\/$/, "")
    this.token = config.token
  }

  private async req<T>(method: string, path: string, body?: unknown): Promise<SDKResponse<T>> {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    }
    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`
    }

    const response = await fetch(`${this.baseUrl}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    })
    const data = await response.json().catch(() => null)

    return {
      data: response.ok ? data : undefined,
      error: response.ok ? undefined : data?.error,
      status: response.status,
    }
  }

  login = (body: LoginInput) => this.req<{ token: string }>("POST", "/api/auth/login", body)
  register = (body: RegisterInput) => this.req<{ id: string }>("POST", "/api/auth/register", body)
  me = () => this.req<{ id: string; email: string; role: string }>("GET", "/api/auth/me")
  logout = () => this.req<void>("POST", "/api/auth/logout")

  getOrganizations = () => this.req<unknown[]>("GET", "/api/organizations")
  createOrganization = (body: CreateOrganizationInput) =>
    this.req<{ id: string }>("POST", "/api/organizations", body)
  getOrganization = (id: string) => this.req<unknown>("GET", `/api/organizations/${id}`)
  updateOrganization = (id: string, body: Partial<CreateOrganizationInput>) =>
    this.req<unknown>("PATCH", `/api/organizations/${id}`, body)
  deleteOrganization = (id: string) => this.req<void>("DELETE", `/api/organizations/${id}`)

  getCampaigns = (params?: Record<string, string>) =>
    this.req<unknown[]>("GET", `/api/campaigns${params ? `?${new URLSearchParams(params)}` : ""}`)
  createCampaign = (body: CreateCampaignInput) =>
    this.req<{ id: string }>("POST", "/api/campaigns", body)

  getAdhesions = (params?: Record<string, string>) =>
    this.req<{ data: unknown[]; pagination: unknown }>(
      "GET",
      `/api/adhesions${params ? `?${new URLSearchParams(params)}` : ""}`
    )
  createAdhesion = (body: CreateAdhesionInput) =>
    this.req<{ id: string }>("POST", "/api/adhesions", body)

  getQuality = (orgId: string) => this.req<unknown>("GET", `/api/quality?orgId=${orgId}`)

  getInvoices = (params?: Record<string, string>) =>
    this.req<unknown[]>("GET", `/api/invoices${params ? `?${new URLSearchParams(params)}` : ""}`)
  createInvoice = (body: CreateInvoiceInput) =>
    this.req<{ id: string }>("POST", "/api/invoices", body)

  predictAttrition = (adhesionId: string) =>
    this.req<unknown>("GET", `/api/ml/predict?adhesionId=${adhesionId}`)
  batchPredict = (orgId: string) => this.req<unknown[]>("GET", `/api/ml/predict?orgId=${orgId}`)

  getAddons = (orgId: string) => this.req<unknown[]>(`GET`, `/api/addons?orgId=${orgId}`)
  createAddon = (body: { slug: string; name: string; price: number; organizationId: string }) =>
    this.req<{ id: string }>("POST", "/api/addons", body)
  toggleAddon = (id: string, active: boolean) =>
    this.req<unknown>("PATCH", `/api/addons/${id}`, { active })
  deleteAddon = (id: string) => this.req<void>("DELETE", `/api/addons/${id}`)

  getBenchmark = () => this.req<unknown>("GET", "/api/benchmark")
  health = () => this.req<{ status: string }>("GET", "/api/health")
}

export function createClient(config: SDKConfig): F2FClient {
  return new F2FClient(config)
}

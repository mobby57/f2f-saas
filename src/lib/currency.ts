const RATES: Record<string, number> = { EUR: 1, GBP: 0.86, CHF: 0.96, CAD: 1.47 }

export type SupportedCurrency = "EUR" | "GBP" | "CHF" | "CAD"
export const SUPPORTED_CURRENCIES: SupportedCurrency[] = ["EUR", "GBP", "CHF", "CAD"]

export function convertFromEUR(amountEUR: number, to: SupportedCurrency): number {
  return Math.round(amountEUR * (RATES[to] ?? 1) * 100) / 100
}

export function convertToEUR(amount: number, from: SupportedCurrency): number {
  return Math.round((amount / (RATES[from] ?? 1)) * 100) / 100
}

export function formatCurrency(amount: number, currency: SupportedCurrency, locale = "fr-FR"): string {
  return new Intl.NumberFormat(locale, { style: "currency", currency, minimumFractionDigits: 2 }).format(amount)
}

export function getOrgCurrency(org: { currency?: string | null }): SupportedCurrency {
  const c = org.currency as SupportedCurrency
  return SUPPORTED_CURRENCIES.includes(c) ? c : "EUR"
}

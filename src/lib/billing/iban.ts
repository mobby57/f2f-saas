/**
 * Validation IBAN — format + checksum (mod 97)
 * Supporte tous les pays européens.
 */

const IBAN_LENGTHS: Record<string, number> = {
  FR: 27, DE: 22, ES: 24, IT: 27, BE: 16, NL: 18,
  PT: 25, AT: 20, CH: 21, GB: 22, IE: 22, LU: 20,
}

export interface IbanValidationResult {
  valid: boolean
  formatted: string
  country: string
  error?: string
}

export function validateIBAN(raw: string): IbanValidationResult {
  // Nettoyage
  const iban = raw.replace(/\s+/g, "").toUpperCase()

  // Format de base
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]+$/.test(iban)) {
    return { valid: false, formatted: iban, country: "", error: "Format IBAN invalide" }
  }

  const country = iban.slice(0, 2)

  // Vérifier longueur par pays
  const expectedLength = IBAN_LENGTHS[country]
  if (expectedLength && iban.length !== expectedLength) {
    return {
      valid: false,
      formatted: iban,
      country,
      error: `IBAN ${country} doit faire ${expectedLength} caractères (reçu: ${iban.length})`,
    }
  }

  // Checksum mod 97
  const rearranged = iban.slice(4) + iban.slice(0, 4)
  const numeric = rearranged
    .split("")
    .map((ch) => {
      const code = ch.charCodeAt(0)
      return code >= 65 ? (code - 55).toString() : ch
    })
    .join("")

  // BigInt pour gérer les grands nombres
  const remainder = BigInt(numeric) % 97n

  if (remainder !== 1n) {
    return { valid: false, formatted: iban, country, error: "Checksum IBAN invalide" }
  }

  // Formatage lisible (groupes de 4)
  const formatted = iban.replace(/(.{4})/g, "$1 ").trim()

  return { valid: true, formatted, country, error: undefined }
}

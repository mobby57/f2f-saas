"use client"

import { useState } from "react"

interface IbanFieldProps {
  value: string
  onChange: (fieldId: string, value: string) => void
  fieldId: string
  label?: string
  required?: boolean
  placeholder?: string
}

interface IbanValidation {
  isValid: boolean
  formatted: string
  country?: string
  bankName?: string
  bic?: string
  error?: string
}

// Longueur IBAN par pays
const IBAN_LENGTHS: Record<string, number> = {
  FR: 27, DE: 22, ES: 24, IT: 27, BE: 16, NL: 18, PT: 25,
  LU: 20, AT: 20, IE: 22, CH: 21, GB: 22, MC: 27, AD: 24,
}

// Noms de pays
const COUNTRY_NAMES: Record<string, string> = {
  FR: "France", DE: "Allemagne", ES: "Espagne", IT: "Italie",
  BE: "Belgique", NL: "Pays-Bas", PT: "Portugal", LU: "Luxembourg",
  AT: "Autriche", IE: "Irlande", CH: "Suisse", GB: "Royaume-Uni",
  MC: "Monaco", AD: "Andorre",
}

// Banques françaises par code établissement
const FR_BANKS: Record<string, string> = {
  "30001": "Banque de France",
  "30002": "BNP Paribas",
  "30003": "Société Générale",
  "30004": "Banque de France",
  "30006": "BNP Paribas",
  "30047": "CIC",
  "10107": "Banque Populaire",
  "10278": "CM-CIC",
  "12506": "La Banque Postale",
  "14505": "CM-CIC",
  "14506": "CM-CIC",
  "15589": "Crédit Mutuel",
  "16607": "Caisse d'Épargne",
  "17515": "Caisse d'Épargne",
  "20041": "Caisse d'Épargne",
  "30056": "HSBC France",
  "30066": "CIC",
  "30076": "Banque Populaire",
  "30087": "Crédit Agricole",
  "30438": "LCL",
  "30588": "Crédit Mutuel",
  "40618": "BforBank",
  "10096": "Boursorama",
  "10057": "N26",
  "16798": "Revolut",
}

/**
 * Champ IBAN avancé avec :
 * - Formatage automatique par groupes de 4
 * - Validation mod-97 (algorithme ISO 13616)
 * - Détection du pays
 * - Identification de la banque (FR)
 * - Vérification de la longueur par pays
 * - Fonctionne 100% offline
 */
export function IbanField({
  value,
  onChange,
  fieldId,
  label = "IBAN",
  required = true,
  placeholder = "FR76 3000 6000 0112 3456 7890 189",
}: IbanFieldProps) {
  const [validation, setValidation] = useState<IbanValidation | null>(null)

  const validateIban = (raw: string): IbanValidation => {
    // Nettoyer : uppercase, retirer espaces et tirets
    const cleaned = raw.replace(/[\s-]/g, "").toUpperCase()

    if (cleaned.length < 4) {
      return { isValid: false, formatted: formatIban(cleaned) }
    }

    // Extraire le code pays
    const countryCode = cleaned.substring(0, 2)
    const expectedLength = IBAN_LENGTHS[countryCode]

    // Vérifier que le pays est connu
    if (!expectedLength) {
      if (/^[A-Z]{2}$/.test(countryCode)) {
        return {
          isValid: false,
          formatted: formatIban(cleaned),
          country: countryCode,
          error: "Pays non supporté pour la validation IBAN",
        }
      }
      return {
        isValid: false,
        formatted: formatIban(cleaned),
        error: "L'IBAN doit commencer par un code pays (ex: FR, DE, BE)",
      }
    }

    // Vérifier la longueur
    if (cleaned.length !== expectedLength) {
      if (cleaned.length < expectedLength) {
        return {
          isValid: false,
          formatted: formatIban(cleaned),
          country: countryCode,
          error: `IBAN incomplet — ${expectedLength - cleaned.length} caractères manquants`,
        }
      }
      return {
        isValid: false,
        formatted: formatIban(cleaned),
        country: countryCode,
        error: `IBAN trop long — attendu ${expectedLength} caractères`,
      }
    }

    // Vérification mod-97 (ISO 13616)
    const rearranged = cleaned.substring(4) + cleaned.substring(0, 4)
    const numericString = rearranged
      .split("")
      .map((c) => {
        const code = c.charCodeAt(0)
        return code >= 65 && code <= 90 ? (code - 55).toString() : c
      })
      .join("")

    // Calcul mod-97 sur grands nombres (par morceaux)
    let remainder = 0
    for (let i = 0; i < numericString.length; i++) {
      remainder = (remainder * 10 + parseInt(numericString[i])) % 97
    }

    if (remainder !== 1) {
      return {
        isValid: false,
        formatted: formatIban(cleaned),
        country: countryCode,
        error: "IBAN invalide — vérifiez les chiffres (erreur de clé)",
      }
    }

    // Identification de la banque (France)
    let bankName: string | undefined
    if (countryCode === "FR") {
      const bankCode = cleaned.substring(4, 9)
      bankName = FR_BANKS[bankCode]
    }

    return {
      isValid: true,
      formatted: formatIban(cleaned),
      country: countryCode,
      bankName,
    }
  }

  const formatIban = (raw: string): string => {
    const cleaned = raw.replace(/[\s-]/g, "").toUpperCase()
    // Groupes de 4
    return cleaned.replace(/(.{4})/g, "$1 ").trim()
  }

  const handleChange = (raw: string) => {
    const cleaned = raw.replace(/[\s-]/g, "").toUpperCase()
    const result = validateIban(cleaned)
    setValidation(result)
    onChange(fieldId, cleaned)
  }

  return (
    <div>
      <label htmlFor={fieldId} className="block text-sm text-slate-500 mb-1">
        {label}
        {required && <span className="text-red-400 ml-1">*</span>}
      </label>

      <input
        id={fieldId}
        type="text"
        value={validation?.formatted || formatIban(value)}
        onChange={(e) => handleChange(e.target.value)}
        className={`w-full px-3 py-2.5 rounded-lg bg-white/[0.06] border text-sm font-mono tracking-wide focus:outline-none focus:ring-2 ${
          validation?.isValid === false && value.length > 5
            ? "border-red-400 focus:ring-red-500/50"
            : validation?.isValid
            ? "border-green-400 focus:ring-green-500/50"
            : "border-slate-200 focus:ring-blue-500/50"
        }`}
        placeholder={placeholder}
        required={required}
        autoComplete="off"
        maxLength={40}
        inputMode="text"
      />

      {/* Métadonnées IBAN */}
      {validation?.isValid && (
        <div className="flex flex-wrap items-center gap-2 mt-1.5">
          {validation.country && (
            <span className="text-xs bg-green-500/10 text-green-400 px-2 py-0.5 rounded">
              ✓ {COUNTRY_NAMES[validation.country] || validation.country}
            </span>
          )}
          {validation.bankName && (
            <span className="text-xs bg-blue-500/10 text-blue-400 px-2 py-0.5 rounded">
              🏦 {validation.bankName}
            </span>
          )}
        </div>
      )}

      {/* Erreur */}
      {validation?.error && value.length > 4 && (
        <p className="text-xs text-red-400 mt-1" role="alert">
          {validation.error}
        </p>
      )}

      {/* Indication pays sans erreur */}
      {!validation?.isValid && validation?.country && !validation?.error && (
        <span className="text-xs text-slate-400 mt-1 block">
          {COUNTRY_NAMES[validation.country]} — {IBAN_LENGTHS[validation.country]} caractères attendus
        </span>
      )}
    </div>
  )
}

"use client"

import { useState, useCallback } from "react"

interface PhoneValidatorProps {
  value: string
  onChange: (fieldId: string, value: string) => void
  fieldId: string
  label?: string
  required?: boolean
  placeholder?: string
  countryCode?: string
}

interface PhoneValidation {
  isValid: boolean
  formatted: string
  type: "mobile" | "landline" | "unknown"
  error?: string
}

/**
 * Champ téléphone avec :
 * - Formatage automatique FR (06 XX XX XX XX)
 * - Détection mobile vs fixe
 * - Validation en temps réel
 * - Indicatif pays auto
 */
export function PhoneValidator({
  value,
  onChange,
  fieldId,
  label = "Téléphone",
  required = false,
  placeholder = "06 12 34 56 78",
  countryCode = "FR",
}: PhoneValidatorProps) {
  const [validation, setValidation] = useState<PhoneValidation | null>(null)

  const validatePhone = useCallback(
    (raw: string): PhoneValidation => {
      // Nettoyer : garder uniquement les chiffres et le +
      const cleaned = raw.replace(/[^\d+]/g, "")

      // Vide
      if (cleaned.length === 0) {
        return { isValid: false, formatted: "", type: "unknown" }
      }

      // France
      if (countryCode === "FR") {
        let digits = cleaned

        // Convertir +33 en 0
        if (digits.startsWith("+33")) {
          digits = "0" + digits.slice(3)
        } else if (digits.startsWith("33") && digits.length >= 11) {
          digits = "0" + digits.slice(2)
        }

        // Vérifier la longueur
        if (digits.length !== 10) {
          return {
            isValid: false,
            formatted: raw,
            type: "unknown",
            error: "Le numéro doit contenir 10 chiffres",
          }
        }

        // Vérifier le préfixe
        const prefix = digits.substring(0, 2)
        let type: "mobile" | "landline" | "unknown" = "unknown"

        if (["06", "07"].includes(prefix)) {
          type = "mobile"
        } else if (["01", "02", "03", "04", "05", "09"].includes(prefix)) {
          type = "landline"
        } else if (prefix === "08") {
          return {
            isValid: false,
            formatted: raw,
            type: "unknown",
            error: "Les numéros spéciaux (08) ne sont pas acceptés",
          }
        } else {
          return {
            isValid: false,
            formatted: raw,
            type: "unknown",
            error: "Préfixe invalide",
          }
        }

        // Formater : XX XX XX XX XX
        const formatted = digits.replace(/(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})/, "$1 $2 $3 $4 $5")

        return { isValid: true, formatted, type }
      }

      // Autres pays : validation basique (longueur)
      if (cleaned.length >= 8 && cleaned.length <= 15) {
        return { isValid: true, formatted: cleaned, type: "unknown" }
      }

      return {
        isValid: false,
        formatted: raw,
        type: "unknown",
        error: "Numéro invalide",
      }
    },
    [countryCode]
  )

  const handleChange = (raw: string) => {
    const result = validatePhone(raw)
    setValidation(result)

    // Envoyer la valeur formatée si valide, sinon la valeur brute
    onChange(fieldId, result.isValid ? result.formatted : raw)
  }

  return (
    <div>
      <label htmlFor={fieldId} className="block text-sm text-slate-500 mb-1">
        {label}
        {!required && <span className="text-slate-400 ml-1">(optionnel)</span>}
      </label>

      <div className="relative">
        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-400">
          🇫🇷 +33
        </div>
        <input
          id={fieldId}
          type="tel"
          value={value}
          onChange={(e) => handleChange(e.target.value)}
          className={`w-full pl-16 pr-10 py-2.5 rounded-lg bg-white/[0.06] border text-sm focus:outline-none focus:ring-2 ${
            validation?.isValid === false && value.length > 3
              ? "border-red-400 focus:ring-red-500/50"
              : validation?.isValid
              ? "border-green-400 focus:ring-green-500/50"
              : "border-slate-200 focus:ring-blue-500/50"
          }`}
          placeholder={placeholder}
          required={required}
          autoComplete="tel"
          inputMode="tel"
        />

        {/* Indicateur type */}
        {validation?.isValid && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs">
            {validation.type === "mobile" && (
              <span className="text-green-400 bg-green-500/10 px-1.5 py-0.5 rounded">📱 Mobile</span>
            )}
            {validation.type === "landline" && (
              <span className="text-yellow-400 bg-yellow-500/10 px-1.5 py-0.5 rounded">☎️ Fixe</span>
            )}
          </span>
        )}
      </div>

      {/* Error */}
      {validation?.error && value.length > 3 && (
        <p className="text-xs text-red-400 mt-1" role="alert">
          {validation.error}
        </p>
      )}

      {/* Aide */}
      {validation?.isValid && validation.type === "landline" && (
        <p className="text-xs text-yellow-400 mt-1">
          ⚠️ Numéro fixe détecté — un mobile est préférable pour le recontact SMS
        </p>
      )}
    </div>
  )
}

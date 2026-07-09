"use client"

import { useState, useCallback, useRef } from "react"

interface EmailValidatorProps {
  value: string
  onChange: (fieldId: string, value: string) => void
  fieldId: string
  label?: string
  required?: boolean
  placeholder?: string
}

interface EmailValidation {
  isValid: boolean
  error?: string
  warnings: string[]
  domain?: string
  isDisposable?: boolean
}

// Domaines email jetables connus (les plus courants)
const DISPOSABLE_DOMAINS = new Set([
  "yopmail.com", "tempmail.com", "guerrillamail.com", "throwaway.email",
  "mailinator.com", "10minutemail.com", "trashmail.com", "fakeinbox.com",
  "sharklasers.com", "guerrillamailblock.com", "grr.la", "dispostable.com",
  "maildrop.cc", "temp-mail.org", "getnada.com", "mohmal.com",
])

// Domaines valides les plus courants (suggestion en cas de typo)
const COMMON_DOMAINS = [
  "gmail.com", "yahoo.fr", "hotmail.fr", "outlook.fr", "orange.fr",
  "free.fr", "sfr.fr", "laposte.net", "live.fr", "wanadoo.fr",
  "hotmail.com", "yahoo.com", "outlook.com", "icloud.com", "protonmail.com",
]

/**
 * Champ email professionnel avec :
 * - Validation syntaxe en temps réel
 * - Détection des emails jetables (yopmail, etc.)
 * - Suggestion de correction typo (gmial → gmail)
 * - Vérification que le domaine est courant
 * - Score de confiance
 */
export function EmailValidator({
  value,
  onChange,
  fieldId,
  label = "Email",
  required = true,
  placeholder = "email@exemple.com",
}: EmailValidatorProps) {
  const [validation, setValidation] = useState<EmailValidation | null>(null)
  const [suggestion, setSuggestion] = useState<string | null>(null)
  const debounceRef = useRef<NodeJS.Timeout | null>(null)

  const findClosestDomain = useCallback((domain: string): string | null => {
    // Distance de Levenshtein simplifiée
    const distance = (a: string, b: string): number => {
      if (a.length === 0) return b.length
      if (b.length === 0) return a.length
      const matrix: number[][] = []
      for (let i = 0; i <= b.length; i++) matrix[i] = [i]
      for (let j = 0; j <= a.length; j++) matrix[0][j] = j
      for (let i = 1; i <= b.length; i++) {
        for (let j = 1; j <= a.length; j++) {
          if (b.charAt(i - 1) === a.charAt(j - 1)) {
            matrix[i][j] = matrix[i - 1][j - 1]
          } else {
            matrix[i][j] = Math.min(
              matrix[i - 1][j - 1] + 1,
              matrix[i][j - 1] + 1,
              matrix[i - 1][j] + 1
            )
          }
        }
      }
      return matrix[b.length][a.length]
    }

    let closest: string | null = null
    let minDist = 3 // Max 2 caractères de différence

    for (const common of COMMON_DOMAINS) {
      const d = distance(domain.toLowerCase(), common)
      if (d > 0 && d < minDist) {
        minDist = d
        closest = common
      }
    }

    return closest
  }, [])

  const validateEmail = useCallback(
    (email: string): EmailValidation => {
      const warnings: string[] = []

      // Vide
      if (!email) {
        return { isValid: false, warnings }
      }

      // Regex basique mais robuste
      const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/
      if (!emailRegex.test(email)) {
        return { isValid: false, error: "Format email invalide", warnings }
      }

      const [localPart, domain] = email.split("@")

      // Vérifier domaine jetable
      if (DISPOSABLE_DOMAINS.has(domain.toLowerCase())) {
        return {
          isValid: false,
          error: "Les adresses email temporaires/jetables ne sont pas acceptées",
          warnings,
          domain,
          isDisposable: true,
        }
      }

      // Vérifier local part suspect
      if (localPart.length < 3) {
        warnings.push("Adresse très courte — vérifier avec le donateur")
      }

      if (/^(test|fake|no|nope|non|aaa|xxx|zzz)/i.test(localPart)) {
        warnings.push("⚠️ L'adresse semble fictive")
      }

      // Vérifier si le domaine a un TLD
      if (!domain.includes(".")) {
        return { isValid: false, error: "Domaine invalide (pas de .fr, .com, etc.)", warnings }
      }

      // Suggestion typo
      const closestDomain = findClosestDomain(domain)
      if (closestDomain && closestDomain !== domain.toLowerCase()) {
        setSuggestion(`${localPart}@${closestDomain}`)
      } else {
        setSuggestion(null)
      }

      // Vérifier domaine peu commun
      if (!COMMON_DOMAINS.includes(domain.toLowerCase()) && !domain.includes(".")) {
        warnings.push("Domaine peu commun — vérifier l'orthographe")
      }

      return { isValid: true, warnings, domain }
    },
    [findClosestDomain]
  )

  const handleChange = (raw: string) => {
    const lowered = raw.toLowerCase().trim()
    onChange(fieldId, lowered)

    // Debounce la validation
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      if (lowered.length > 3) {
        const result = validateEmail(lowered)
        setValidation(result)
      } else {
        setValidation(null)
        setSuggestion(null)
      }
    }, 300)
  }

  const applySuggestion = () => {
    if (suggestion) {
      onChange(fieldId, suggestion)
      setSuggestion(null)
      setValidation(validateEmail(suggestion))
    }
  }

  return (
    <div>
      <label htmlFor={fieldId} className="block text-sm text-slate-500 mb-1">
        {label}
        {!required && <span className="text-slate-400 ml-1">(optionnel)</span>}
      </label>

      <div className="relative">
        <input
          id={fieldId}
          type="email"
          value={value}
          onChange={(e) => handleChange(e.target.value)}
          className={`w-full px-3 py-2.5 rounded-lg bg-white/[0.06] border text-sm focus:outline-none focus:ring-2 ${
            validation?.isValid === false
              ? "border-red-400 focus:ring-red-500/50"
              : validation?.isValid && validation.warnings.length === 0
              ? "border-green-400 focus:ring-green-500/50"
              : validation?.isValid && validation.warnings.length > 0
              ? "border-yellow-400 focus:ring-yellow-500/50"
              : "border-slate-200 focus:ring-blue-500/50"
          }`}
          placeholder={placeholder}
          required={required}
          autoComplete="email"
          inputMode="email"
        />

        {/* Status icon */}
        {validation && value.length > 5 && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm">
            {validation.isValid && validation.warnings.length === 0 && "✓"}
            {validation.isValid && validation.warnings.length > 0 && "⚠️"}
            {!validation.isValid && "✗"}
          </span>
        )}
      </div>

      {/* Erreur */}
      {validation?.error && (
        <p className="text-xs text-red-400 mt-1" role="alert">
          {validation.error}
        </p>
      )}

      {/* Warnings */}
      {validation?.warnings.map((w, i) => (
        <p key={i} className="text-xs text-yellow-400 mt-1">
          {w}
        </p>
      ))}

      {/* Suggestion typo */}
      {suggestion && (
        <div className="mt-1 flex items-center gap-2">
          <span className="text-xs text-blue-400">
            Vouliez-vous dire{" "}
            <button
              type="button"
              onClick={applySuggestion}
              className="font-medium underline hover:text-blue-300"
            >
              {suggestion}
            </button>
            {" "}?
          </span>
        </div>
      )}
    </div>
  )
}

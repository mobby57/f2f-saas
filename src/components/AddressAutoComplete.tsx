"use client"

import { useState, useCallback } from "react"

interface AddressAutoCompleteProps {
  value: string
  onChange: (fieldId: string, value: string) => void
  fieldId: string
  label?: string
  required?: boolean
  placeholder?: string
}

interface AddressSuggestion {
  label: string
  street: string
  city: string
  postalCode: string
  country: string
}

/**
 * Adresse avec auto-complétion et validation format.
 * - Recherche en temps réel (API gouvernementale FR : api-adresse.data.gouv.fr)
 * - Formatage normalisé
 * - Fonctionne offline (saisie libre sans suggestion)
 */
export function AddressAutoComplete({
  value,
  onChange,
  fieldId,
  label = "Adresse",
  required = false,
  placeholder = "Commencez à taper l'adresse...",
}: AddressAutoCompleteProps) {
  const [suggestions, setSuggestions] = useState<AddressSuggestion[]>([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [loading, setLoading] = useState(false)

  const searchAddress = useCallback(
    async (query: string) => {
      if (query.length < 5) {
        setSuggestions([])
        return
      }

      setLoading(true)
      try {
        // API adresse du gouvernement français (gratuite, pas de clé)
        const res = await fetch(
          `https://api-adresse.data.gouv.fr/search/?q=${encodeURIComponent(query)}&limit=5`
        )
        if (res.ok) {
          const data = await res.json()
          const results: AddressSuggestion[] = data.features.map(
            (f: { properties: { label: string; name: string; city: string; postcode: string; country?: string } }) => ({
              label: f.properties.label,
              street: f.properties.name,
              city: f.properties.city,
              postalCode: f.properties.postcode,
              country: f.properties.country || "France",
            })
          )
          setSuggestions(results)
          setShowSuggestions(true)
        }
      } catch {
        // Offline : pas de suggestions, saisie libre
        setSuggestions([])
      } finally {
        setLoading(false)
      }
    },
    []
  )

  const handleInput = (val: string) => {
    onChange(fieldId, val)
    searchAddress(val)
  }

  const selectSuggestion = (suggestion: AddressSuggestion) => {
    onChange(fieldId, suggestion.label)
    setShowSuggestions(false)
    setSuggestions([])
  }

  return (
    <div className="relative">
      <label htmlFor={fieldId} className="block text-sm text-slate-500 mb-1">
        {label}
        {!required && <span className="text-slate-400 ml-1">(optionnel)</span>}
      </label>

      <div className="relative">
        <input
          id={fieldId}
          type="text"
          value={value}
          onChange={(e) => handleInput(e.target.value)}
          onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
          onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
          className="w-full px-3 py-2.5 rounded-lg bg-white/[0.06] border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
          placeholder={placeholder}
          required={required}
          autoComplete="off"
        />
        {loading && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 animate-pulse">
            ...
          </span>
        )}
      </div>

      {/* Dropdown suggestions */}
      {showSuggestions && suggestions.length > 0 && (
        <ul className="absolute z-50 w-full mt-1 bg-white border border-slate-200 rounded-lg shadow-lg max-h-48 overflow-y-auto">
          {suggestions.map((s, i) => (
            <li
              key={i}
              onClick={() => selectSuggestion(s)}
              className="px-3 py-2 text-sm cursor-pointer hover:bg-blue-50 border-b border-slate-100 last:border-0"
            >
              <span className="font-medium">{s.street}</span>
              <br />
              <span className="text-slate-400 text-xs">
                {s.postalCode} {s.city}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

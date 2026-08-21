"use client"

import { createContext, useContext, useState, useCallback, type ReactNode } from "react"
import { type Locale, type TranslationKey, DEFAULT_LOCALE, getDictionary, SUPPORTED_LOCALES } from "@/lib/i18n"

interface I18nContextType {
  locale: Locale
  setLocale: (locale: Locale) => void
  t: (key: TranslationKey, params?: Record<string, string | number>) => string
}

const I18nContext = createContext<I18nContextType | null>(null)

export function I18nProvider({ children, initialLocale = DEFAULT_LOCALE }: { children: ReactNode; initialLocale?: Locale }) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale)
  const [dict, setDict] = useState(() => getDictionary(initialLocale))

  const setLocale = useCallback((newLocale: Locale) => {
    if (SUPPORTED_LOCALES.includes(newLocale)) {
      setLocaleState(newLocale)
      setDict(getDictionary(newLocale))
      // Persist in cookie
      document.cookie = `locale=${newLocale};path=/;max-age=31536000;SameSite=Strict`
    }
  }, [])

  const t = useCallback((key: TranslationKey, params?: Record<string, string | number>): string => {
    let value = dict[key] || key
    if (params) {
      Object.entries(params).forEach(([k, v]) => {
        value = value.replace(`{${k}}`, String(v))
      })
    }
    return value
  }, [dict])

  return (
    <I18nContext.Provider value={{ locale, setLocale, t }}>
      {children}
    </I18nContext.Provider>
  )
}

export function useTranslation() {
  const context = useContext(I18nContext)
  if (!context) {
    // Fallback: return default locale translations without context
    const dict = getDictionary(DEFAULT_LOCALE)
    return {
      locale: DEFAULT_LOCALE as Locale,
      setLocale: () => {},
      t: (key: TranslationKey) => dict[key] || key,
    }
  }
  return context
}

/**
 * Language switcher component
 */
export function LanguageSwitcher() {
  const { locale, setLocale } = useTranslation()

  return (
    <div className="flex items-center gap-1">
      <button
        onClick={() => setLocale("fr")}
        className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
          locale === "fr" ? "bg-blue-500/20 text-blue-400" : "text-gray-400 hover:text-white"
        }`}
        aria-label="Français"
      >
        FR
      </button>
      <button
        onClick={() => setLocale("en")}
        className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
          locale === "en" ? "bg-blue-500/20 text-blue-400" : "text-gray-400 hover:text-white"
        }`}
        aria-label="English"
      >
        EN
      </button>
    </div>
  )
}

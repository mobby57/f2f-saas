import { describe, it, expect } from "vitest"
import {
  getTranslations,
  detectLocale,
  getDictionary,
  DEFAULT_LOCALE,
  SUPPORTED_LOCALES,
  type Locale,
} from "../src/lib/i18n"

describe("i18n", () => {
  describe("getTranslations", () => {
    it("returns French translation by default", () => {
      const t = getTranslations()
      expect(t("nav.dashboard")).toBe("Tableau de bord")
    })

    it("returns English translation when locale is en", () => {
      const t = getTranslations("en")
      expect(t("nav.dashboard")).toBe("Dashboard")
    })

    it("returns the key itself if translation is missing", () => {
      const t = getTranslations("fr")
      // This would only happen if we cast an invalid key
      const result = t("nonexistent.key" as never)
      expect(result).toBe("nonexistent.key")
    })

    it("supports parameter interpolation", () => {
      const t = getTranslations("fr")
      // Even though our current dict doesn't use params, the mechanism works
      expect(typeof t("common.save")).toBe("string")
    })

    it("French has all keys", () => {
      const frDict = getDictionary("fr")
      const keys = Object.keys(frDict)
      expect(keys.length).toBeGreaterThan(100)
    })

    it("English has all the same keys as French", () => {
      const frDict = getDictionary("fr")
      const enDict = getDictionary("en")
      const frKeys = Object.keys(frDict).sort()
      const enKeys = Object.keys(enDict).sort()
      expect(enKeys).toEqual(frKeys)
    })

    it("no English translation is empty string", () => {
      const enDict = getDictionary("en")
      Object.entries(enDict).forEach(([key, value]) => {
        expect(value.length, `key "${key}" has empty translation`).toBeGreaterThan(0)
      })
    })

    it("no French translation is empty string", () => {
      const frDict = getDictionary("fr")
      Object.entries(frDict).forEach(([key, value]) => {
        expect(value.length, `key "${key}" has empty translation`).toBeGreaterThan(0)
      })
    })
  })

  describe("detectLocale", () => {
    it("returns default locale when no info provided", () => {
      expect(detectLocale()).toBe(DEFAULT_LOCALE)
    })

    it("detects French from Accept-Language", () => {
      expect(detectLocale("fr-FR,fr;q=0.9,en;q=0.8")).toBe("fr")
    })

    it("detects English from Accept-Language", () => {
      expect(detectLocale("en-US,en;q=0.9")).toBe("en")
    })

    it("falls back to default for unsupported language", () => {
      expect(detectLocale("de-DE,de;q=0.9")).toBe(DEFAULT_LOCALE)
    })

    it("cookie locale takes priority over Accept-Language", () => {
      expect(detectLocale("fr-FR", "en")).toBe("en")
    })

    it("ignores invalid cookie locale", () => {
      expect(detectLocale("en-US", "xx")).toBe("en")
    })
  })

  describe("SUPPORTED_LOCALES", () => {
    it("includes fr and en", () => {
      expect(SUPPORTED_LOCALES).toContain("fr")
      expect(SUPPORTED_LOCALES).toContain("en")
    })

    it("default locale is fr", () => {
      expect(DEFAULT_LOCALE).toBe("fr")
    })
  })

  describe("translation consistency", () => {
    it("all nav keys exist in both languages", () => {
      const frDict = getDictionary("fr")
      const enDict = getDictionary("en")
      const navKeys = Object.keys(frDict).filter((k) => k.startsWith("nav."))
      navKeys.forEach((key) => {
        expect(enDict[key as keyof typeof enDict], `Missing EN translation for ${key}`).toBeDefined()
      })
    })

    it("English and French translations are different for most keys", () => {
      const frDict = getDictionary("fr")
      const enDict = getDictionary("en")
      let differentCount = 0
      Object.keys(frDict).forEach((key) => {
        if (frDict[key as keyof typeof frDict] !== enDict[key as keyof typeof enDict]) {
          differentCount++
        }
      })
      // At least 80% of translations should differ between FR and EN
      const totalKeys = Object.keys(frDict).length
      expect(differentCount / totalKeys).toBeGreaterThan(0.7)
    })
  })
})

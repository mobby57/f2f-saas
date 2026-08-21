import { describe, it, expect, beforeAll } from "vitest"
import { encrypt, decrypt, maskIban, isEncrypted } from "../src/lib/crypto"
import {
  encryptIban,
  decryptIban,
  getDisplayIban,
  needsEncryption,
} from "../src/lib/iban.service"

// Set test encryption key
beforeAll(() => {
  process.env.ENCRYPTION_KEY =
    "0ffa63e40efc9cc488f8db9ca7ffc9c49e958cbd527ccd069bfb738112a8d2e0"
})

describe("Crypto Module", () => {
  describe("encrypt / decrypt", () => {
    it("encrypts and decrypts correctly", () => {
      const plaintext = "FR7630001007941234567890185"
      const encrypted = encrypt(plaintext)
      expect(encrypted).not.toBe(plaintext)
      expect(decrypt(encrypted)).toBe(plaintext)
    })

    it("produces different ciphertext each time (random IV)", () => {
      const plaintext = "FR7630001007941234567890185"
      const enc1 = encrypt(plaintext)
      const enc2 = encrypt(plaintext)
      expect(enc1).not.toBe(enc2) // Different IVs
      expect(decrypt(enc1)).toBe(plaintext)
      expect(decrypt(enc2)).toBe(plaintext)
    })

    it("fails with tampered ciphertext", () => {
      const encrypted = encrypt("test-data")
      const tampered = encrypted.slice(0, -4) + "AAAA"
      expect(() => decrypt(tampered)).toThrow()
    })

    it("handles empty string", () => {
      const encrypted = encrypt("")
      expect(decrypt(encrypted)).toBe("")
    })

    it("handles unicode", () => {
      const plaintext = "FR76 éàü ñ"
      const encrypted = encrypt(plaintext)
      expect(decrypt(encrypted)).toBe(plaintext)
    })
  })

  describe("maskIban", () => {
    it("masks a standard French IBAN", () => {
      const result = maskIban("FR7630001007941234567890185")
      expect(result).toContain("FR76")
      expect(result).toContain("85")
      expect(result).not.toContain("123456789")
    })

    it("preserves first 4 and last 2 characters", () => {
      const result = maskIban("DE89370400440532013000")
      expect(result.replace(/\s/g, "").startsWith("DE89")).toBe(true)
      expect(result.replace(/\s/g, "").endsWith("00")).toBe(true)
    })

    it("formats in groups of 4", () => {
      const result = maskIban("FR7630001007941234567890185")
      const groups = result.split(" ")
      // All groups except possibly last should be 4 chars
      groups.slice(0, -1).forEach((g) => expect(g.length).toBe(4))
    })

    it("handles short input gracefully", () => {
      expect(maskIban("FR")).toBe("XXXX XXXX")
    })
  })

  describe("isEncrypted", () => {
    it("returns true for encrypted values", () => {
      const encrypted = encrypt("FR7630001007941234567890185")
      expect(isEncrypted(encrypted)).toBe(true)
    })

    it("returns false for plain IBAN", () => {
      expect(isEncrypted("FR7630001007941234567890185")).toBe(false)
    })

    it("returns false for short strings", () => {
      expect(isEncrypted("hello")).toBe(false)
    })
  })
})

describe("IBAN Service", () => {
  it("encryptIban encrypts a plain IBAN", () => {
    const encrypted = encryptIban("FR76 3000 1007 9412 3456 7890 185")
    expect(encrypted).not.toContain("FR76")
    expect(isEncrypted(encrypted)).toBe(true)
  })

  it("encryptIban is idempotent", () => {
    const plain = "FR7630001007941234567890185"
    const encrypted = encryptIban(plain)
    const doubleEncrypted = encryptIban(encrypted)
    expect(doubleEncrypted).toBe(encrypted) // Didn't encrypt again
  })

  it("decryptIban decrypts an encrypted IBAN", () => {
    const plain = "FR7630001007941234567890185"
    const encrypted = encryptIban(plain)
    expect(decryptIban(encrypted)).toBe(plain)
  })

  it("decryptIban passes through plain text (legacy)", () => {
    const plain = "FR7630001007941234567890185"
    expect(decryptIban(plain)).toBe(plain)
  })

  it("getDisplayIban masks an encrypted IBAN", () => {
    const encrypted = encryptIban("FR7630001007941234567890185")
    const display = getDisplayIban(encrypted)
    expect(display).toContain("FR76")
    expect(display).toContain("85")
    expect(display).not.toContain("123456789")
  })

  it("needsEncryption detects plain text", () => {
    expect(needsEncryption("FR7630001007941234567890185")).toBe(true)
  })

  it("needsEncryption returns false for encrypted", () => {
    const encrypted = encryptIban("FR7630001007941234567890185")
    expect(needsEncryption(encrypted)).toBe(false)
  })
})

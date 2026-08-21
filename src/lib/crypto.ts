/**
 * Crypto utility — AES-256-GCM encryption for sensitive data (IBANs, etc.)
 *
 * Usage:
 *   import { encrypt, decrypt, mask } from '@/lib/crypto'
 *   const encrypted = encrypt(iban)
 *   const decrypted = decrypt(encrypted)
 *   const masked = mask(iban) // "FR76 XXXX XXXX XXXX XX89"
 *
 * Requires: ENCRYPTION_KEY env var (64 hex chars = 32 bytes)
 * Generate with: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
 */

import { createCipheriv, createDecipheriv, randomBytes } from "crypto"

const ALGORITHM = "aes-256-gcm"
const IV_LENGTH = 16
const AUTH_TAG_LENGTH = 16

function getKey(): Buffer {
  const key = process.env.ENCRYPTION_KEY
  if (!key) {
    throw new Error(
      "ENCRYPTION_KEY environment variable is required. " +
        'Generate with: node -e "console.log(require(\'crypto\').randomBytes(32).toString(\'hex\'))"'
    )
  }
  if (key.length !== 64) {
    throw new Error("ENCRYPTION_KEY must be 64 hex characters (32 bytes)")
  }
  return Buffer.from(key, "hex")
}

/**
 * Encrypt a plaintext string using AES-256-GCM.
 * Returns a base64 string: iv + authTag + ciphertext
 */
export function encrypt(plaintext: string): string {
  const key = getKey()
  const iv = randomBytes(IV_LENGTH)
  const cipher = createCipheriv(ALGORITHM, key, iv)

  let encrypted = cipher.update(plaintext, "utf8")
  encrypted = Buffer.concat([encrypted, cipher.final()])
  const authTag = cipher.getAuthTag()

  // Pack: iv (16) + authTag (16) + ciphertext
  const packed = Buffer.concat([iv, authTag, encrypted])
  return packed.toString("base64")
}

/**
 * Decrypt a base64 encrypted string produced by encrypt().
 */
export function decrypt(encryptedBase64: string): string {
  const key = getKey()
  const packed = Buffer.from(encryptedBase64, "base64")

  // Unpack
  const iv = packed.subarray(0, IV_LENGTH)
  const authTag = packed.subarray(IV_LENGTH, IV_LENGTH + AUTH_TAG_LENGTH)
  const ciphertext = packed.subarray(IV_LENGTH + AUTH_TAG_LENGTH)

  const decipher = createDecipheriv(ALGORITHM, key, iv)
  decipher.setAuthTag(authTag)

  let decrypted = decipher.update(ciphertext)
  decrypted = Buffer.concat([decrypted, decipher.final()])

  return decrypted.toString("utf8")
}

/**
 * Mask an IBAN for display purposes.
 * Shows only country code + first 2 digits + last 2 digits.
 * Example: "FR7630001007941234567890185" → "FR76 XXXX XXXX XXXX XX85"
 */
export function maskIban(iban: string): string {
  const clean = iban.replace(/\s/g, "")
  if (clean.length < 8) return "XXXX XXXX"

  const prefix = clean.slice(0, 4) // Country + 2 check digits
  const suffix = clean.slice(-2)
  const middleLength = clean.length - 6 // minus prefix(4) and suffix(2)
  const masked = "X".repeat(middleLength)

  // Format in groups of 4
  const full = prefix + masked + suffix
  return full.replace(/(.{4})/g, "$1 ").trim()
}

/**
 * Check if a value looks like it's already encrypted (base64 format).
 * Useful for idempotent encrypt operations.
 */
export function isEncrypted(value: string): boolean {
  // Encrypted values are base64 and at least 32 bytes (iv + authTag minimum)
  if (value.length < 44) return false // 32 bytes in base64 = 44 chars
  try {
    const buf = Buffer.from(value, "base64")
    return buf.length >= IV_LENGTH + AUTH_TAG_LENGTH + 4 // At least 4 bytes of ciphertext
  } catch {
    return false
  }
}

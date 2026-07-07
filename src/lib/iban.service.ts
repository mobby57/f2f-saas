/**
 * IBAN Service — Secure access layer for IBAN data.
 *
 * All IBAN operations (read, write, display) MUST go through this service.
 * IBANs are stored encrypted in the database (AES-256-GCM).
 */

import { encrypt, decrypt, maskIban, isEncrypted } from "./crypto"

/**
 * Encrypt an IBAN for storage in the database.
 * Idempotent — won't double-encrypt.
 */
export function encryptIban(plainIban: string): string {
  if (isEncrypted(plainIban)) return plainIban // Already encrypted
  const normalized = plainIban.replace(/\s/g, "").toUpperCase()
  return encrypt(normalized)
}

/**
 * Decrypt an IBAN from the database.
 * Returns the plain IBAN string.
 */
export function decryptIban(encryptedIban: string): string {
  if (!isEncrypted(encryptedIban)) return encryptedIban // Not encrypted (legacy data)
  return decrypt(encryptedIban)
}

/**
 * Get a masked version of an IBAN for display in the UI.
 * Does NOT require decryption if the plain IBAN is known.
 * If the IBAN is encrypted, decrypts first then masks.
 */
export function getDisplayIban(storedIban: string): string {
  const plain = isEncrypted(storedIban) ? decrypt(storedIban) : storedIban
  return maskIban(plain)
}

/**
 * Check if the IBAN field needs migration (stored in plain text).
 */
export function needsEncryption(storedIban: string): boolean {
  return !isEncrypted(storedIban)
}

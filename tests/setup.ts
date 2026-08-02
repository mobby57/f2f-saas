import "@testing-library/jest-dom/vitest"
import { webcrypto } from "node:crypto"

process.env.AUTH_SECRET ??= "test-auth-secret-that-is-at-least-32-characters"

Object.defineProperty(globalThis, "crypto", {
  value: webcrypto,
  configurable: true,
})

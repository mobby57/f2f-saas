export function hasValidWebhookSecret(
  providedSecret: string | null,
  expectedSecret: string | undefined
): boolean {
  if (!providedSecret || !expectedSecret) {
    return false
  }

  const provided = new TextEncoder().encode(providedSecret)
  const expected = new TextEncoder().encode(expectedSecret)

  if (provided.length !== expected.length) {
    return false
  }

  let difference = 0
  for (let index = 0; index < provided.length; index++) {
    difference |= provided[index] ^ expected[index]
  }

  return difference === 0
}

export function hasValidCronSecret(request: Request): boolean {
  const authorization = request.headers.get("authorization")
  const bearerSecret = authorization?.startsWith("Bearer ")
    ? authorization.slice("Bearer ".length)
    : null

  return hasValidWebhookSecret(
    request.headers.get("x-cron-secret") ?? bearerSecret,
    process.env.CRON_SECRET
  )
}

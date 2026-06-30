// Quick test script for local API
const BASE = "http://127.0.0.1:3000"

async function test() {
  console.log("🧪 Testing F2F SaaS API...\n")

  // 1. Login as admin
  console.log("1️⃣  Login (admin@f2f.com)")
  const loginRes = await fetch(`${BASE}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "admin@f2f.com", password: "admin" }),
  })
  const loginData = await loginRes.json()
  console.log(`   Status: ${loginRes.status}`)
  console.log(`   User: ${loginData.user?.name} (${loginData.user?.role})`)

  // Get cookie
  const cookie = loginRes.headers.getSetCookie?.()?.find(c => c.startsWith("f2f-token"))
    ?? loginRes.headers.get("set-cookie")
  const token = cookie?.split("f2f-token=")[1]?.split(";")[0]
  console.log(`   Token: ${token ? "✅ received" : "❌ missing"}\n`)

  if (!token) {
    console.log("Cannot continue without token")
    return
  }

  const headers = { Cookie: `f2f-token=${token}` }

  // 2. /api/auth/me
  console.log("2️⃣  GET /api/auth/me")
  const meRes = await fetch(`${BASE}/api/auth/me`, { headers })
  const meData = await meRes.json()
  console.log(`   Status: ${meRes.status}`)
  console.log(`   Response: ${JSON.stringify(meData)}\n`)

  // 3. Adhesion stats
  console.log("3️⃣  GET /api/adhesions?myStats=true")
  const statsRes = await fetch(`${BASE}/api/adhesions?myStats=true`, { headers })
  const statsData = await statsRes.json()
  console.log(`   Status: ${statsRes.status}`)
  console.log(`   Response: ${JSON.stringify(statsData)}\n`)

  // 4. Login as recruiter
  console.log("4️⃣  Login (lucas@f2f.com)")
  const loginR = await fetch(`${BASE}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "lucas@f2f.com", password: "admin" }),
  })
  const loginRData = await loginR.json()
  const cookieR = loginR.headers.getSetCookie?.()?.find(c => c.startsWith("f2f-token"))
    ?? loginR.headers.get("set-cookie")
  const tokenR = cookieR?.split("f2f-token=")[1]?.split(";")[0]
  console.log(`   User: ${loginRData.user?.name} (${loginRData.user?.role})`)
  console.log(`   Token: ${tokenR ? "✅" : "❌"}\n`)

  if (tokenR) {
    const hR = { Cookie: `f2f-token=${tokenR}` }

    // 5. Recruiter stats
    console.log("5️⃣  GET /api/adhesions?myStats=true (recruiter)")
    const rStats = await fetch(`${BASE}/api/adhesions?myStats=true`, { headers: hR })
    const rStatsData = await rStats.json()
    console.log(`   Status: ${rStats.status}`)
    console.log(`   Today: ${JSON.stringify(rStatsData)}\n`)
  }

  // 6. Invoice stats (admin)
  console.log("6️⃣  GET /api/invoices?organizationId=...")
  const orgId = loginData.user?.organizationId
  const invRes = await fetch(`${BASE}/api/invoices?organizationId=${orgId}`, { headers })
  console.log(`   Status: ${invRes.status}`)
  if (invRes.ok) {
    const invData = await invRes.json()
    console.log(`   Invoices: ${invData.invoices?.length ?? 0}\n`)
  } else {
    const err = await invRes.json()
    console.log(`   Error: ${JSON.stringify(err)}\n`)
  }

  // 7. Test dashboard page (SSR)
  console.log("7️⃣  GET /dashboard (SSR page)")
  const dashRes = await fetch(`${BASE}/dashboard`, { headers, redirect: "manual" })
  console.log(`   Status: ${dashRes.status}`)
  if (dashRes.status === 200) {
    const html = await dashRes.text()
    console.log(`   HTML length: ${html.length} chars`)
    console.log(`   Contains KPI: ${html.includes("CA Total") || html.includes("Bonjour")}`)
  } else if (dashRes.status === 307 || dashRes.status === 302) {
    console.log(`   Redirect to: ${dashRes.headers.get("location")}`)
  }

  console.log("\n✅ Tests complete!")
}

test().catch(console.error)

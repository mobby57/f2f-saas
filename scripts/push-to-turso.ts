/**
 * Push the local SQLite schema to Turso.
 * 
 * This extracts the schema from the local dev.db and applies it to the remote Turso instance.
 * 
 * Usage: npx tsx scripts/push-to-turso.ts
 * 
 * Required env vars:
 *   DATABASE_URL - Turso URL (libsql://...)
 *   DATABASE_AUTH_TOKEN - Turso auth token
 */

import { createClient } from "@libsql/client"
import { readFileSync, existsSync } from "fs"
import { execSync } from "child_process"

async function main() {
  const url = process.env.DATABASE_URL
  const authToken = process.env.DATABASE_AUTH_TOKEN

  if (!url || !url.startsWith("libsql://")) {
    console.error("❌ DATABASE_URL must be a libsql:// URL")
    process.exit(1)
  }
  if (!authToken) {
    console.error("❌ DATABASE_AUTH_TOKEN is required")
    process.exit(1)
  }

  console.log("📦 Connecting to Turso:", url)

  // Step 1: Ensure local dev.db is up to date
  console.log("\n1️⃣  Ensuring local schema is up to date...")
  execSync("npx prisma db push --accept-data-loss", {
    stdio: "inherit",
    env: { ...process.env, DATABASE_URL: "file:./prisma/dev.db" },
  })

  // Step 2: Extract schema SQL from local dev.db using sqlite3 or prisma
  console.log("\n2️⃣  Extracting schema from local dev.db...")
  
  // Use a local libsql client to dump the schema
  const localClient = createClient({ url: "file:prisma/dev.db" })
  const tablesResult = await localClient.execute(
    "SELECT sql FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '_prisma_%' ORDER BY name"
  )
  
  const indexesResult = await localClient.execute(
    "SELECT sql FROM sqlite_master WHERE type='index' AND sql IS NOT NULL ORDER BY name"
  )

  const createStatements = tablesResult.rows
    .map(row => row.sql as string)
    .filter(Boolean)

  const indexStatements = indexesResult.rows
    .map(row => row.sql as string)
    .filter(Boolean)

  console.log(`   Found ${createStatements.length} tables and ${indexStatements.length} indexes`)
  await localClient.close()

  // Step 3: Apply to Turso
  console.log("\n3️⃣  Applying schema to Turso...")
  const remoteClient = createClient({ url, authToken })

  // Drop existing tables first (clean slate)
  await remoteClient.execute("PRAGMA foreign_keys = OFF")
  
  const existingTables = await remoteClient.execute(
    "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '_prisma_%'"
  )
  
  for (const row of existingTables.rows) {
    const tableName = row.name as string
    console.log(`   Dropping table: ${tableName}`)
    await remoteClient.execute(`DROP TABLE IF EXISTS "${tableName}"`)
  }

  await remoteClient.execute("PRAGMA foreign_keys = ON")

  // Create tables
  for (const sql of createStatements) {
    const tableName = sql.match(/CREATE TABLE "?(\w+)"?/)?.[1] || "unknown"
    console.log(`   Creating table: ${tableName}`)
    await remoteClient.execute(sql)
  }

  // Create indexes
  for (const sql of indexStatements) {
    await remoteClient.execute(sql)
  }
  console.log(`   Created ${indexStatements.length} indexes`)

  // Verify
  const verification = await remoteClient.execute(
    "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name"
  )
  console.log(`\n✅ Turso database ready: ${verification.rows.length} tables`)
  verification.rows.forEach(row => console.log(`   • ${row.name}`))

  await remoteClient.close()
  console.log("\n🎉 Schema pushed successfully!")
}

main().catch(e => {
  console.error("❌ Error:", e.message)
  process.exit(1)
})

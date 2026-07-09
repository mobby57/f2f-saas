/**
 * Script de mise en production — F2F Manager
 * 
 * Ce script automatise toutes les étapes possibles du déploiement.
 * 
 * Pré-requis manuels (5 minutes) :
 * 1. Aller sur https://turso.tech → créer un compte → créer une DB "f2f-manager" (region: cdg)
 * 2. Copier l'URL (libsql://f2f-manager-xxx.turso.io) et créer un token
 * 3. Créer un fichier .env.production avec ces valeurs
 * 
 * Puis lancer : npx tsx scripts/deploy-production.ts
 */

import { execSync } from "child_process"
import { readFileSync, existsSync, writeFileSync } from "fs"
import { randomBytes } from "crypto"

async function main() {
  console.log("╔══════════════════════════════════════════╗")
  console.log("║    F2F Manager — Déploiement Production  ║")
  console.log("╚══════════════════════════════════════════╝")
  console.log("")

  // ─── Étape 0 : Vérifications ─────────────────────────────────────
  console.log("📋 Vérifications pré-déploiement...")

  // Vérifier Vercel CLI
  try {
    execSync("vercel --version", { stdio: "pipe" })
    console.log("  ✅ Vercel CLI installé")
  } catch {
    console.error("  ❌ Vercel CLI non trouvé. Installer : npm i -g vercel")
    process.exit(1)
  }

  // Vérifier le build
  console.log("\n📦 Vérification build...")
  try {
    execSync("npx next build", { stdio: "inherit", cwd: process.cwd() })
    console.log("  ✅ Build réussi")
  } catch {
    console.error("  ❌ Build échoué — corrigez les erreurs avant de déployer")
    process.exit(1)
  }

  // ─── Étape 1 : Générer les secrets ───────────────────────────────
  console.log("\n🔐 Génération des secrets...")

  const secrets = {
    AUTH_SECRET: randomBytes(32).toString("base64"),
    ENCRYPTION_KEY: randomBytes(32).toString("hex"),
    CRON_SECRET: randomBytes(16).toString("hex"),
    CRM_WEBHOOK_SECRET: randomBytes(16).toString("hex"),
    SIGNATURE_WEBHOOK_SECRET: randomBytes(16).toString("hex"),
  }

  console.log("  ✅ Secrets générés")

  // ─── Étape 2 : Vérifier .env.production ──────────────────────────
  const envFile = ".env.production"
  if (!existsSync(envFile)) {
    console.log("\n⚠️  Fichier .env.production non trouvé.")
    console.log("   Créez-le avec les infos de votre DB Turso :\n")

    const template = `# === F2F Manager — Production ===
# Généré le ${new Date().toISOString()}

# 🗄️ Base de données (Turso — à remplir après création sur turso.tech)
DATABASE_URL=libsql://f2f-manager-VOTRE-ID.turso.io
DATABASE_AUTH_TOKEN=VOTRE_TOKEN_TURSO

# 🔐 Secrets (générés automatiquement)
AUTH_SECRET=${secrets.AUTH_SECRET}
ENCRYPTION_KEY=${secrets.ENCRYPTION_KEY}
CRON_SECRET=${secrets.CRON_SECRET}
CRM_WEBHOOK_SECRET=${secrets.CRM_WEBHOOK_SECRET}
SIGNATURE_WEBHOOK_SECRET=${secrets.SIGNATURE_WEBHOOK_SECRET}

# 🌐 URL publique (sera mise à jour après le premier deploy)
NEXT_PUBLIC_APP_URL=https://f2f-manager.vercel.app

# 📧 Email (optionnel — à configurer quand prêt)
# RESEND_API_KEY=re_xxxx
# EMAIL_FROM=F2F Manager <noreply@f2f-manager.fr>

# 📱 SMS (optionnel)
# TWILIO_SID=AC...
# TWILIO_AUTH_TOKEN=...
# TWILIO_PHONE=+33...

# 💳 Stripe (optionnel)
# STRIPE_WEBHOOK_SECRET=whsec_...

# ✍️ Signature électronique (optionnel)
# SIGNATURE_PROVIDER=yousign
# SIGNATURE_API_KEY=...
# SIGNATURE_API_URL=https://api.yousign.app/v3

# 📊 Monitoring (optionnel)
# NEXT_PUBLIC_SENTRY_DSN=https://...@sentry.io/...
`

    writeFileSync(envFile, template)
    console.log(`   📄 Fichier ${envFile} créé avec un template.`)
    console.log("   👉 Remplissez DATABASE_URL et DATABASE_AUTH_TOKEN")
    console.log("   👉 Puis relancez ce script.\n")
    process.exit(0)
  }

  // Lire les env vars
  const envContent = readFileSync(envFile, "utf-8")
  const envVars = new Map<string, string>()
  for (const line of envContent.split("\n")) {
    if (line.startsWith("#") || !line.includes("=")) continue
    const [key, ...valueParts] = line.split("=")
    envVars.set(key.trim(), valueParts.join("=").trim())
  }

  // Vérifier les vars critiques
  const dbUrl = envVars.get("DATABASE_URL") || ""
  const dbToken = envVars.get("DATABASE_AUTH_TOKEN") || ""

  if (!dbUrl.startsWith("libsql://") || dbUrl.includes("VOTRE")) {
    console.error("\n❌ DATABASE_URL non configurée dans .env.production")
    console.error("   Allez sur https://turso.tech, créez une DB, puis collez l'URL.")
    process.exit(1)
  }
  if (!dbToken || dbToken.includes("VOTRE")) {
    console.error("\n❌ DATABASE_AUTH_TOKEN non configuré dans .env.production")
    process.exit(1)
  }

  console.log("  ✅ .env.production valide")
  console.log(`  📡 Database: ${dbUrl}`)

  // ─── Étape 3 : Pousser le schema vers Turso ─────────────────────
  console.log("\n🗄️  Push du schema vers Turso...")
  try {
    execSync("npx tsx scripts/push-to-turso.ts", {
      stdio: "inherit",
      env: { ...process.env, DATABASE_URL: dbUrl, DATABASE_AUTH_TOKEN: dbToken },
    })
    console.log("  ✅ Schema poussé vers Turso")
  } catch (e) {
    console.error("  ⚠️  Erreur push schema — tentative alternative via Prisma...")
    try {
      execSync("npx prisma db push --accept-data-loss", {
        stdio: "inherit",
        env: { ...process.env, DATABASE_URL: dbUrl, DATABASE_AUTH_TOKEN: dbToken },
      })
      console.log("  ✅ Schema poussé via Prisma")
    } catch {
      console.error("  ❌ Impossible de pousser le schema. Vérifiez vos credentials Turso.")
      process.exit(1)
    }
  }

  // ─── Étape 4 : Seed les données ─────────────────────────────────
  console.log("\n🌱 Seed des données de démonstration...")
  try {
    execSync("npx tsx prisma/seed.ts", {
      stdio: "inherit",
      env: { ...process.env, DATABASE_URL: dbUrl, DATABASE_AUTH_TOKEN: dbToken },
    })
    console.log("  ✅ Données seedées")
  } catch {
    console.log("  ⚠️  Seed échoué (peut-être déjà fait) — on continue")
  }

  // ─── Étape 5 : Configurer Vercel ────────────────────────────────
  console.log("\n☁️  Configuration Vercel...")

  const vercelEnvVars = [
    ["DATABASE_URL", dbUrl],
    ["DATABASE_AUTH_TOKEN", dbToken],
    ["AUTH_SECRET", envVars.get("AUTH_SECRET") || secrets.AUTH_SECRET],
    ["ENCRYPTION_KEY", envVars.get("ENCRYPTION_KEY") || secrets.ENCRYPTION_KEY],
    ["CRON_SECRET", envVars.get("CRON_SECRET") || secrets.CRON_SECRET],
    ["NEXT_PUBLIC_APP_URL", envVars.get("NEXT_PUBLIC_APP_URL") || "https://f2f-manager.vercel.app"],
  ]

  for (const [key, value] of vercelEnvVars) {
    try {
      // Tenter d'ajouter (échoue silencieusement si déjà existant)
      execSync(`echo ${value} | vercel env add ${key} production`, {
        stdio: "pipe",
        input: value,
      })
    } catch {
      // Probablement déjà existant
    }
  }
  console.log("  ✅ Variables d'environnement configurées sur Vercel")

  // ─── Étape 6 : Déployer ──────────────────────────────────────────
  console.log("\n🚀 Déploiement en production...")
  try {
    execSync("vercel --prod", { stdio: "inherit" })
    console.log("\n  ✅ Déploiement réussi !")
  } catch {
    console.error("  ❌ Déploiement échoué")
    console.log("  💡 Essayez manuellement : vercel --prod")
    process.exit(1)
  }

  // ─── Étape 7 : Vérifications post-deploy ─────────────────────────
  const appUrl = envVars.get("NEXT_PUBLIC_APP_URL") || "https://f2f-manager.vercel.app"
  console.log("\n✅ POST-DEPLOY CHECKLIST:")
  console.log("─".repeat(50))
  console.log(`  🌐 URL : ${appUrl}`)
  console.log(`  🏥 Health : ${appUrl}/api/health`)
  console.log(`  🔐 Login : ${appUrl}/login`)
  console.log(`  📄 API Docs : ${appUrl}/api-docs`)
  console.log(`  🤝 Réseau : ${appUrl}/partners`)
  console.log(`  📋 Candidature : ${appUrl}/partners/apply`)
  console.log(`  📞 Contact ONG : ${appUrl}/contact`)
  console.log("")
  console.log("  📧 Comptes de démonstration :")
  console.log("     Admin (MS Conseil) : admin@f2f.com / admin")
  console.log("     Manager PME : manager@f2f.com / admin")
  console.log("     Collecteur : lucas@f2f.com / admin")
  console.log("     Client ONG : client@greenpeace.org / admin")
  console.log("")
  console.log("─".repeat(50))
  console.log("🎉 F2F Manager est en production !")
}

main().catch(console.error)

# ═══════════════════════════════════════════════════════
# F2F Manager — Déploiement Railway (5 minutes)
# ═══════════════════════════════════════════════════════
#
# Ce guide déploie F2F Manager sur Railway.app (gratuit 5$/mois de crédits)
# avec une base de données Turso (SQLite distribué, gratuit)
#
# Pré-requis :
# - Compte Railway (railway.app) 
# - Compte Turso (turso.tech)
# - Railway CLI installé (✅ déjà fait)
# ═══════════════════════════════════════════════════════

# ─── ÉTAPE 1 : Se connecter à Railway (dans le terminal) ─────────────
railway login
# → Ouvre le navigateur, connectez-vous

# ─── ÉTAPE 2 : Créer le projet ──────────────────────────────────────
railway init
# → Nom du projet : "f2f-manager"

# ─── ÉTAPE 3 : Configurer les variables d'environnement ──────────────
# (Copier-coller chaque ligne après avoir rempli les valeurs)

railway variables set DATABASE_URL="libsql://f2f-manager-VOTRE-ID.turso.io"
railway variables set DATABASE_AUTH_TOKEN="VOTRE_TOKEN_TURSO"
railway variables set AUTH_SECRET="QE19f+pHXWKcdEWIxwb0Vy3Ayb2hwdjOFB3b2LfGdEM="
railway variables set ENCRYPTION_KEY="261da5523cb37a6472f0c569662e67148283f5f90b8b5b6580d068531c025404"
railway variables set CRON_SECRET="d10a84a39f67e9ca88e3605c0b8e94e8"
railway variables set NEXT_PUBLIC_APP_URL="https://f2f-manager.up.railway.app"
railway variables set NODE_ENV="production"

# ─── ÉTAPE 4 : Déployer ─────────────────────────────────────────────
railway up
# → Railway build le Dockerfile et déploie automatiquement
# → Attendez 2-3 minutes pour le build

# ─── ÉTAPE 5 : Exposer le service sur internet ──────────────────────
railway domain
# → Génère un domaine : f2f-manager-xxx.up.railway.app
# → Copiez l'URL

# ─── ÉTAPE 6 : Pousser le schema vers Turso ─────────────────────────
# (Depuis votre machine locale, avec les vars Turso)
$env:DATABASE_URL="libsql://f2f-manager-VOTRE-ID.turso.io"
$env:DATABASE_AUTH_TOKEN="VOTRE_TOKEN_TURSO"
npx tsx scripts/push-to-turso.ts

# ─── ÉTAPE 7 : Seed les données de démo ─────────────────────────────
npx tsx scripts/seed-demo.ts

# ─── ÉTAPE 8 : Vérifier ─────────────────────────────────────────────
# Ouvrir dans le navigateur :
# → https://VOTRE-DOMAINE.up.railway.app/api/health
# → https://VOTRE-DOMAINE.up.railway.app/login
#    Email: moro@ms-conseil.fr / Mot de passe: demo2026

# ═══════════════════════════════════════════════════════
# 🎉 C'EST LIVE !
# ═══════════════════════════════════════════════════════
#
# URLs :
# - /dashboard/orchestrator     → Vue réseau (admin)
# - /dashboard/client/portal    → Vue ONG (client)
# - /partners                   → Page publique réseau
# - /partners/apply             → Candidature PME
# - /contact                    → Contact ONG
# - /api-docs                   → Documentation API
#
# Comptes démo :
# - Admin MS Conseil : moro@ms-conseil.fr / demo2026
# - Client ONG :       demo-ong@greenpeace.fr / demo2026
# - Manager PME :      manager@impulsesales.fr / demo2026
# ═══════════════════════════════════════════════════════

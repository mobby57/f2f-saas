# Guide de Mise en Production — F2F Manager

> Temps estimé : 30-45 minutes
> Pré-requis : compte GitHub, carte bancaire (pour Vercel Pro si besoin)

---

## Étape 1 : Base de données (Turso — 5 min)

Turso est un SQLite distribué edge-compatible. Votre stack utilise déjà `@prisma/adapter-libsql`, donc c'est un fit parfait — pas besoin de migrer le schema vers PostgreSQL.

```bash
# Installer le CLI Turso
# Windows (avec scoop) :
scoop install turso

# Ou via npm :
npm install -g @turso/cli

# Se connecter
turso auth login

# Créer la base de données (choisir la région eu-west)
turso db create f2f-manager --location cdg  # Paris

# Récupérer l'URL
turso db show f2f-manager --url
# → libsql://f2f-manager-xxx.turso.io

# Créer un token d'authentification
turso db tokens create f2f-manager
# → eyJhbGciOiJFZERTQSIsInR5cCI6IkpXVCJ9...
```

**Variables à noter :**
- `DATABASE_URL` = `libsql://f2f-manager-xxx.turso.io`
- `DATABASE_AUTH_TOKEN` = le token généré

---

## Étape 2 : Initialiser la BDD production (2 min)

```bash
# Pusher le schema vers Turso
DATABASE_URL=libsql://f2f-manager-xxx.turso.io \
DATABASE_AUTH_TOKEN=your-token \
npx prisma db push

# (Optionnel) Seed les données initiales
DATABASE_URL=libsql://f2f-manager-xxx.turso.io \
DATABASE_AUTH_TOKEN=your-token \
npx tsx prisma/seed.ts
```

---

## Étape 3 : Déployer sur Vercel (10 min)

```bash
# Installer Vercel CLI si pas fait
npm i -g vercel

# Lier le projet
vercel link

# Ajouter les variables d'environnement
vercel env add DATABASE_URL production
# → Coller : libsql://f2f-manager-xxx.turso.io

vercel env add DATABASE_AUTH_TOKEN production
# → Coller : votre token Turso

vercel env add AUTH_SECRET production
# → Générer : node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"

vercel env add ENCRYPTION_KEY production
# → Générer : node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

vercel env add NEXT_PUBLIC_APP_URL production
# → Votre domaine : https://f2f-manager.vercel.app (ou custom)

vercel env add CRON_SECRET production
# → Générer : node -e "console.log(require('crypto').randomBytes(16).toString('hex'))"

# Déployer
vercel --prod
```

---

## Étape 4 : Monitoring Sentry (5 min)

1. Créer un compte sur [sentry.io](https://sentry.io) (gratuit, 5k events/mois)
2. Créer un projet "Next.js"
3. Récupérer le DSN
4. Ajouter les variables :

```bash
vercel env add NEXT_PUBLIC_SENTRY_DSN production
# → https://xxxx@o000000.ingest.sentry.io/000000

# Optionnel (source maps en CI) :
vercel env add SENTRY_ORG production
vercel env add SENTRY_PROJECT production
vercel env add SENTRY_AUTH_TOKEN production
```

5. Redéployer : `vercel --prod`

---

## Étape 5 : Chiffrer les IBANs existants (2 min)

```bash
# Depuis votre machine, avec les vars de prod :
DATABASE_URL=libsql://f2f-manager-xxx.turso.io \
DATABASE_AUTH_TOKEN=your-token \
ENCRYPTION_KEY=your-prod-key \
npx tsx scripts/encrypt-ibans.ts
```

---

## Étape 6 : Domaine custom (5 min, optionnel)

```bash
# Ajouter un domaine
vercel domains add f2f-manager.ms-conseil.fr

# Configurer le DNS chez votre registrar :
# CNAME f2f-manager → cname.vercel-dns.com
```

---

## Étape 7 : Vérifications post-déploiement

```bash
# Health check
curl https://your-domain.vercel.app/api/health

# Attendu :
# {"status":"healthy","timestamp":"...","checks":{"database":{"status":"ok"}}}

# Tester le login
# Ouvrir https://your-domain.vercel.app/login
# → admin@f2f-solutions.fr / admin (si seedé)
```

---

## Étape 8 : Monitoring externe (5 min, gratuit)

Configurer un uptime monitor sur le health check :

**Option A : UptimeRobot (gratuit, 5 min interval)**
1. uptimerobot.com → créer un compte
2. Ajouter un monitor HTTP : `GET https://your-domain/api/health`
3. Alerte email si status ≠ 200

**Option B : Vercel Cron (déjà en infra)**
Le workflow `backup.yml` dans GitHub Actions peut aussi servir de heartbeat.

---

## Récapitulatif des coûts

| Service | Plan | Coût/mois |
|---------|------|-----------|
| Vercel | Hobby (suffisant pour démarrer) | 0€ |
| Turso | Starter (500M rows read, 25 DBs) | 0€ |
| Sentry | Developer (5k events) | 0€ |
| UptimeRobot | Free (50 monitors) | 0€ |
| Domaine | .fr | ~1€/mois |
| **TOTAL** | | **~1€/mois** |

Quand vous scalerez (>100 req/s, >5 GB données) :
- Vercel Pro : 20$/mois
- Turso Scaler : 29$/mois
- Sentry Team : 26$/mois

---

## Checklist finale

- [ ] `curl /api/health` retourne `{"status":"healthy"}`
- [ ] Login fonctionne
- [ ] Dashboard affiche les données
- [ ] IBANs masqués dans l'UI
- [ ] Sentry reçoit un test event (throw volontaire)
- [ ] UptimeRobot ping toutes les 5 min
- [ ] Backup BDD testé (turso db shell + .dump)

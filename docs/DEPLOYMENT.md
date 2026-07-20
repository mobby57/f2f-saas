# Déploiement — Guide rapide

## Option 1 : Démo locale (immédiat)

```bash
npm run dev
# → http://localhost:3000
```

Partager via tunnel (pour démo à distance) :

```bash
npx localtunnel --port 3000
# ou
npx ngrok http 3000
```

---

## Option 2 : Vercel + Turso (recommandé pour démo publique)

### 1. Créer une base Turso (gratuit)

```bash
# Installer Turso CLI
# Windows: winget install chiselstrike.turso
# ou aller sur https://turso.tech

turso auth signup
turso db create f2f-manager
turso db show f2f-manager --url
turso db tokens create f2f-manager
```

### 2. Configurer l'env

Dans `.env.production` (ou Vercel dashboard) :

```
DATABASE_URL="libsql://f2f-manager-[votre-username].turso.io"
DATABASE_AUTH_TOKEN="[votre-token-turso]"
AUTH_SECRET="[générer avec: openssl rand -base64 32]"
NEXT_PUBLIC_APP_URL="https://votre-app.vercel.app"
```

### 3. Mettre à jour le prisma client pour production

Dans `src/lib/prisma.ts`, modifier :

```ts
const adapter = new PrismaLibSql({
  url: process.env.DATABASE_URL!,
  authToken: process.env.DATABASE_AUTH_TOKEN,
})
```

### 4. Déployer

```bash
vercel --prod
```

### 5. Pousser le schema + seed

```bash
# Après déploiement, avec les vars d'env production
DATABASE_URL="libsql://..." npx prisma db push
DATABASE_URL="libsql://..." npx tsx prisma/seed.ts
```

---

## Option 3 : Docker (auto-hébergement)

Les images publiées par CI sont disponibles dans GitHub Container Registry :

```bash
docker pull ghcr.io/mobby57/f2f-saas:latest # main
docker pull ghcr.io/mobby57/f2f-saas:staging # develop
```

```bash
docker build -t f2f-manager .
docker run -p 3000:3000 \
  -e DATABASE_URL="file:./prisma/prod.db" \
  -e AUTH_SECRET="votre-secret-32-chars-minimum" \
  -e NEXT_PUBLIC_APP_URL="https://votre-domaine.fr" \
  f2f-manager
```

Pour la persistance, monter un volume :

```bash
docker run -p 3000:3000 \
  -v f2f-data:/app/prisma \
  --env-file .env.production \
  f2f-manager
```

---

## Option 4 : VPS (Scaleway / OVH — production FR)

### Pourquoi ?

- Hébergement France (RGPD)
- PostgreSQL dédié
- Plus crédible pour les ONG

### Stack recommandée

- Scaleway DEV1-S (4€/mois) ou OVH Starter (5€/mois)
- PostgreSQL managé (Scaleway: 8€/mois)
- Nginx reverse proxy + Let's Encrypt SSL
- PM2 ou systemd pour le process Node

### Coût total : ~15€/mois

```bash
# Sur le VPS
git clone [votre-repo]
cd f2f-saas
npm install
npx prisma generate
npx prisma db push
npx prisma db seed
npm run build
npm start
```

---

## Checklist pré-déploiement

- [ ] Changer AUTH_SECRET (≥ 32 caractères aléatoires)
- [ ] Configurer DATABASE_URL vers la DB production
- [ ] Vérifier NEXT_PUBLIC_APP_URL
- [ ] Tester le login après déploiement
- [ ] Vérifier /api/health retourne "healthy"
- [ ] Tester les pages légales (accessibles sans login)
- [ ] Vérifier le responsive sur mobile

# Déploiement F2F Manager

## Option 1 : Vercel (recommandé)

1. Va sur https://vercel.com/teams/mobby57s-projects/settings/billing
2. Règle le billing (plan Hobby = gratuit, mais il faut valider un moyen de paiement)
3. Puis lance :

```bash
npx vercel --prod
```

## Option 2 : Render.com (gratuit, sans CB)

1. Va sur https://render.com
2. Connecte-toi avec GitHub
3. "New Web Service" → Sélectionne `mobby57/f2f-saas`
4. Configure :
   - **Build Command:** `npm install && npx prisma generate && npm run build`
   - **Start Command:** `node .next/standalone/server.js`
   - **Environment:**
     - `DATABASE_URL` = ta DB PostgreSQL (Render en offre une gratuite)
     - `AUTH_SECRET` = un secret de 32+ caractères
     - `NEXT_PUBLIC_APP_URL` = l'URL Render générée

## Option 3 : Railway.app (gratuit $5/mois offerts)

1. Va sur https://railway.app
2. "New Project" → "Deploy from GitHub Repo"
3. Sélectionne `mobby57/f2f-saas`
4. Railway détecte Next.js automatiquement
5. Ajoute les env vars dans le dashboard

## Option 4 : Docker local

```bash
# Démarre Docker Desktop puis :
docker build -t f2f-manager .
docker run -p 3000:3000 --env-file .env f2f-manager
```

## Variables d'environnement requises

| Variable              | Valeur                                                |
| --------------------- | ----------------------------------------------------- |
| `DATABASE_URL`        | `file:./prisma/dev.db` (dev) ou PostgreSQL URL (prod) |
| `AUTH_SECRET`         | Secret 32+ chars                                      |
| `NEXT_PUBLIC_APP_URL` | URL publique de l'app                                 |

# Plan d'Action Solo — Couvrir les 9 Rôles Soi-Même

> Fondateur MS Conseil — Juillet 2026
> Objectif : Être opérationnel sur tous les fronts sans recrutement immédiat

---

## Réalité actuelle

Vous avez déjà démontré la capacité sur plusieurs rôles :
- ✅ **Software Developer** — 17 000 lignes, 138 tests, 0 erreur TypeScript
- ✅ **DevOps** (partiel) — CI/CD GitHub Actions, Docker, Vercel config
- ✅ **Security** (partiel) — JWT, rate limiting, headers, RBAC, isolation tenant
- ✅ **Business Decision Maker** — Pricing, AO Greenpeace/MdM, pitch deck
- ✅ **AI Specialist** (partiel) — Quality Engine v1 heuristique

Ce qui reste à formaliser et monter en compétence :
- 🔲 Cloud Architecture (scaling multi-tenant externe)
- 🔲 SysAdmin (PostgreSQL prod, monitoring, incidents)
- 🔲 Network (WAF, CDN, edge optimization)
- 🔲 Engineering Manager (process quand l'équipe grandira)

---

## Organisation hebdomadaire recommandée

```
┌─────────┬──────────────────────────────────────────────────┐
│  JOUR   │  FOCUS                                           │
├─────────┼──────────────────────────────────────────────────┤
│ Lundi   │ 🏗️  SOFTWARE DEV — Features produit, code        │
│ Mardi   │ 🏗️  SOFTWARE DEV — Features produit, tests       │
│ Mercredi│ 🔧 DEVOPS + SYSADMIN — Infra, déploiement, BDD  │
│ Jeudi   │ 🛡️  SECURITY + NETWORK — Audit, conformité      │
│         │ 🧠 AI SPECIALIST — Quality Engine, données       │
│ Vendredi│ 💼 BUSINESS + STRATÉGIE — AO, clients, roadmap  │
│         │ 📐 CLOUD ARCHITECT — Design, documentation       │
│ Week-end│ 📚 FORMATION — Certifications, veille (optionnel)│
└─────────┴──────────────────────────────────────────────────┘
```

**Ratio recommandé :**
- 50% Développement (valeur produit directe)
- 20% Infra/DevOps/Sécurité (fiabilité)
- 15% Business/Vente (revenue)
- 10% Architecture/AI (différenciation)
- 5% Process/Documentation (scaling futur)

---

## Plan d'action par rôle — 90 jours

### 🏗️ Software Developer (vous êtes déjà là)

**Semaines 1-4 :**
- [ ] Compléter les CRUD Campagnes et Équipes (Phase 1 roadmap)
- [ ] Implémenter le formulaire adhésion terrain
- [ ] Ajouter les tests E2E (Playwright) — au moins les happy paths

**Semaines 5-8 :**
- [ ] API publique v1 (OpenAPI 3.1 via zod-to-openapi)
- [ ] Intégration CRM basique (webhooks sortants)

**Semaines 9-12 :**
- [ ] Multi-langue (i18n — FR/EN)
- [ ] App mobile PWA optimisée (déjà en base, peaufiner)

**Outils à maîtriser :** Vous les avez déjà. Restez sur votre stack.

---

### 🔧 DevOps Engineer — Actions immédiates

**Semaine 1 — Sortir des placeholders :**
- [ ] Configurer Vercel pour déploiement réel (staging + production)
  ```bash
  vercel link
  vercel env add DATABASE_URL production
  vercel env add AUTH_SECRET production
  vercel --prod
  ```
- [ ] Activer les preview deployments sur chaque PR

**Semaine 2 — PostgreSQL production :**
- [ ] Créer une instance PostgreSQL managée (options recommandées) :
  - **Neon** (gratuit pour commencer, serverless PostgreSQL) ← recommandé startup
  - **Supabase** (PostgreSQL + auth + realtime)
  - **Railway** (simple, bon prix)
  - **AWS RDS** (si besoin enterprise)
- [ ] Mettre à jour `DATABASE_URL` production
- [ ] Exécuter `npx prisma migrate deploy` en production

**Semaine 3 — Monitoring :**
- [ ] Activer Vercel Analytics (gratuit, inclus)
- [ ] Ajouter Sentry (erreurs + performance) — free tier 5k events/mois
  ```bash
  npm install @sentry/nextjs
  ```
- [ ] Configurer alertes email/Slack sur erreurs critiques

**Semaine 4 — Backups :**
- [ ] Backup automatique BDD (Neon = auto, sinon pg_dump cron)
- [ ] Tester la restauration (DR drill)
- [ ] Activer le workflow `backup.yml` existant

**Certifications utiles (gratuites) :**
- Vercel Fundamentals — vercel.com/learn
- GitHub Actions Certification — github.com/skills

---

### ☁️ Cloud Architect — Monter en compétence

**Mois 1 — Design decisions :**
- [ ] Documenter votre architecture actuelle (ADR — Architecture Decision Records)
- [ ] Choisir la stratégie de scaling : Vercel (serverless) vs Docker (containers)
- [ ] Planifier la séparation des concerns si nécessaire (BDD dédiée, cache, queue)

**Mois 2-3 — Préparer le multi-tenant externe :**
- [ ] Évaluer : schema-based isolation vs row-level (vous faites row-level — bon choix pour <100 tenants)
- [ ] Tester la performance avec 25 organisations simulées
- [ ] Planifier le caching (Upstash Redis déjà en stack — l'utiliser plus)

**Formation recommandée :**
- AWS Solutions Architect Associate (Udemy/Stephane Maarek — 15€)
- "Designing Data-Intensive Applications" (Martin Kleppmann) — le livre de référence

---

### 🖥️ System Administrator — Le minimum vital

**Semaine 1 :**
- [ ] Choisir un provider PostgreSQL managé (réduit le travail sysadmin de 80%)
- [ ] Configurer les alertes automatiques (disk, CPU, connections)

**En continu :**
- [ ] `npm audit` hebdomadaire (déjà en CI mais vérifier les résultats)
- [ ] Mettre à jour les dépendances mensuellement (Dependabot ou Renovate)
  ```yaml
  # .github/dependabot.yml
  version: 2
  updates:
    - package-ecosystem: "npm"
      directory: "/"
      schedule:
        interval: "weekly"
      open-pull-requests-limit: 5
  ```

**Astuce solo :** Un PostgreSQL managé (Neon/Supabase) élimine 80% du travail sysadmin (backups, vacuum, patching, monitoring BDD). Investissez 20-50€/mois pour gagner des heures.

---

### 🛡️ Security Engineer — Sécuriser sans équipe

**Semaine 1 — Quick wins :**
- [ ] Supprimer `continue-on-error: true` sur npm audit dans CI (ou mettre un seuil)
- [ ] Activer Dependabot alerts sur GitHub
- [ ] Ajouter un SECURITY.md avec processus de disclosure

**Semaine 2 — Durcissement :**
- [ ] Implémenter refresh tokens (le JWT 8h sans revocation est un risque)
- [ ] Chiffrer les IBANs at-rest dans la BDD (AES-256-GCM)
  ```typescript
  // src/lib/crypto.ts
  import { createCipheriv, createDecipheriv, randomBytes } from 'crypto';
  
  const ALGORITHM = 'aes-256-gcm';
  const KEY = Buffer.from(process.env.ENCRYPTION_KEY!, 'hex'); // 32 bytes
  
  export function encrypt(text: string): string { /* ... */ }
  export function decrypt(encrypted: string): string { /* ... */ }
  ```
- [ ] Ajouter des audit logs sur les accès aux données sensibles

**Mois 2 — Conformité :**
- [ ] Compléter le registre des traitements RGPD (existe en docs/)
- [ ] Rédiger la politique de sécurité
- [ ] Faire un auto-pentest (OWASP ZAP — gratuit, 2h de travail)
  ```bash
  docker run -t owasp/zap2docker-stable zap-baseline.py -t https://votre-url.vercel.app
  ```

**Mois 3 — PCI DSS light :**
- [ ] Documenter le flux IBAN (qui y accède, comment, pourquoi)
- [ ] Implémenter le masquage IBAN dans l'UI (FR76 XXXX XXXX XXXX XX12)
- [ ] Log d'accès aux IBANs (qui a vu quoi quand)

**Outils gratuits :**
- OWASP ZAP (scan automatique)
- Mozilla Observatory (headers) — observatory.mozilla.org
- Snyk (vulnérabilités dépendances) — free tier

---

### 🌐 Network Engineer — Simplifié

**Bonne nouvelle :** Vercel gère 90% du réseau pour vous (CDN, TLS, DDoS basique, edge).

**Actions restantes :**
- [ ] Activer Vercel Firewall (WAF basique, inclus dans le plan)
- [ ] Configurer un domaine custom avec DNSSEC
- [ ] Vérifier les headers de sécurité (vous les avez déjà) — tester sur securityheaders.com
- [ ] Activer la protection DDoS Vercel (automatique sur Pro plan — 20$/mois)

**Quand vous aurez besoin de plus :** Cloudflare devant Vercel (gratuit) pour WAF avancé et analytics réseau.

---

### 👔 Engineering Manager — Préparer le terrain

**Maintenant (solo) :**
- [ ] Documenter vos conventions (GIT_CONVENTION.md ✅ déjà fait)
- [ ] Maintenir le ROADMAP-18-MONTHS.md à jour
- [ ] Utiliser les PR templates (✅ déjà en place)
- [ ] Garder les tests verts systématiquement (discipline)

**Quand la première recrue arrive :**
- [ ] Définir un process de code review simple (24h max)
- [ ] Sprint de 2 semaines avec planning + retro (30 min chacun)
- [ ] Onboarding doc : quick start (✅ dans README) + architecture + conventions

**Lecture recommandée :**
- "An Elegant Puzzle" (Will Larson) — management engineering
- "The Manager's Path" (Camille Fournier) — progression IC → Manager

---

### 🧠 AI/ML Specialist — Stratégie pragmatique

**Mois 1-3 — Améliorer l'heuristique :**
- [ ] Ajouter plus de features au scoring existant (ancienneté recruteur, zone géographique, heure de signature)
- [ ] Implémenter des courbes de survie Kaplan-Meier (Python script, résultats importés)
- [ ] Créer un dataset de référence pour benchmarker les améliorations

**Mois 4-6 — Premier modèle ML :**
- [ ] Installer un environnement Python minimal (venv, scikit-learn, xgboost, pandas)
- [ ] Entraîner un XGBoost sur les données réelles accumulées
- [ ] Servir via une API Python simple (FastAPI) ou pré-calculer les scores
- [ ] Comparer ML vs heuristique (A/B ou backtest)

**Mois 7+ — Production ML :**
- [ ] ONNX export pour inférence dans Node.js (onnxruntime-node)
- [ ] Monitoring du drift avec des alertes simples

**Formation recommandée :**
- Fast.ai (gratuit, pratique)
- "Hands-On Machine Learning" (Aurélien Géron)
- Kaggle competitions (churn prediction)

---

### 💼 Business Decision Maker — Vous le faites déjà

**En continu :**
- [ ] Suivre les métriques business dans votre dashboard (MRR, adhésions, churn)
- [ ] Répondre aux AO (✅ Greenpeace et MdM faits)
- [ ] Pitcher aux investisseurs quand le timing est bon
- [ ] Valider les prix avec les premiers clients réels

---

## Outils pour être efficace en solo

| Besoin | Outil | Coût |
|--------|-------|------|
| Monitoring erreurs | Sentry | Gratuit (5k events) |
| Monitoring perf | Vercel Analytics | Gratuit |
| BDD managée | Neon PostgreSQL | Gratuit → 19$/mois |
| Cache/Rate limit | Upstash Redis | ✅ déjà en place |
| Security scan | OWASP ZAP + Snyk | Gratuit |
| Dépendances | Dependabot | Gratuit |
| Alertes | GitHub + email | Gratuit |
| Domaine + DNS | Cloudflare | Gratuit |
| CI/CD | GitHub Actions | ✅ déjà en place |
| Documentation | Markdown dans le repo | ✅ déjà en place |
| Gestion projet | GitHub Issues/Projects | Gratuit |

**Coût total infra solo : 0-50€/mois** (suffisant pour démarrer avec de vrais clients)

---

## Signaux d'alerte — Quand recruter devient obligatoire

| Signal | Signification | Action |
|--------|--------------|--------|
| Vous refusez des features par manque de temps | Goulot d'étranglement code | → Recruter un dev |
| Un client signale un down et vous dormez | Pas de couverture ops | → DevOps/SRE |
| Un client demande un audit sécurité formel | Conformité requise | → Consultant sécurité |
| Plus de 3 clients signés | Volume justifie l'investissement | → Dev + DevOps |
| Données > 6 mois et Quality Engine stagne | Besoin ML réel | → Data/AI freelance |
| Vous travaillez > 60h/semaine depuis 2 mois | Burnout imminent | → Recruter N'IMPORTE QUI |

---

## Résumé — Les 10 premières actions (cette semaine)

1. ☐ Déployer sur Vercel pour de vrai (enlever les placeholders)
2. ☐ Créer une BDD PostgreSQL managée (Neon — 5 min)
3. ☐ Activer Sentry (monitoring erreurs — 15 min)
4. ☐ Activer Dependabot (sécurité dépendances — 5 min)
5. ☐ Lancer un scan OWASP ZAP sur votre URL
6. ☐ Tester votre backup/restore
7. ☐ Chiffrer les IBANs en BDD
8. ☐ Ajouter le masquage IBAN dans l'UI
9. ☐ Configurer un domaine custom + Cloudflare
10. ☐ Bloquer 1h vendredi pour la roadmap business

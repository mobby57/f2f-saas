# F2F Manager

**L'infrastructure technologique du fundraising responsable.**

MS Conseil crée la plateforme qui manque au secteur de la collecte face-à-face : un logiciel commun, des standards partagés, une qualité mesurable — pour que les associations, les agences partenaires et les équipes terrain travaillent enfin sur une base unique, transparente et fiable.

---

## Le problème

La collecte de fonds en face-à-face est le premier canal d'acquisition de donateurs réguliers pour les grandes associations. Pourtant :

- **Pas de standard commun.** Chaque agence a ses méthodes, ses outils, ses indicateurs. Les associations comparent l'incomparable.
- **Qualité opaque.** Le taux de maintien des adhésions à 6 ou 12 mois est souvent inconnu, tardif ou contestable.
- **Fragmentation.** Les associations gèrent plusieurs prestataires, plusieurs reportings, plusieurs niveaux d'exigence.

## La solution

F2F Manager est le socle technologique d'un réseau orchestré d'entreprises partenaires indépendantes qui partagent :

- **Un logiciel de pilotage unifié** — source unique de vérité, temps réel, multi-tenant.
- **Un Quality Engine** — scoring objectif des adhésions à 1, 3, 6, 12 mois avec prédiction d'attrition.
- **Un modèle économique aligné** — la qualité est plus rentable que le volume, pour toutes les parties.
- **Une gouvernance transparente** — règles communes, certification des partenaires, audit continu.

---

## Pour qui

| Partie prenante         | Ce que F2F Manager lui apporte                                                      |
| ----------------------- | ----------------------------------------------------------------------------------- |
| **Associations**        | Un interlocuteur unique, une qualité mesurable, une transparence totale             |
| **Agences partenaires** | Des outils de pilotage, un accès au marché, une reconnaissance par la certification |
| **Équipes terrain**     | Une app moderne, des objectifs qualité (pas seulement volume), un cadre responsable |
| **Investisseurs**       | Un SaaS B2B récurrent + commission par adhésion, effet réseau, marché international |

---

## Business model (résumé)

```
Association ──── 260€/adhésion ────► MS Conseil ──── 230€ rétrocession ────► Partenaire
                                         │
                                         ├── 30€ marge/adhésion (pilotage + qualité)
                                         └── SaaS récurrent (199-1499€/mois + commissions + addons)
```

**Métriques cibles (an 3) :** 25 partenaires, 3 750 adhésions/mois, ARR 224 k€ (SaaS seul), marge nette 33 %.

---

## Référentiel stratégique

Le **Livre Blanc fondateur** (~136 pages) est la constitution de MS Conseil. Il couvre la vision, la gouvernance, le modèle économique, les standards qualité, le cadre contractuel et la stratégie internationale.

→ [`docs/livre-blanc/`](docs/livre-blanc/00-plan.md)

## Engineering Playbook

Les standards de conception, securite, operations, qualite et les regles destinees aux agents IA sont regroupes dans [`engineering/`](engineering/00_PRODUCT.md).

---

## État du produit

### Ce qui est construit (v1 — opérationnel)

| Module                       | Statut              | Détail                                                                     |
| ---------------------------- | ------------------- | -------------------------------------------------------------------------- |
| Multi-tenancy & RBAC         | ✅ Production-ready | 4 rôles, isolation systématique, interfaces séparées par rôle              |
| Quality Engine               | ✅ Production-ready | Scoring survie, risque, coût ajusté, agrégation multi-niveaux              |
| Orchestrateur réseau         | ✅ Production-ready | Contrats ONG, attribution auto 6 critères, règle 40%, matching intelligent |
| Donor Retention Intelligence | ✅ Production-ready | Score risque continu, Engage & Retain, upgrade/downgrade, impact reporting |
| Facturation Factur-X         | ✅ Production-ready | EN 16931, rétrocession progressive, bonus/malus auto, contract billing     |
| Onboarding adaptatif         | ✅ Production-ready | 8 facteurs de risque, 3 parcours (LOW/MEDIUM/HIGH)                         |
| Early Warning System         | ✅ Production-ready | 4 indicateurs, escalade auto, détection 4 semaines à l'avance              |
| Certification automatique    | ✅ Production-ready | Bronze→Platinum, réévaluation mensuelle, notifications                     |
| Non-conformités              | ✅ Production-ready | 4 niveaux, SLA, escalade auto, suspension CRITICAL                         |
| Bonus/Malus qualité          | ✅ Production-ready | Calcul auto, contestation 15j, intégration facture                         |
| Recovery donateur            | ✅ Production-ready | Séquence 21 jours, 6 étapes, récupération 25-35%                           |
| Auto-assignment              | ✅ Production-ready | 6 critères, rotation, création campagne auto                               |
| Géo-intelligence             | ✅ Production-ready | Zones performantes, scoring horaire, recommandations                       |
| Notifications réseau         | ✅ Production-ready | 15 types, email auto HIGH/CRITICAL, marquer lu                             |
| Portail client (ONG)         | ✅ Production-ready | KPIs, qualité, contrats, branding custom (logo+couleurs)                   |
| Portail partenaire (PME)     | ✅ Production-ready | Contrats, factures, certification, objectifs terrain                       |
| Reporting automatique        | ✅ Production-ready | Mensuel partenaire + réseau, benchmark, PDF                                |
| Intégrations CRM             | ✅ Production-ready | Salesforce + HubSpot bidirectionnel, webhooks                              |
| Signature électronique       | ✅ Production-ready | eIDAS, Yousign, DocuSign, contrats + conventions                           |
| API publique                 | ✅ Production-ready | OpenAPI 3.1, Swagger UI, 25+ endpoints documentés                          |
| PWA & offline                | ✅ Production-ready | Service Worker, IndexedDB sync queue                                       |
| i18n FR/EN                   | ✅ Production-ready | 290+ clés, système extensible                                              |
| Design System                | ✅ Production-ready | Tokens CSS, zéro !important, 4 sidebars par rôle                           |
| Documents légaux             | ✅ Production-ready | CGV, CGU, DPA, Privacy — conformes modèle orchestrateur                    |

### Ce qui vient ensuite (v2 — 6-12 mois)

- 🔲 IA prédictive ML (XGBoost, +15% précision vs règles)
- 🔲 App mobile native (React Native)
- 🔲 Multi-pays (multi-currency, RGPD multi-juridiction)
- 🔲 SDK partenaires
- 🔲 Marketplace modules (addons payants)
- 🔲 Benchmark réseau anonymisé (page dédiée)

---

## Stack technique

| Couche          | Technologie                                   | Pourquoi                                                   |
| --------------- | --------------------------------------------- | ---------------------------------------------------------- |
| Framework       | Next.js 16 (App Router, Turbopack)            | SSR + SPA, performance, écosystème React                   |
| Langage         | TypeScript 5 end-to-end                       | Type-safety du schéma à l'UI                               |
| Base de données | SQLite (dev) / Turso libSQL (prod) via Prisma | Simplicité locale et déploiement distribué                 |
| Auth            | JWT (jose) + bcrypt (cost 12)                 | Stateless, scalable, sécurisé                              |
| Validation      | Zod                                           | Schémas partagés client/serveur                            |
| Styling         | Tailwind CSS 4                                | Productivité, cohérence                                    |
| Tests           | Vitest — 138 tests, 13 suites                 | Rapide, TypeScript natif                                   |
| PWA             | Service Worker + IndexedDB                    | Terrain offline-first                                      |
| CI/CD           | GitHub Actions                                | Automatisation complète                                    |
| Deploy          | Docker / Render                               | Déploiement gratuit pour démonstration ou auto-hébergement |

---

## Architecture

```
src/
├── app/                    # Next.js App Router
│   ├── api/               # 33 API routes (REST)
│   ├── dashboard/         # 31 pages (MANAGER, FIELD, CLIENT, ADMIN)
│   ├── components/        # Landing page
│   ├── legal/             # RGPD (CGU, mentions, privacy)
│   ├── login/             # Auth UI
│   └── offline/           # PWA fallback
├── components/            # UI kit (DataTable, Input, Button, Badge, Toast)
└── lib/                   # Business logic
    ├── auth.ts            # JWT lifecycle
    ├── billing/           # Factures + PDF + IBAN
    ├── email/             # Transport (Resend/Brevo)
    ├── onboarding/        # Parcours donateur (engine + providers + templates)
    ├── automation.service.ts  # Event-driven actions
    ├── qualityEngine.ts   # Scoring & risk
    ├── pricing.ts         # SaaS engine
    ├── margeSimulation.ts # P&L modeling
    ├── tenant.ts          # Multi-tenant isolation
    ├── rateLimit.ts       # 4 presets
    └── validations.ts     # Zod schemas
```

### Base de données (13 modèles)

| Modèle                           | Rôle                                        |
| -------------------------------- | ------------------------------------------- |
| Organization                     | Tenant racine (config pricing par org)      |
| User                             | Auth + RBAC (ADMIN, MANAGER, FIELD, CLIENT) |
| Team                             | Équipe terrain                              |
| Campaign                         | Campagne de collecte pour une association   |
| Mission                          | Sortie terrain planifiée                    |
| Checkin                          | Pointage géolocalisé                        |
| Adhesion                         | Core business : mandat de don signé         |
| Invoice / InvoiceLine            | Facturation détaillée (3 types de lignes)   |
| DonorOnboarding / OnboardingStep | Parcours post-signature automatisé          |
| AutomationTemplate               | Séquences configurables (JSON)              |
| Donation                         | Modèle legacy (migration en cours)          |

---

## Sécurité

| Couche           | Mesure                                                                   |
| ---------------- | ------------------------------------------------------------------------ |
| Authentification | JWT HS256, 8h expiration, cookies httpOnly/Secure/SameSite=Strict        |
| Mots de passe    | bcrypt cost 12                                                           |
| Rate limiting    | 4 presets (auth 10/min, api 100/min, export 5/min, pdf 10/min)           |
| Inputs           | Validation Zod systématique                                              |
| Isolation        | `tenantWhere()` sur chaque requête Prisma — architectural, pas optionnel |
| Headers          | X-Frame-Options, HSTS, X-Content-Type-Options, Permissions-Policy        |
| Webhooks         | Vérification signature Stripe (timing-safe comparison)                   |
| Secrets          | Env-based uniquement, jamais dans le code                                |

---

## API (33 endpoints)

| Domaine              | Routes                                                    |
| -------------------- | --------------------------------------------------------- |
| Auth                 | `POST /login`, `/register`, `GET /me`, `POST /logout`     |
| Organizations        | CRUD complet                                              |
| Campaigns            | GET/POST                                                  |
| Adhesions            | GET/POST                                                  |
| Quality              | GET (scoring + prédiction attrition)                      |
| Billing              | GET                                                       |
| Invoices             | GET/POST, PATCH status, GET PDF, GET stats                |
| Export               | CSV adhésions, campagnes, format iRaiser                  |
| Onboarding           | CRUD + funnel + KPIs + cron                               |
| Webhooks             | Stripe + onboarding events                                |
| Pricing / Simulation | GET                                                       |
| Health               | GET                                                       |
| Cron                 | attrition, daily-emails, weekly-report, mission-reminders |

---

## Tests

```bash
npm test           # 138 tests, 13 suites
npm run test:watch # Watch mode
```

| Suite                | Tests | Couverture fonctionnelle                    |
| -------------------- | ----: | ------------------------------------------- |
| tenant               |    14 | Isolation multi-tenant, tous les rôles      |
| accessibility        |    17 | ARIA, contrastes, clavier, headers sécurité |
| validations          |    16 | Tous les schémas Zod                        |
| rateLimit            |    12 | Limites, presets, extraction IP             |
| quality-engine       |    11 | Scoring étendu, risque, coût ajusté         |
| auth-flow            |    10 | JWT lifecycle, rate limiting, tenant        |
| pricing              |     9 | Plans, simulation, métriques SaaS           |
| margeSimulation      |     9 | P&L, break-even, risque                     |
| email                |     9 | Templates, contenu                          |
| iban-validation      |     8 | Checksum mod-97, edge cases                 |
| qualityEngine        |     6 | Scoring de base, agrégation                 |
| onboarding-sequences |     5 | Configuration séquences                     |
| automation           |     4 | Events, triggers, seuils                    |

---

## Quick Start (développeurs)

```bash
git clone <repo-url>
cd f2f-saas
npm install
cp .env.example .env
npx prisma generate
npx prisma db push
npx prisma db seed
npm run dev
```

→ [http://localhost:3000](http://localhost:3000) — login `admin@f2f-solutions.fr` / `admin`

### Variables d'environnement

| Variable                | Requis         | Description                                     |
| ----------------------- | -------------- | ----------------------------------------------- |
| `DATABASE_URL`          | Oui            | Connexion BDD                                   |
| `DATABASE_AUTH_TOKEN`   | Oui avec Turso | Jeton d'accès à la base libSQL                  |
| `AUTH_SECRET`           | Oui            | Secret JWT (min 32 chars)                       |
| `NEXT_PUBLIC_APP_URL`   | Oui            | URL publique                                    |
| `ENCRYPTION_KEY`        | Oui            | Clé de chiffrement des données sensibles        |
| `CRON_SECRET`           | Oui            | Secret d'authentification des tâches planifiées |
| `RESEND_API_KEY`        | Non            | Clé API d'envoi d'e-mails                       |
| `EMAIL_FROM`            | Non            | Adresse expéditeur                              |
| `TWILIO_SID`            | Non            | Twilio account SID                              |
| `TWILIO_AUTH_TOKEN`     | Non            | Twilio auth token                               |
| `TWILIO_PHONE`          | Non            | Numéro Twilio                                   |
| `STRIPE_WEBHOOK_SECRET` | Non            | Secret webhook Stripe                           |

### Déploiement

Le dépôt fournit un blueprint `render.yaml` pour Render. Créez une base Turso,
connectez le dépôt dans Render via **New > Blueprint**, puis renseignez les
variables listées dans `.env.example`. Les secrets de webhook sont générés par
Render ; renseignez aussi l'URL et le jeton Turso, ainsi que l'expéditeur
d'e-mail si cette fonctionnalité est activée.

```bash
# Render + Turso
# 1. Créer une base Turso et récupérer DATABASE_URL / DATABASE_AUTH_TOKEN.
# 2. Dans Render : New > Blueprint > sélectionner ce dépôt.
# 3. Appliquer le blueprint après avoir renseigné les variables demandées.

# Docker
docker build -t f2f-manager .
docker run -p 3000:3000 --env-file .env f2f-manager
```

---

## Chiffres

| Métrique           | Valeur                  |
| ------------------ | ----------------------- |
| Routes API         | 76                      |
| Pages applicatives | 65                      |
| Tests              | 704 (39 suites)         |
| Services métier    | 29                      |
| Crons automatiques | 15                      |
| Modèles BDD        | 23                      |
| Lignes de code     | ~33 000                 |
| Erreurs TypeScript | 0                       |
| Build              | ✅ Production-ready     |
| Automation         | ~85% des process métier |

---

## Licence

Private — Tous droits réservés.

© MS Conseil 2026

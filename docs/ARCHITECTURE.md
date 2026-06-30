# F2F OS — Architecture Technique (Production Scale)

> Version : 1.0 | Date : 30 juin 2026
> Architecture cible : Modular Monolith → Domain Services

---

## 1. Philosophie

**Pas de microservices prématurés.** On commence par un monolithe modulaire bien découpé,
avec des frontières de domaines claires. La migration vers des services indépendants se fait
quand un domaine a besoin de scaler indépendamment (mois 10+).

```
Phase 1-6   : Monolithe modulaire (Next.js + Prisma)
Phase 7-9   : Extraction services asynchrones (Queue + Workers)
Phase 10+   : Domain Services indépendants si nécessaire
```

---

## 2. Vue d'ensemble Architecture Cible

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         CLIENT LAYER                                     │
├─────────────────────────────────────────────────────────────────────────┤
│  Web App (Next.js)      │  Mobile PWA       │  Portail ONG (Client)    │
│  - Dashboard Manager    │  - Formulaire     │  - KPI read-only         │
│  - Planning             │  - Check-in       │  - Export audit           │
│  - Quality Engine       │  - Adhésion       │  - Reporting RSE          │
└────────────┬────────────┴────────┬──────────┴────────────┬─────────────┘
             │                     │                       │
┌────────────▼─────────────────────▼───────────────────────▼─────────────┐
│                         API GATEWAY                                      │
├─────────────────────────────────────────────────────────────────────────┤
│  Next.js API Routes (Phase 1-6) → API Gateway (Phase 10+)              │
│  - Authentication (JWT + RBAC)                                          │
│  - Rate limiting                                                        │
│  - Request validation                                                   │
│  - Tenant resolution                                                    │
└────────────┬────────────────────────────────────────────────────────────┘
             │
┌────────────▼────────────────────────────────────────────────────────────┐
│                      DOMAIN SERVICES                                     │
├──────────────┬──────────────┬──────────────┬──────────────┬─────────────┤
│  Campaign    │  Adhesion    │  Quality     │  Billing     │  Automation │
│  Service     │  Service     │  Service     │  Service     │  Service    │
│              │              │              │              │             │
│  - CRUD      │  - Lifecycle │  - Scoring   │  - Invoices  │  - Triggers │
│  - Planning  │  - IBAN      │  - Attrition │  - Revenue   │  - Emails   │
│  - Teams     │  - Workflow  │  - Retention │  - Stripe    │  - Alerts   │
│  - Missions  │  - Export    │  - Reports   │  - Export    │  - Cron     │
├──────────────┴──────────────┴──────────────┴──────────────┴─────────────┤
│                                                                          │
│  ┌─────────────────────────────────────────────────────────────────┐    │
│  │                    SHARED INFRASTRUCTURE                          │    │
│  ├──────────────┬──────────────┬──────────────┬─────────────────────┤    │
│  │  PostgreSQL  │  Redis       │  Queue       │  Object Storage     │    │
│  │  (Data)      │  (Cache)     │  (BullMQ)    │  (S3/R2)            │    │
│  └──────────────┴──────────────┴──────────────┴─────────────────────┘    │
└──────────────────────────────────────────────────────────────────────────┘
```

---

## 3. Domain Services — Détail

### 3.1 Campaign Service

**Responsabilité :** Gestion du cycle de vie campagne + planning terrain.

```
Entités : Campaign, Mission, Checkin, Team
Events émis :
  - campaign.created
  - campaign.completed
  - mission.started
  - mission.completed
  - checkin.recorded

API :
  POST   /api/campaigns            → Créer campagne
  GET    /api/campaigns            → Liste (filtres)
  GET    /api/campaigns/:id        → Détail + stats
  PUT    /api/campaigns/:id        → Modifier
  POST   /api/missions             → Créer mission
  POST   /api/missions/:id/checkin → Enregistrer check-in
  POST   /api/missions/:id/status  → Changer statut
```

### 3.2 Adhesion Service

**Responsabilité :** Lifecycle complet de l'adhésion (core business).

```
Entités : Adhesion
Events émis :
  - adhesion.created
  - adhesion.validated
  - adhesion.rejected
  - adhesion.cancelled (attrition)

Workflow :
  CREATE → VALIDATE_IBAN → PENDING → VALIDATED/REJECTED
                                         ↓
                                   TRACKING (J+30/90/180/365)
                                         ↓
                                   CANCELLED (si attrition)

API :
  POST   /api/adhesions            → Créer (terrain)
  GET    /api/adhesions            → Liste (filtres, pagination)
  PUT    /api/adhesions/:id        → Modifier statut
  POST   /api/adhesions/:id/cancel → Annuler
  GET    /api/adhesions/stats      → Stats recruteur jour
  GET    /api/adhesions/export     → Export CSV/Excel
```

### 3.3 Quality Service

**Responsabilité :** Scoring, attrition tracking, KPI qualité.

```
Entités : (pas de table propre, opère sur Adhesion + computed scores)
Events consommés :
  - adhesion.validated → démarrer tracking
  - adhesion.cancelled → update score

Fonctions :
  - runAttritionCheck()        → Cron quotidien
  - computeRecruiterScore()    → Score par collecteur
  - computeCampaignQuality()   → Qualité campagne
  - predictAttrition()         → ML model (Phase 3)

API :
  GET    /api/quality             → Dashboard qualité global
  GET    /api/quality/recruiter/:id → Score individuel
  GET    /api/quality/campaign/:id  → Qualité campagne
  POST   /api/quality/checkpoint    → Confirmer/infirmer retention
```

### 3.4 Billing Service

**Responsabilité :** Facturation, revenus, Stripe.

```
Entités : Invoice, InvoiceLine
Events consommés :
  - adhesion.validated → +1 ligne facture potentielle
  - adhesion.cancelled → ajustement

Fonctions :
  - generateMonthlyInvoice()   → Génération auto fin de mois
  - calculateRevenue()          → CA par période
  - syncStripe()                → Paiement (Phase 4)

API :
  GET    /api/invoices            → Liste factures
  POST   /api/invoices/generate   → Générer facture période
  GET    /api/invoices/:id        → Détail + PDF
  GET    /api/invoices/stats      → Revenue analytics
  POST   /api/billing/stripe      → Webhook Stripe
```

### 3.5 Automation Service

**Responsabilité :** Emails, alertes, triggers, cron jobs.

```
Infrastructure : Redis + BullMQ
Events consommés : TOUS (event bus)

Triggers :
  - adhesion.created     → Email bienvenue donateur
  - adhesion.validated   → Notification manager
  - adhesion.cancelled   → Alerte qualité
  - mission.started      → Rappel équipe
  - quality.threshold    → Alerte seuil dépassé
  - invoice.issued       → Email facture client

Queues :
  - email.send           → Envoi email (Resend)
  - notification.push    → Push notification
  - report.generate      → Génération reporting
  - cron.attrition       → Check quotidien
```

---

## 4. Data Architecture

### 4.1 Multi-Tenancy

```
Stratégie : Row-Level Security (RLS) via organizationId

Chaque requête inclut le tenant context :
  - Résolu via JWT (organizationId dans le token)
  - Prisma middleware ajoute le filtre automatiquement
  - Super-admin peut cross-tenant

Alternative Phase 4+ : Schema-per-tenant (si besoin isolation stricte)
```

### 4.2 Database Schema (évolution)

```sql
-- Phase 1 (actuel) : SQLite via Prisma
-- Phase 3 : Migration PostgreSQL (Supabase / Railway / Neon)
-- Phase 4 : PostgreSQL + pgvector (pour IA)

-- Ajouts Phase 2-3 :
CREATE TABLE audit_log (
  id            UUID PRIMARY KEY,
  tenant_id     UUID NOT NULL,
  user_id       UUID NOT NULL,
  action        VARCHAR(50) NOT NULL,
  entity_type   VARCHAR(50) NOT NULL,
  entity_id     UUID NOT NULL,
  payload       JSONB,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE automation_event (
  id            UUID PRIMARY KEY,
  tenant_id     UUID NOT NULL,
  type          VARCHAR(100) NOT NULL,
  payload       JSONB NOT NULL,
  status        VARCHAR(20) DEFAULT 'pending',
  processed_at  TIMESTAMPTZ,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE email_log (
  id            UUID PRIMARY KEY,
  tenant_id     UUID NOT NULL,
  to_email      VARCHAR(255) NOT NULL,
  template      VARCHAR(100) NOT NULL,
  status        VARCHAR(20) DEFAULT 'queued',
  sent_at       TIMESTAMPTZ,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);
```

### 4.3 Caching Strategy

```
Redis usage :
  - Session cache (user context)
  - Dashboard KPIs (TTL 5min)
  - Quality scores (TTL 1h, invalidé sur event)
  - Rate limiting (sliding window)
  - Queue jobs (BullMQ)

Cache invalidation :
  - Event-driven (adhesion.* → invalidate quality cache)
  - TTL-based pour les dashboards
  - Manual flush via admin
```

---

## 5. Event System

### 5.1 Event Bus (Phase 2+)

```typescript
// Domain Event interface
interface DomainEvent {
  id: string;
  type: string;
  tenantId: string;
  payload: Record<string, unknown>;
  timestamp: Date;
  metadata: {
    userId: string;
    source: string;
    correlationId: string;
  };
}

// Event types
type EventType =
  | "adhesion.created"
  | "adhesion.validated"
  | "adhesion.cancelled"
  | "campaign.created"
  | "campaign.completed"
  | "mission.started"
  | "mission.completed"
  | "checkin.recorded"
  | "quality.threshold_exceeded"
  | "invoice.generated"
  | "invoice.paid";
```

### 5.2 Event Flow

```
Producer (Service) → Event Bus (Redis Pub/Sub) → Consumer (Worker)
                                                      ↓
                                               BullMQ Job Queue
                                                      ↓
                                               Worker processes
                                               (email, notification, etc.)
```

---

## 6. Security Architecture

### 6.1 Authentication

```
Flow :
  1. Login (email/password) → JWT token (8h expiry)
  2. Token stocké en httpOnly cookie
  3. Middleware vérifie token sur chaque requête
  4. Session enrichie : { id, name, email, role, organizationId }

Phase 4+ :
  - OAuth2 (Google, Microsoft) pour portail ONG
  - API Keys pour intégrations externes
  - Refresh tokens
```

### 6.2 Authorization (RBAC)

```
Rôles :
  SUPER_ADMIN  → Accès cross-tenant, admin plateforme
  ADMIN        → Admin d'une organisation
  MANAGER      → Gestion équipes + validation
  FIELD        → Collecteur terrain (adhésions, check-in)
  CLIENT       → Client ONG (read-only KPIs)

Permissions matrix :
                    SUPER  ADMIN  MANAGER  FIELD  CLIENT
  campaigns.write     ✓      ✓       ✓       ✗       ✗
  adhesions.create    ✓      ✓       ✓       ✓       ✗
  adhesions.validate  ✓      ✓       ✓       ✗       ✗
  quality.view        ✓      ✓       ✓       ✓       ✓
  billing.view        ✓      ✓       ✗       ✗       ✓
  billing.generate    ✓      ✓       ✗       ✗       ✗
  teams.manage        ✓      ✓       ✓       ✗       ✗
  missions.manage     ✓      ✓       ✓       ✗       ✗
  settings.admin      ✓      ✓       ✗       ✗       ✗
```

### 6.3 Data Protection

```
RGPD compliance :
  - Chiffrement at-rest (PostgreSQL TDE)
  - Chiffrement in-transit (TLS 1.3)
  - IBAN masqué en lecture (FR76****...123)
  - Droit à l'oubli : endpoint d'anonymisation
  - Export données : endpoint GDPR export
  - Audit log : toute modification tracée
  - Retention policy : anonymisation après 3 ans
```

---

## 7. Infrastructure

### 7.1 Deployment (Phase 1-6)

```
┌─────────────┐     ┌──────────────┐     ┌──────────────┐
│   Vercel    │     │   Supabase   │     │   Upstash    │
│   (App)     │────▶│  (PostgreSQL)│     │   (Redis)    │
│             │     │              │     │              │
│  Next.js    │     │  + pgvector  │     │  + BullMQ    │
│  Edge/Node  │     │  + RLS       │     │  + Pub/Sub   │
└─────────────┘     └──────────────┘     └──────────────┘
       │                                        │
       │            ┌──────────────┐            │
       └───────────▶│   Resend     │◀───────────┘
                    │  (Emails)    │
                    └──────────────┘
```

### 7.2 Deployment (Phase 10+)

```
┌─────────────────────────────────────────────────────────────┐
│                        AWS / GCP                             │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐       │
│  │ Web App │  │  API    │  │ Workers │  │ Cron    │       │
│  │ (Vercel)│  │(ECS/GCR)│  │(ECS/GCR)│  │(Lambda) │       │
│  └────┬────┘  └────┬────┘  └────┬────┘  └────┬────┘       │
│       │            │            │            │              │
│       ▼            ▼            ▼            ▼              │
│  ┌─────────────────────────────────────────────────┐        │
│  │              Internal Network                    │        │
│  ├──────────┬──────────┬──────────┬────────────────┤        │
│  │ RDS      │ ElastiC  │ SQS     │ S3             │        │
│  │ (PG)     │ (Redis)  │ (Queue) │ (Files/PDFs)   │        │
│  └──────────┴──────────┴──────────┴────────────────┘        │
│                                                              │
│  ┌─────────────────────────────────────────────────┐        │
│  │              Monitoring                          │        │
│  │  CloudWatch / Datadog + Sentry + PagerDuty      │        │
│  └─────────────────────────────────────────────────┘        │
└─────────────────────────────────────────────────────────────┘
```

---

## 8. API Design (Public API — Phase 4+)

### 8.1 REST Convention

```
Base URL : https://api.f2f-os.com/v1

Headers :
  Authorization: Bearer <api_key>
  X-Tenant-Id: <organization_id>
  Content-Type: application/json

Pagination :
  ?page=1&limit=50&sort=-createdAt

Filtering :
  ?status=VALIDATED&campaignId=xxx&dateFrom=2027-01-01

Response format :
  {
    "data": [...],
    "meta": { "page": 1, "limit": 50, "total": 234 },
    "links": { "next": "...", "prev": "..." }
  }
```

### 8.2 Webhooks

```
Events disponibles :
  - adhesion.created
  - adhesion.validated
  - adhesion.cancelled
  - invoice.generated
  - quality.alert

Delivery :
  - POST to customer URL
  - HMAC-SHA256 signature
  - 3 retries (exponential backoff)
  - Webhook logs (30 jours)
```

---

## 9. Monitoring & Observability

```
Logs :
  - Structured JSON logging
  - Request ID correlation
  - Tenant context in every log

Metrics :
  - API latency (p50, p95, p99)
  - Adhesion creation rate
  - Queue depth
  - Error rate by endpoint
  - Cache hit ratio

Alerts :
  - Error rate > 1% → Slack
  - Queue depth > 100 → PagerDuty
  - API latency p95 > 2s → Slack
  - Database connections > 80% → PagerDuty

Health checks :
  GET /api/health → { status, db, redis, queue }
```

---

## 10. Migration Plan (SQLite → PostgreSQL)

```
Timeline : Mois 3

Étapes :
  1. Installer prisma adapter PostgreSQL
  2. Créer DB sur Supabase (free tier → pro)
  3. Migrer schema (prisma migrate)
  4. Script de migration données (seed existant)
  5. Tester en staging
  6. Switch DNS/env vars
  7. Valider en production
  8. Supprimer SQLite

Risques :
  - Aucune donnée critique à ce stade (usage interne)
  - Rollback simple (garder SQLite 7 jours)
```

---

## 11. Tech Stack Final

| Couche   | Phase 1-6             | Phase 7-12            | Phase 13+           |
| -------- | --------------------- | --------------------- | ------------------- |
| Frontend | Next.js 16 + Tailwind | idem + PWA            | + React Native      |
| API      | Next.js API Routes    | + API standalone      | API Gateway         |
| Auth     | JWT custom            | + OAuth2              | + API Keys          |
| DB       | SQLite → PostgreSQL   | PostgreSQL + pgvector | + Read replicas     |
| Cache    | —                     | Upstash Redis         | ElastiCache         |
| Queue    | —                     | BullMQ (Upstash)      | SQS/Redis           |
| Email    | —                     | Resend                | Resend + SendGrid   |
| Storage  | Local                 | Cloudflare R2         | S3                  |
| Deploy   | Vercel                | Vercel + Workers      | AWS/GCP             |
| Monitor  | —                     | Sentry                | Datadog + PagerDuty |
| CI/CD    | —                     | GitHub Actions        | + E2E tests         |

---

## 12. Coût Infrastructure Estimé

| Composant         | Phase 1-6  | Phase 7-12     | Phase 13+     |
| ----------------- | ---------- | -------------- | ------------- |
| Vercel            | 0€ (hobby) | 20€/mois (pro) | 50-200€       |
| Supabase          | 0€ (free)  | 25€/mois (pro) | 75-300€       |
| Upstash Redis     | —          | 10€/mois       | 30-100€       |
| Resend            | —          | 0-20€/mois     | 50-100€       |
| Sentry            | —          | 26€/mois       | 50€           |
| Domain + SSL      | 15€/an     | 15€/an         | 15€/an        |
| **Total mensuel** | **~0€**    | **~100€**      | **~500-750€** |

À mettre en perspective : 1 client à 1500€/mois couvre toute l'infra.

---

_Document technique vivant. Revue trimestrielle._

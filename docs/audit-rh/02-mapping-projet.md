# Mapping Rôles → Modules F2F Manager

> Qui fait quoi dans la stack actuelle et à venir

---

## Cartographie actuelle du projet

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        F2F Manager — Stack Map                          │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  FRONTEND (Next.js App Router)                                          │
│  ├── 31 pages dashboard (4 rôles)          → Software Developer        │
│  ├── Landing page + composants UI          → Software Developer        │
│  ├── PWA + Service Worker + IndexedDB      → Software Developer + DevOps│
│  └── Accessibilité WCAG AA                 → Software Developer        │
│                                                                         │
│  BACKEND (API Routes)                                                   │
│  ├── 33 API REST endpoints                 → Software Developer        │
│  ├── Auth JWT + RBAC (4 rôles)             → Security Engineer         │
│  ├── Multi-tenant isolation (tenantWhere)  → Security + Software Dev   │
│  ├── Rate Limiting (4 presets Upstash)     → Security + DevOps         │
│  └── Webhooks (Stripe signature)           → Software Dev + Security   │
│                                                                         │
│  BUSINESS LOGIC (src/lib/)                                              │
│  ├── Quality Engine (scoring, risque)      → AI Specialist             │
│  ├── Billing + PDF + IBAN                  → Software Developer        │
│  ├── Automation Engine (event-driven)      → Software Developer        │
│  ├── Onboarding donateur (Brevo/Twilio)    → Software Developer        │
│  ├── Pricing SaaS (plans/addons/LTV)       → Business Decision Maker   │
│  └── Marge Simulation (P&L/break-even)     → Business + AI Specialist  │
│                                                                         │
│  DATA LAYER                                                             │
│  ├── Prisma 7 + 13 modèles                → Software Dev + SysAdmin   │
│  ├── SQLite (dev) / PostgreSQL (prod)      → SysAdmin + Cloud Architect│
│  └── Migrations & Seeds                    → Software Developer        │
│                                                                         │
│  INFRASTRUCTURE                                                         │
│  ├── GitHub Actions CI/CD                  → DevOps Engineer            │
│  ├── Docker (multi-stage build)            → DevOps Engineer            │
│  ├── Vercel deployment                     → DevOps + Cloud Architect   │
│  ├── Backup workflow                       → SysAdmin + DevOps          │
│  └── Monitoring / Observabilité            → SysAdmin + DevOps          │
│                                                                         │
│  SÉCURITÉ                                                               │
│  ├── Headers sécurité (HSTS, CSP...)       → Security Engineer         │
│  ├── Secrets management (.env)             → Security + DevOps          │
│  ├── npm audit (CI)                        → Security Engineer          │
│  ├── Conformité RGPD                       → Security + Business        │
│  └── PCI DSS (IBAN/SEPA)                   → Security Engineer         │
│                                                                         │
│  RÉSEAU                                                                 │
│  ├── CDN / Edge (Vercel)                   → Network + Cloud Architect  │
│  ├── DNS / TLS                             → Network Engineer           │
│  └── WAF / DDoS protection                → Network + Security         │
│                                                                         │
│  INTELLIGENCE                                                           │
│  ├── Prédiction attrition (v2)             → AI Specialist             │
│  ├── Benchmark réseau anonymisé (v2)       → AI Specialist             │
│  └── Recommandations campagnes (v2)        → AI Specialist + Business  │
│                                                                         │
│  MANAGEMENT                                                             │
│  ├── Roadmap & priorisation                → Eng. Manager + CPO        │
│  ├── Recrutement & structuration           → Engineering Manager       │
│  ├── Process dev (sprints, reviews)        → Engineering Manager       │
│  └── Budget & arbitrages                   → Engineering Manager       │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## Matrice Rôle × Module (responsabilité principale)

| Module / Feature | DevOps | Cloud Arch. | Software Dev | SysAdmin | Security | Network | Eng. Manager | AI Specialist | CPO/Business |
|-----------------|--------|-------------|--------------|----------|----------|---------|--------------|---------------|--------------|
| Frontend (pages, UI) | | | ■■■ | | | | | | |
| API Routes | | | ■■■ | | ■ | | | | |
| Quality Engine | | | ■ | | | | | ■■■ | ■ |
| Billing / Invoicing | | | ■■■ | | ■ | | | | |
| Automation Engine | | | ■■■ | | | | | | |
| Onboarding (Brevo/Twilio) | | | ■■■ | | | | | | |
| Multi-tenant isolation | | ■ | ■■ | | ■■■ | | | | |
| Auth / JWT / RBAC | | | ■ | | ■■■ | | | | |
| Rate Limiting | ■ | | | | ■■■ | | | | |
| CI/CD Pipeline | ■■■ | | | ■ | | | | | |
| Docker / Containers | ■■■ | ■ | | | | | | | |
| Vercel Deploy | ■■■ | ■■ | | | | | | | |
| PostgreSQL (prod) | ■ | ■■ | | ■■■ | | | | | |
| Backup / DR | ■■ | ■■■ | | ■■ | | | | | |
| Monitoring / Logs | ■■■ | | | ■■ | ■ | | | | |
| Sécurité applicative | | | ■ | | ■■■ | | | | |
| RGPD / Conformité | | | | | ■■■ | | | | ■■ |
| Réseau cloud (VPC, CDN) | ■ | ■■ | | | | ■■■ | | | |
| WAF / Anti-DDoS | | | | | ■■ | ■■■ | | | |
| DNS / TLS | | | | ■ | | ■■■ | | | |
| ML / Prédiction attrition | | | ■ | | | | | ■■■ | |
| Benchmark réseau | | | ■ | | | | | ■■■ | ■ |
| Roadmap produit | | | | | | | ■■ | | ■■■ |
| Recrutement tech | | | | | | | ■■■ | | |
| Pricing strategy | | | | | | | | | ■■■ |
| Appels d'offres | | | | | | | | | ■■■ |
| Process dev | | | | | | | ■■■ | | |
| API publique (v2) | ■ | ■ | ■■■ | | ■ | | | | ■ |
| App mobile (v2) | | | ■■■ | | | | | | ■ |
| Intégrations CRM (v2) | | | ■■■ | | | | | | ■■ |
| Signature eIDAS (v2) | | | ■■ | | ■■■ | | | | |

Légende : ■■■ = Owner, ■■ = Contributeur majeur, ■ = Consulté/Support

---

## Interactions clés entre rôles

```
                    ┌──────────────┐
                    │     CPO      │
                    │  (Business)  │
                    └──────┬───────┘
                           │ roadmap, specs, priorités
                           ▼
                    ┌──────────────┐
                    │  Engineering │◄──── feedback équipe, KPIs
                    │   Manager    │
                    └──┬───┬───┬───┘
                       │   │   │
          ┌────────────┘   │   └────────────┐
          ▼                ▼                ▼
  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐
  │   Software   │ │  AI/ML       │ │   Security   │
  │  Developers  │ │  Specialist  │ │   Engineer   │
  └──────┬───────┘ └──────┬───────┘ └──────┬───────┘
         │                │                │
         └────────┬───────┴────────┬───────┘
                  ▼                ▼
          ┌──────────────┐ ┌──────────────┐
          │    DevOps    │ │   SysAdmin   │
          │   Engineer   │ │   / SRE      │
          └──────┬───────┘ └──────┬───────┘
                 │                │
                 └────────┬───────┘
                          ▼
                  ┌──────────────┐
                  │   Cloud      │
                  │  Architect   │
                  └──────┬───────┘
                         │
                         ▼
                  ┌──────────────┐
                  │   Network    │
                  │   Engineer   │
                  └──────────────┘
```

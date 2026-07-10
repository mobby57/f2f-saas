# Architecture technique — F2F Manager v1.0

> Dernière mise à jour : 10 juillet 2026

---

## Vue d'ensemble

```
┌─────────────────────────────────────────────────────────────────────┐
│                        CLIENTS                                       │
│  ONG (CLIENT)  │  PME (MANAGER)  │  Terrain (FIELD)  │  Admin       │
└───────┬─────────────────┬──────────────────┬────────────────┬───────┘
        │                 │                  │                │
        ▼                 ▼                  ▼                ▼
┌─────────────────────────────────────────────────────────────────────┐
│                    NEXT.JS APP ROUTER                                 │
│  65 pages  │  76 API routes  │  15 crons  │  4 sidebars RBAC        │
└───────┬─────────────────────────────────────────────────────────────┘
        │
        ▼
┌─────────────────────────────────────────────────────────────────────┐
│                    SERVICES MÉTIER (29)                               │
├─────────────────┬─────────────────┬─────────────────────────────────┤
│ QUALITY         │ LIFECYCLE       │ NETWORK                          │
│ • qualityEngine │ • adaptive-onb  │ • auto-assignment                │
│ • ews           │ • recovery      │ • matching                       │
│ • bonus-malus   │ • donor-retent  │ • notifications                  │
│ • non-conform   │ • onboarding    │ • certification                  │
│ • geo-intel     │ • automation    │ • reporting                      │
├─────────────────┼─────────────────┼─────────────────────────────────┤
│ BILLING         │ COMPLIANCE      │ INTEGRATIONS                     │
│ • facturx       │ • anonymization │ • crm (SF + HS)                  │
│ • contract-bill │ • audit         │ • signature (eIDAS)              │
│ • progressive   │ • tenant        │ • webhook                        │
│ • invoice       │ • rateLimit     │ • email / sms                    │
└─────────────────┴─────────────────┴─────────────────────────────────┘
        │
        ▼
┌─────────────────────────────────────────────────────────────────────┐
│                    PRISMA ORM (23 modèles)                            │
│  Organization │ User │ Contract │ Campaign │ Adhesion │ Invoice      │
│  Team │ Mission │ Checkin │ Certification │ QualityAdjustment        │
│  ContractAssignment │ PartnerApplication │ AccompanimentPlan/Step    │
│  DonorOnboarding │ OnboardingStep │ AutomationTemplate │ FormTemplate│
│  AuditLog │ Donation (legacy) │ InvoiceLine                         │
└───────┬─────────────────────────────────────────────────────────────┘
        │
        ▼
┌─────────────────────────────────────────────────────────────────────┐
│              TURSO (LibSQL distribué)  —  23 tables                   │
│              Region : aws-eu-west-1 (Ireland)                        │
└─────────────────────────────────────────────────────────────────────┘
```

---

## Stack technique

| Couche | Technologie | Version |
|--------|-------------|---------|
| Framework | Next.js (App Router) | 16.2 |
| Langage | TypeScript | 5.x |
| Base de données | Turso (LibSQL distribué) | - |
| ORM | Prisma | 7.8 |
| Auth | JWT (jose) + bcrypt | - |
| Validation | Zod | 3.x |
| Styling | Tailwind CSS | 4.x |
| Tests | Vitest | 4.1 |
| Facturation | Factur-X (EN 16931) | BASIC WL |
| Hébergement | Render (Docker) | - |
| Email | Brevo (Resend) | - |
| SMS | Twilio | - |
| Signature | Yousign / DocuSign | eIDAS |
| CRM | Salesforce + HubSpot | Bidirectionnel |
| Monitoring | Sentry | - |

---

## Services métier (29)

### Quality & Intelligence
| Service | Fichier | Rôle |
|---------|---------|------|
| Quality Engine | `qualityEngine.ts` | Scoring survie, risque, coût ajusté |
| Early Warning System | `ews.service.ts` | Détection tendances 4 semaines |
| Bonus/Malus | `bonus-malus.service.ts` | Calcul auto, grille LB §4 |
| Non-conformités | `non-conformity.service.ts` | 4 niveaux, SLA, escalade |
| Géo-Intelligence | `geo-intelligence.service.ts` | Zones, horaires, heatmaps |
| Donor Retention | `donor-retention.service.ts` | Risk score continu, Engage & Retain |

### Lifecycle & Automation
| Service | Fichier | Rôle |
|---------|---------|------|
| Adaptive Onboarding | `adaptive-onboarding.service.ts` | 8 facteurs risque, 3 parcours |
| Recovery | `recovery.service.ts` | Séquence 21j échec prélèvement |
| Onboarding Engine | `onboarding/automation.engine.ts` | Exécution des steps |
| Automation | `automation.service.ts` | Event-driven, 12 actions |
| Adhesion | `adhesion.service.ts` | CRUD, validation IBAN |

### Network & Orchestration
| Service | Fichier | Rôle |
|---------|---------|------|
| Auto-Assignment | `auto-assignment.service.ts` | 6 critères, règle 40%, rotation |
| Matching | `matching.service.ts` | Scoring candidats, allocation |
| Notifications | `notifications.service.ts` | 15 types, email HIGH/CRITICAL |
| Certification | `certification.service.ts` | Bronze→Platinum, évaluation |
| Reporting | `reporting.service.ts` | Mensuel partenaire + réseau |

### Billing & Finance
| Service | Fichier | Rôle |
|---------|---------|------|
| Factur-X | `billing/facturx.ts` | XML CII EN 16931 |
| Contract Billing | `billing/contract-billing.service.ts` | Facture ONG + rétrocession PME |
| Progressive Retrocession | `progressive-retrocession.service.ts` | 4 paliers volume |
| Invoice | `billing/invoice.service.ts` | Génération, PDF, lifecycle |
| PDF | `billing/pdf.ts` | PDF + XML embarqué |

### Compliance & Security
| Service | Fichier | Rôle |
|---------|---------|------|
| Anonymization | `anonymization.service.ts` | RGPD 13 mois, purge org |
| Audit | `audit.ts` | Trail complet |
| Tenant | `tenant.ts` | Isolation multi-tenant |
| Rate Limit | `rateLimit.ts` | 4 presets |
| Crypto | `crypto.ts` | AES-256-GCM IBAN |

### Integrations
| Service | Fichier | Rôle |
|---------|---------|------|
| CRM | `crm.service.ts` | Salesforce + HubSpot bidirectionnel |
| Signature | `signature.service.ts` | eIDAS, Yousign, DocuSign |
| Webhook | `webhook.service.ts` | Push données vers CRM ONG |
| Email | `email.ts` + `email/` | Transactionnel (Brevo) |

---

## Crons automatiques (15)

| Cron | Fréquence | Service |
|------|-----------|---------|
| `quality-alerts` | Quotidien 6h | Vérification survie |
| `non-conformities` | Quotidien 8h | Détection + escalade |
| `recovery` | Quotidien 9h | Séquences récupération |
| `attrition` | Quotidien 5h | Check attrition |
| `daily-emails` | Quotidien 19h | Performance du jour |
| `mission-reminders` | Quotidien 7h | Rappels J-1 |
| `ews` | Lundi 7h | Early Warning System |
| `accompaniment-reminders` | Lundi 8h | Rappels formation |
| `weekly-client-report` | Lundi 8h | Rapport ONG |
| `donor-retention` | Mar+Ven 8h | Scan risque + Engage & Retain |
| `certification` | 1er du mois 6h | Réévaluation niveaux |
| `contract-billing` | 1er du mois 6h | Facturation contrats |
| `monthly-reports` | 2 du mois 7h | Rapports réseau |
| `bonus-malus` | 5 du mois 8h | Calcul bonus/malus |
| `anonymization` | 15 du mois 3h | RGPD anonymisation |

---

## Sécurité

| Mesure | Implémentation |
|--------|----------------|
| Auth | JWT HS256, 8h expiration, httpOnly/Secure/SameSite=Strict |
| Passwords | bcrypt cost 12 |
| IBAN | AES-256-GCM chiffrement au repos |
| Multi-tenant | `tenantWhere()` architectural sur chaque requête |
| Rate limiting | 4 presets (auth 10/min, api 100/min, export 5/min, pdf 10/min) |
| Validation | Zod systématique sur tous les inputs |
| RGPD | Anonymisation auto 13 mois, audit trail, export données |
| Headers | HSTS, X-Frame-Options, X-Content-Type, Permissions-Policy |

---

## Tests

| Suite | Tests | Couverture |
|-------|------:|-----------|
| 42 fichiers | 749 | Fonctionnel + intégration |

Commande : `npm test` ou `npx vitest run`

# F2F OS — Roadmap Produit 18 Mois

> Version : 1.0 | Date : 30 juin 2026
> Positionnement : Vertical SaaS — Field Fundraising Operating System

---

## Vue d'ensemble

```
MOIS 1-3        MOIS 4-6        MOIS 7-9        MOIS 10-12      MOIS 13-18
─────────────── ─────────────── ─────────────── ─────────────── ───────────────
FONDATIONS      OPERATIONS      INTELLIGENCE    SCALE           MARKET LEADER
MVP interne     Workflow complet Analytics + IA  Multi-tenant    Multi-pays
                                                externe         + API publique
```

---

## Phase 1 — FONDATIONS (Mois 1–3)

### Objectif

Produit utilisable en interne sur les campagnes terrain réelles.
Valider le modèle de données et l'UX core.

### Mois 1 : Core Platform

| Feature                                | Priorité | Statut     |
| -------------------------------------- | -------- | ---------- |
| Multi-tenant (Organization)            | P0       | ✅ schema  |
| Auth RBAC (Admin/Manager/Field/Client) | P0       | ✅ base    |
| CRUD Campagnes                         | P0       | 🔲 à faire |
| CRUD Équipes + Affectations            | P0       | 🔲 à faire |
| Dashboard KPI basiques                 | P0       | ✅ base    |
| Navigation / Layout pro                | P1       | 🔲 à faire |

**Livrables :**

- App déployée (Vercel)
- Login fonctionnel multi-rôles
- Dashboard avec données réelles

### Mois 2 : Adhésion Lifecycle

| Feature                                           | Priorité | Dépendance |
| ------------------------------------------------- | -------- | ---------- |
| Formulaire adhésion terrain                       | P0       | Campagnes  |
| Validation IBAN (format)                          | P0       | —          |
| Workflow statut (PENDING → VALIDATED → CANCELLED) | P0       | —          |
| Signature électronique (upload/capture)           | P1       | —          |
| Liste adhésions + filtres                         | P0       | —          |
| Export CSV                                        | P1       | —          |

**Livrables :**

- Collecteur peut créer une adhésion sur mobile
- Manager peut valider/rejeter
- Export des données pour facturation manuelle

### Mois 3 : Planning & Terrain

| Feature                          | Priorité | Dépendance |
| -------------------------------- | -------- | ---------- |
| Missions (CRUD + calendrier)     | P0       | Équipes    |
| Check-in / Check-out terrain     | P0       | Missions   |
| Géolocalisation check-in         | P1       | —          |
| Vue planning hebdo (Manager)     | P0       | —          |
| Facturation V1 (génération auto) | P1       | Adhésions  |

**Livrables :**

- Planning terrain opérationnel
- Traçabilité présence (preuve)
- Première facture générée depuis l'app

### Métriques Phase 1

- [ ] 100% des adhésions saisies via l'app (0 papier)
- [ ] Temps de validation adhésion < 24h
- [ ] 1 campagne complète gérée end-to-end

---

## Phase 2 — OPERATIONS (Mois 4–6)

### Objectif

Automatiser les process métier. Réduire le temps admin de 70%.
Préparer la couche qualité (différenciateur produit).

### Mois 4 : Quality Engine V1

| Feature                         | Priorité | Dépendance |
| ------------------------------- | -------- | ---------- |
| Tracking attrition J+30         | P0       | Adhésions  |
| Tracking attrition J+90         | P0       | Adhésions  |
| Scoring qualité collecteur      | P0       | Attrition  |
| Dashboard qualité (taux survie) | P0       | —          |
| Alertes qualité (seuils)        | P1       | —          |

**Livrables :**

- Score qualité par collecteur visible en temps réel
- Alertes automatiques si taux d'annulation > seuil

### Mois 5 : Automation V1

| Feature                       | Priorité | Dépendance |
| ----------------------------- | -------- | ---------- |
| Job queue (BullMQ / Redis)    | P0       | Infra      |
| Email transactionnel (Resend) | P0       | Queue      |
| Triggers : nouvelle adhésion  | P0       | Queue      |
| Triggers : annulation         | P0       | Queue      |
| Triggers : rappel validation  | P1       | Queue      |
| Notifications manager         | P1       | Email      |

**Livrables :**

- Emails automatiques (bienvenue donateur, alerte manager)
- Zéro intervention manuelle sur le workflow standard

### Mois 6 : Reporting & Facturation Pro

| Feature                           | Priorité | Dépendance    |
| --------------------------------- | -------- | ------------- |
| Facturation automatique mensuelle | P0       | Adhésions     |
| PDF facture (génération)          | P0       | Facturation   |
| Reporting campagne (ROI)          | P0       | Adhésions + € |
| Reporting équipe                  | P0       | —             |
| Export audit (conformité)         | P1       | —             |

**Livrables :**

- Facturation 100% automatisée
- Reporting mensuel généré en 1 clic
- Données auditables pour clients ONG

### Métriques Phase 2

- [ ] Temps admin réduit de 70% vs process manuel
- [ ] 0 facture en retard
- [ ] Score qualité disponible pour 100% des collecteurs
- [ ] < 5 min pour générer un reporting campagne complet

---

## Phase 3 — INTELLIGENCE (Mois 7–9)

### Objectif

Transformer la data en avantage compétitif.
Lancer le portail client ONG (premier revenue SaaS externe).

### Mois 7 : Analytics Avancés

| Feature                            | Priorité | Dépendance      |
| ---------------------------------- | -------- | --------------- |
| Tracking attrition J+180           | P0       | Data 6 mois     |
| Coût acquisition ajusté (CAC réel) | P0       | Qualité + €     |
| Comparaison inter-campagnes        | P0       | —               |
| Heatmap performance (géo)          | P1       | Géolocalisation |
| Dashboard exécutif (C-level)       | P0       | —               |

### Mois 8 : Portail ONG (Client Layer)

| Feature                            | Priorité | Dépendance |
| ---------------------------------- | -------- | ---------- |
| Portail client dédié (role CLIENT) | P0       | Auth RBAC  |
| KPI transparents temps réel        | P0       | Analytics  |
| Export données audit               | P0       | —          |
| Reporting RSE automatique          | P1       | —          |
| Personnalisation branding ONG      | P2       | —          |

**Premier revenu SaaS externe : module Portail ONG à 800€/mois**

### Mois 9 : IA Prédictive V1

| Feature                     | Priorité | Dépendance   |
| --------------------------- | -------- | ------------ |
| Modèle prédiction attrition | P0       | Data 6+ mois |
| Score risque par adhésion   | P0       | Modèle IA    |
| Recommandations collecteur  | P1       | Score        |
| A/B testing campagnes       | P2       | —            |

**Livrables :**

- Prédiction attrition avec > 75% accuracy
- ONG clients accèdent à leurs KPI en self-service
- Premier client SaaS externe signé

### Métriques Phase 3

- [ ] 1-3 clients ONG sur le portail (800€/mois chacun)
- [ ] Modèle IA accuracy > 75% sur attrition 6 mois
- [ ] NPS client ONG > 40

---

## Phase 4 — SCALE (Mois 10–12)

### Objectif

Ouvrir le produit au marché. Multi-tenant externe.
Passer de "outil interne" à "plateforme SaaS".

### Mois 10 : Multi-Tenant Externe

| Feature                          | Priorité | Dépendance   |
| -------------------------------- | -------- | ------------ |
| Onboarding self-service          | P0       | Multi-tenant |
| Isolation données tenant         | P0       | Sécurité     |
| Configuration pricing par tenant | P0       | Facturation  |
| Stripe Connect (billing SaaS)    | P0       | —            |
| Admin super-tenant               | P0       | —            |

### Mois 11 : Marketplace Modules

| Feature                             | Priorité | Dépendance   |
| ----------------------------------- | -------- | ------------ |
| Activation/désactivation modules    | P0       | Architecture |
| Module Automation (add-on 200€)     | P0       | Automation   |
| Module Quality Engine (add-on 500€) | P0       | Quality      |
| Module Analytics IA (add-on 1000€)  | P0       | IA           |
| Billing par module (Stripe)         | P0       | Stripe       |

### Mois 12 : Go-to-Market

| Feature                         | Priorité | Dépendance |
| ------------------------------- | -------- | ---------- |
| Landing page produit            | P0       | —          |
| Documentation publique          | P0       | —          |
| Onboarding guidé (product tour) | P1       | —          |
| Support chat intégré            | P1       | —          |
| Programme pilote (3-5 agences)  | P0       | —          |

### Métriques Phase 4

- [ ] 5-10 tenants actifs (agences F2F ou ONG)
- [ ] MRR > 5 000€
- [ ] Churn mensuel < 5%
- [ ] Time-to-value < 48h (onboarding → première adhésion)

---

## Phase 5 — MARKET LEADER (Mois 13–18)

### Objectif

Devenir le standard du marché F2F en Europe francophone.
Préparer l'expansion multi-pays.

### Mois 13-14 : Multi-Pays

| Feature                           | Priorité |
| --------------------------------- | -------- |
| i18n (FR, EN, DE, ES)             | P0       |
| Multi-devise                      | P0       |
| Conformité RGPD multi-juridiction | P0       |
| Formats IBAN européens            | P0       |
| Adaptations légales par pays      | P1       |

### Mois 15-16 : API Publique & Intégrations

| Feature                                     | Priorité |
| ------------------------------------------- | -------- |
| API REST publique (v1)                      | P0       |
| Webhooks                                    | P0       |
| Intégration CRM (Salesforce, HubSpot)       | P0       |
| Intégration comptabilité (Sage, QuickBooks) | P1       |
| SDK JavaScript                              | P2       |
| Documentation API (OpenAPI)                 | P0       |

### Mois 17-18 : IA Avancée & Expansion

| Feature                        | Priorité |
| ------------------------------ | -------- |
| Tracking attrition J+365       | P0       |
| Modèle ML attrition (12 mois)  | P0       |
| Optimisation automatique zones | P1       |
| Recommandation staffing        | P1       |
| Benchmark sectoriel anonymisé  | P2       |
| Programme partenaires          | P0       |

### Métriques Phase 5

- [ ] 20-50 tenants actifs
- [ ] MRR > 30 000€
- [ ] Présence dans 2+ pays
- [ ] 1+ intégration CRM utilisée en production
- [ ] ARR run-rate > 360K€

---

## Architecture Technique — Évolution par Phase

```
Phase 1-2 (Mois 1-6)
├── Next.js (App Router) — monolithe modulaire
├── Prisma + SQLite → PostgreSQL (migration mois 3)
├── Vercel (deploy)
├── Auth custom (JWT + RBAC)
└── Tailwind CSS

Phase 3 (Mois 7-9)
├── + Redis (cache + queue)
├── + BullMQ (jobs asynchrones)
├── + Resend (emails)
├── + Module IA (Python microservice ou Edge Function)
└── Migration PostgreSQL (Supabase ou Railway)

Phase 4-5 (Mois 10-18)
├── + Stripe Connect (billing)
├── + API publique (REST + webhooks)
├── + CDN assets (CloudFront ou Vercel Edge)
├── + Monitoring (Sentry + analytics)
├── + CI/CD complet (tests + deploy)
└── Architecture : modular monolith → microservices si nécessaire
```

---

## Dépendances Critiques

| Dépendance              | Impact si bloqué          | Mitigation                    |
| ----------------------- | ------------------------- | ----------------------------- |
| Data réelle (adhésions) | Pas d'IA, pas de qualité  | Seed réaliste + usage interne |
| Migration PostgreSQL    | Bloque multi-tenant réel  | Planifier mois 3              |
| Redis/Queue             | Bloque automation         | Commencer par cron jobs       |
| Stripe Connect          | Bloque billing SaaS       | Facturation manuelle d'abord  |
| Conformité RGPD         | Bloque clients entreprise | Audit juridique mois 8        |

---

## Budget Technique Estimé

| Poste                 | Mois 1-6   | Mois 7-12   | Mois 13-18   |
| --------------------- | ---------- | ----------- | ------------ |
| Hosting (Vercel)      | 0-20€/mois | 20-50€/mois | 50-200€/mois |
| Database (PostgreSQL) | 0-25€/mois | 25-50€/mois | 50-200€/mois |
| Redis                 | 0€         | 10-30€/mois | 30-100€/mois |
| Email (Resend)        | 0€         | 20€/mois    | 50-100€/mois |
| Stripe fees           | 0€         | 0€          | ~2.9% rev    |
| Monitoring            | 0€         | 26€/mois    | 50€/mois     |
| **Total**             | **< 50€**  | **~150€**   | **~500€**    |

---

## Go-to-Market Timeline

```
Mois 1-6   : Usage interne exclusif (prestation terrain)
Mois 6     : Premier pitch ONG (portail client)
Mois 8     : 1-3 clients pilotes (portail ONG gratuit/réduit)
Mois 10    : Pricing officiel activé
Mois 12    : 5-10 clients payants
Mois 14    : Expansion géographique (Belgique, Suisse)
Mois 18    : 20-50 clients, position dominante marché FR
```

---

## Risques & Mitigations

| Risque                         | Probabilité | Impact | Mitigation                           |
| ------------------------------ | ----------- | ------ | ------------------------------------ |
| Pas assez de data pour IA      | Moyen       | Haut   | Usage interne intensif mois 1-6      |
| Client ONG ne paie pas le SaaS | Moyen       | Moyen  | Freemium portail → upsell modules    |
| Concurrent lance avant nous    | Faible      | Haut   | Vitesse d'exécution + qualité UX     |
| Réglementation RGPD bloquante  | Faible      | Haut   | Audit juridique précoce (mois 6)     |
| Dette technique (monolithe)    | Moyen       | Moyen  | Architecture modulaire dès le départ |

---

## Prochaines Actions Immédiates (cette semaine)

1. **CRUD Campagnes** — page `/dashboard/campaigns` avec liste + création
2. **CRUD Équipes** — page `/dashboard/teams` avec affectation membres
3. **Navigation pro** — sidebar avec sections (Dashboard, Campagnes, Équipes, Adhésions)
4. **Migration PostgreSQL** — préparer le switch SQLite → PG pour multi-tenant réel
5. **Formulaire adhésion** — page collecteur mobile-first

---

_Ce document est vivant. Mise à jour mensuelle recommandée._

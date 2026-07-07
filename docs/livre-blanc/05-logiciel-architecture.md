# Partie 5 — Le logiciel : Architecture & Parcours utilisateurs

---

## 5.1 Vision produit

F2F Manager est le logiciel développé par MS Conseil pour piloter l'ensemble de l'écosystème de fundraising face-à-face. Il constitue le **système nerveux central** du réseau : toutes les informations y convergent, toutes les décisions s'y appuient, tous les acteurs y accèdent selon leur rôle.

### Principes de conception

1. **Source unique de vérité.** Toute donnée existe à un seul endroit. Pas de doubles saisies, pas de fichiers Excel parallèles, pas de reporting contradictoire.
2. **Temps réel.** Les tableaux de bord reflètent l'état actuel, pas celui d'hier ou de la semaine dernière.
3. **Multi-tenant natif.** Chaque organisation voit exclusivement ses propres données. L'isolation est garantie au niveau applicatif et base de données.
4. **Accessible à tous.** L'interface s'adapte au rôle : un recruteur terrain n'a pas les mêmes besoins qu'un directeur d'association.
5. **Évolutif.** L'architecture permet d'ajouter des modules sans réécrire l'existant.

---

## 5.2 Stack technologique

| Couche | Technologie | Justification |
|--------|-------------|---------------|
| Framework | Next.js (App Router) | SSR + SPA, performance, écosystème React |
| Langage | TypeScript | Typage fort, maintenabilité, productivité |
| Base de données | SQLite (dev) / PostgreSQL (prod) | Simplicité locale, robustesse production |
| ORM | Prisma | Type-safety, migrations, schéma déclaratif |
| Authentification | JWT (jose) + bcrypt | Stateless, scalable, sécurisé |
| Validation | Zod | Schémas partagés client/serveur |
| Styling | Tailwind CSS | Productivité, cohérence visuelle |
| Tests | Vitest | Rapide, compatible TypeScript natif |
| CI/CD | GitHub Actions | Automatisation, intégration native |
| Déploiement | Docker / Vercel | Flexibilité cloud ou on-premise |

### Pourquoi ces choix ?

- **TypeScript end-to-end** : le même langage du schéma de base de données à l'interface utilisateur. Moins d'erreurs, refactoring plus sûr, onboarding développeur plus rapide.
- **Next.js App Router** : rendering côté serveur pour la performance et le SEO, interactivité côté client pour l'expérience utilisateur.
- **Prisma** : le schéma déclaratif sert de documentation vivante du modèle de données.
- **Architecture monolithique modulaire** : un seul déploiement, mais une organisation en modules indépendants. Pas de micro-services prématurés.

---

## 5.3 Modèle de données

Le cœur de F2F Manager repose sur 10 entités principales :

### Entités structurelles

| Entité | Rôle | Relations clés |
|--------|------|---------------|
| **Organization** | Tenant (agence ou association) | Contient users, campaigns, teams, invoices |
| **User** | Utilisateur avec rôle | Appartient à une organization et optionnellement une team |
| **Team** | Équipe terrain | Appartient à une organization, contient des members, gère des missions |

### Entités opérationnelles

| Entité | Rôle | Relations clés |
|--------|------|---------------|
| **Campaign** | Campagne de collecte pour un client | Appartient à une organization, contient adhesions et missions |
| **Mission** | Sortie terrain planifiée | Liée à une team et une campaign, contient des checkins |
| **Checkin** | Présence terrain (check-in/out) | Lié à un user et une mission, géolocalisé |
| **Adhesion** | Adhésion signée (core business) | Liée à une campaign et un recruiter, porte les données donateur |

### Entités financières et qualité

| Entité | Rôle | Relations clés |
|--------|------|---------------|
| **Invoice** | Facture mensuelle | Liée à une organization, contient des InvoiceLines |
| **InvoiceLine** | Ligne de facture détaillée | Types : revenue adhésion, part ONG, marge agence |
| **DonorOnboarding** | Parcours post-signature | Lié à une adhesion, suit le statut jusqu'au 1er prélèvement |

### Modèle de rôles (RBAC)

| Rôle | Périmètre | Fonctionnalités |
|------|-----------|-----------------|
| **ADMIN** | Toutes les organisations | Gestion globale, configuration, super-administration |
| **MANAGER** | Son organisation | Gestion campagnes, équipes, facturation, qualité |
| **FIELD** | Sa team | Saisie adhésions, check-in/out, consultation planning |
| **CLIENT** | Son organisation (lecture) | Consultation résultats, KPI, audits, rapports |

---

## 5.4 Architecture applicative

### API Routes (36 endpoints)

L'application expose une API REST structurée par domaine :

| Domaine | Endpoints | Opérations |
|---------|-----------|------------|
| **Auth** | `/api/auth/*` | Login, register, session, logout |
| **Organizations** | `/api/organizations/*` | CRUD organisations |
| **Campaigns** | `/api/campaigns` | Création, listing, gestion |
| **Adhesions** | `/api/adhesions` | Saisie, validation, suivi |
| **Quality** | `/api/quality` | Scoring, analyse attrition |
| **Billing** | `/api/billing` | Calcul facturation |
| **Invoices** | `/api/invoices/*` | Génération, PDF, statut |
| **Export** | `/api/export/*` | CSV adhésions, campagnes, format iRaiser |
| **Pricing** | `/api/pricing` | Simulation tarification |
| **Simulation** | `/api/simulation` | Modélisation marge |
| **Onboarding** | `/api/onboarding/*` | Parcours donateur, webhooks, KPIs |
| **Cron** | `/api/cron/*` | Tâches planifiées (attrition, emails, rappels) |
| **Health** | `/api/health` | Monitoring applicatif |

### Sécurité transversale

Chaque route API applique systématiquement :

1. **Authentification** — Vérification du JWT (cookie httpOnly).
2. **Autorisation** — Contrôle du rôle requis (ADMIN, MANAGER, FIELD, CLIENT).
3. **Isolation tenant** — Filtrage automatique par `organizationId` via `tenantWhere()`.
4. **Validation** — Schéma Zod sur toutes les entrées.
5. **Rate limiting** — 10 requêtes/min sur l'auth, 100/min sur l'API.

---

## 5.5 Pages et parcours utilisateurs (28 pages dashboard)

### Parcours MANAGER (pilotage agence)

| Page | Fonction |
|------|----------|
| Dashboard principal | Vue synthétique : KPIs, alertes, activité récente |
| Campagnes | Liste, création, détail par campagne |
| Adhésions | Saisie, validation, suivi qualité par adhésion |
| Missions & Planning | Planification terrain, affectation équipes, calendrier |
| Équipes | Gestion des équipes, membres, performance |
| Qualité | Scoring global, distribution des risques, alertes attrition |
| Performance | KPIs agrégés, tendances, objectifs |
| Facturation & Invoices | Génération, suivi, export PDF |
| Simulation de marge | Modélisation P&L, scénarios, break-even |
| Plan & Pricing | Gestion de l'abonnement SaaS |
| Onboarding | Suivi du parcours donateur post-signature |
| Automation | Configuration et monitoring des automatisations |
| Alertes | Centre de notifications et alertes critiques |

### Parcours FIELD (terrain)

| Page | Fonction |
|------|----------|
| My Day | Vue journalière : mission du jour, objectifs, checklist |
| My Missions | Historique et détail des missions assignées |
| Saisie adhésion | Formulaire mobile-friendly de nouvelle adhésion |
| Check-in/out | Pointage géolocalisé sur mission |

### Parcours CLIENT (association)

| Page | Fonction |
|------|----------|
| Portal client | Vue d'ensemble : état des campagnes, KPI clés |
| KPIs | Indicateurs détaillés : volume, qualité, rétention |
| Campagnes | Suivi par campagne avec drill-down |
| Rapports | Rapports périodiques téléchargeables |
| Audit | Traçabilité des actions et contrôle qualité |

### Parcours ADMIN (super-administration)

Accès complet à toutes les pages + gestion des organisations, configuration globale, monitoring technique.

---

## 5.6 Modules fonctionnels détaillés

### Module Onboarding donateur

Le parcours post-signature est critique pour la qualité : c'est entre la signature et le 1er prélèvement que se décide le maintien ou l'annulation.

**Étapes du parcours :**

```
Signature → Confirmation envoyée → Appel de bienvenue → Kit envoyé 
→ Rappel pré-prélèvement → 1er prélèvement → Suivi rétention
```

**Statuts possibles :** SIGNED → CONFIRMED → WELCOME_CALLED → KIT_SENT → REMINDED → FIRST_DEBIT_OK / FIRST_DEBIT_FAILED → RECOVERED / LOST

**Automatisations :**
- Envoi automatique d'email de confirmation (J+0)
- Planification de l'appel de bienvenue (J+3)
- Envoi du kit donateur (J+7)
- Rappel pré-prélèvement (J-5 avant date de débit)
- Alerte si échec de prélèvement
- Relance automatique (2e tentative)
- Marquage "perdu" si échec définitif

**Canaux :** Email (Brevo) et SMS (Twilio), avec templates personnalisables.

### Module Quality Engine

Le moteur de qualité est le cœur différenciant de F2F Manager (détaillé en Partie 7).

**Fonctionnalités clé :**
- Scoring par adhésion : taux de survie à 1, 3, 6, 12 mois.
- Classification de risque : LOW / MEDIUM / HIGH.
- Coût ajusté : 260 € / taux de survie (une adhésion à 50 % de survie "coûte" 520 €).
- Agrégation par campagne, par recruteur, par équipe, par période.
- Prédiction d'attrition (modèle logistique).

### Module Facturation

- Calcul automatique : nombre d'adhésions validées × prix unitaire.
- Décomposition : total brut, part ONG (230 €), marge agence (30 €).
- Génération PDF avec numérotation séquentielle.
- Suivi du cycle : DRAFT → ISSUED → PAID.
- Export comptable.

### Module Simulation de marge

- Saisie des paramètres terrain (coûts, productivité, attrition).
- Calcul du point mort (break-even).
- 3 scénarios (optimiste, conservateur, stressé).
- Score de risque automatique.
- Export des résultats.

### Module Export & Intégrations

- Export CSV des adhésions (filtrable par période, campagne, statut).
- Export CSV des campagnes.
- Format iRaiser (compatibilité CRM associatif).
- API REST documentée pour intégrations tierces.

---

## 5.7 Sécurité applicative

### Authentification

| Mécanisme | Implémentation |
|-----------|---------------|
| Hashing mot de passe | bcrypt, coût 12 |
| Token de session | JWT HS256, expiration 8h |
| Stockage token | Cookie httpOnly, Secure, SameSite=Strict |
| Renouvellement | Reconnexion requise à expiration |

### Protection des routes

| Couche | Mécanisme |
|--------|-----------|
| Rate limiting | 10 auth/min, 100 API/min par IP |
| Validation entrée | Zod sur tous les payloads |
| Injection SQL | Prisma (requêtes paramétrées) |
| XSS | React (échappement automatique) |
| CSRF | SameSite cookies + vérification origin |

### Isolation multi-tenant

L'isolation est garantie par une fonction `tenantWhere()` qui injecte automatiquement le filtre `organizationId` dans chaque requête Prisma :

- Un ADMIN voit toutes les organisations.
- Un MANAGER ne voit que son organisation.
- Un FIELD ne voit que les données de son équipe.
- Un CLIENT ne voit que les campagnes qui le concernent.

Cette isolation est **systématique** : elle ne dépend pas de la discipline du développeur mais de l'architecture elle-même.

---

## 5.8 Performance et fiabilité

### Objectifs de performance

| Métrique | Cible |
|----------|-------|
| Time to First Byte (TTFB) | < 200 ms |
| Largest Contentful Paint (LCP) | < 1,5 s |
| Build time | < 2 s (Turbopack) |
| Disponibilité (SLA Enterprise) | 99,9 % |

### Monitoring

- Endpoint `/api/health` pour les health checks.
- Logging structuré (JSON) pour l'observabilité.
- Cron jobs pour les tâches asynchrones (attrition, emails, rapports).
- Alertes automatiques en cas de dégradation.

### Évolutivité

- **Horizontale :** L'architecture stateless (JWT) permet le scaling horizontal sans session partagée.
- **Verticale :** PostgreSQL gère des millions d'adhésions sans dégradation.
- **Modulaire :** Les modules additionnels s'ajoutent sans impact sur le cœur.

---

## 5.9 Accessibilité et mobile

### Responsive design

L'ensemble de l'application est conçu mobile-first :

- Navigation latérale (desktop) / navigation hamburger (mobile).
- Formulaires adaptés au tactile (taille des cibles, espacement).
- Tableaux responsive avec scroll horizontal ou cards sur mobile.
- PWA (Progressive Web App) avec support offline pour les fonctions terrain critiques.

### Accessibilité

- Conformité WCAG 2.1 AA visée.
- Navigation au clavier.
- Labels ARIA sur tous les éléments interactifs.
- Contrastes conformes.

---

## 5.10 Roadmap produit (vision)

### Déjà implémenté (v1)

- ✅ Multi-tenancy avec isolation complète
- ✅ RBAC (4 rôles)
- ✅ Gestion campagnes, missions, équipes
- ✅ Saisie et validation adhésions
- ✅ Quality Engine (scoring, attrition, risque)
- ✅ Facturation automatique avec PDF
- ✅ Simulation de marge (3 scénarios)
- ✅ Pricing SaaS (3 plans + 5 addons)
- ✅ Onboarding donateur automatisé
- ✅ Exports CSV et iRaiser
- ✅ Portail client (association)
- ✅ Planning terrain
- ✅ PWA et offline
- ✅ 64 tests automatisés

### Roadmap v2 (6-12 mois)

- 🔲 IA prédictive avancée (modèles ML)
- 🔲 App mobile native (terrain)
- 🔲 Intégrations CRM bidirectionnelles
- 🔲 Signature électronique intégrée
- 🔲 Géolocalisation avancée et heatmaps
- 🔲 Multi-langue (EN, ES, DE)
- 🔲 Marketplace de modules

### Roadmap v3 (12-24 mois)

- 🔲 API publique documentée (OpenAPI)
- 🔲 SDK partenaires
- 🔲 White-label complet
- 🔲 Conformité multi-pays (RGPD, CCPA, etc.)
- 🔲 Business Intelligence avancée
- 🔲 Automatisation marketing donateur

---

*Fin de la Partie 5 — Le logiciel : Architecture & Parcours utilisateurs*

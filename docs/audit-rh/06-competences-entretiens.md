# Matrice de Compétences & Guide d'Entretien

---

## 1. Matrice de compétences par rôle

### Échelle : 1 (notion) → 5 (expert)

| Compétence | DevOps | Cloud Arch. | Soft. Dev | SysAdmin | Security | Network | Eng. Mgr | AI Spec. | CPO |
|-----------|--------|-------------|-----------|----------|----------|---------|----------|----------|-----|
| TypeScript/Node.js | 3 | 2 | 5 | 2 | 3 | 1 | 3 | 3 | 1 |
| Next.js/React | 1 | 1 | 5 | 1 | 2 | 0 | 2 | 1 | 1 |
| SQL/PostgreSQL | 2 | 3 | 4 | 5 | 2 | 1 | 2 | 4 | 1 |
| Docker/Containers | 5 | 4 | 3 | 4 | 3 | 2 | 2 | 2 | 0 |
| CI/CD (GitHub Actions) | 5 | 3 | 3 | 3 | 2 | 1 | 2 | 1 | 0 |
| Cloud (AWS/GCP/Vercel) | 4 | 5 | 2 | 3 | 3 | 3 | 2 | 2 | 0 |
| Linux/Shell | 4 | 3 | 2 | 5 | 3 | 3 | 1 | 2 | 0 |
| Networking (TCP/DNS/TLS) | 3 | 3 | 1 | 4 | 3 | 5 | 1 | 0 | 0 |
| Sécurité (OWASP/Crypto) | 3 | 3 | 2 | 3 | 5 | 3 | 2 | 1 | 1 |
| Machine Learning | 0 | 0 | 1 | 0 | 0 | 0 | 1 | 5 | 1 |
| Architecture distribuée | 3 | 5 | 3 | 2 | 2 | 2 | 3 | 2 | 1 |
| Product Management | 0 | 0 | 1 | 0 | 0 | 0 | 3 | 1 | 5 |
| People Management | 1 | 1 | 1 | 1 | 1 | 1 | 5 | 1 | 3 |
| Business / Fundraising | 0 | 0 | 0 | 0 | 1 | 0 | 2 | 1 | 5 |
| Monitoring/Observabilité | 5 | 3 | 2 | 4 | 2 | 3 | 1 | 1 | 0 |
| Tests (Vitest/Jest) | 2 | 0 | 5 | 1 | 2 | 0 | 2 | 3 | 0 |
| RGPD/Conformité | 2 | 2 | 1 | 1 | 5 | 1 | 2 | 1 | 3 |
| API Design (REST/OpenAPI) | 2 | 3 | 5 | 1 | 2 | 1 | 2 | 2 | 2 |

---

## 2. Guide d'entretien par rôle

### Structure commune (45-60 min)

1. **Introduction** (5 min) — Présentation MS Conseil, contexte F2F
2. **Parcours candidat** (10 min) — Background, motivations
3. **Questions techniques** (25 min) — Voir ci-dessous par rôle
4. **Mise en situation** (10 min) — Cas pratique court
5. **Questions du candidat** (5-10 min)

---

### Software Developer Full-Stack — Questions techniques

**TypeScript / Next.js (10 min)**

1. « Notre API utilise `tenantWhere(user)` pour injecter un filtre organisation dans chaque requête Prisma. Quels risques voyez-vous avec cette approche ? Comment la rendre infaillible ? »
   - Attendu : oubli d'appel, middleware global, tests systématiques, typing strict

2. « Nous avons 33 API routes dans le App Router Next.js. Comment structureriez-vous la validation (Zod), la gestion d'erreurs, et le rate limiting de manière DRY ? »
   - Attendu : middleware/wrapper, composition, types utilitaires

3. « Un composant React affiche un tableau de 10 000 adhésions avec filtrage temps réel. Comment gérez-vous la performance ? »
   - Attendu : virtualisation, pagination serveur, debounce, useMemo, Server Components

**Prisma / Data (5 min)**

4. « Nous migrons de SQLite (dev) à PostgreSQL (prod). Quels pièges anticipez-vous ? »
   - Attendu : types (DateTime), concurrence, transactions, performance

**Tests (5 min)**

5. « Nos 138 tests sont majoritairement unitaires. Que ajouteriez-vous pour augmenter la confiance ? »
   - Attendu : intégration API, E2E (Playwright), contract testing

**Architecture (5 min)**

6. « Comment implémenteriez-vous l'API publique OpenAPI 3.1 prévue en v2, en réutilisant les schemas Zod existants ? »
   - Attendu : zod-to-openapi, génération automatique, versioning

**Mise en situation :**
> « Un partenaire signale que ses adhésions n'apparaissent pas dans le portail client. Le bug n'est pas reproductible localement. Comment investiguez-vous ? »

---

### DevOps / SRE — Questions techniques

1. « Notre CI (GitHub Actions) fait lint → test (sharded ×2) → build → deploy. Le build dure <15s mais le pipeline total ~4 min. Comment optimiser ? »
   - Attendu : cache npm/prisma, parallel jobs, conditional builds

2. « Le Dockerfile utilise un multi-stage build avec `node:22-alpine`. Quels problèmes potentiels pour un app Next.js avec Prisma ? »
   - Attendu : native binaries, openssl, alpine gotchas, standalone output

3. « Nous utilisons Upstash Redis pour le rate limiting. Comment monitoreriez-vous la santé de ce service externe et son impact sur la latence ? »
   - Attendu : health checks, fallback graceful, metrics latence, circuit breaker

4. « Les déploiements production sont actuellement des placeholders. Décrivez votre stratégie pour un zero-downtime deploy sur Vercel + PostgreSQL migrations. »
   - Attendu : backward-compatible migrations, preview → promote, health checks

5. « Un cron job (`attrition`, `daily-emails`) échoue silencieusement. Comment implémentez-vous la détection et l'alerte ? »
   - Attendu : dead man's switch, structured logging, alerting

**Mise en situation :**
> « Vendredi 18h : l'app est down. Vous êtes seul. L'erreur est `ECONNREFUSED` sur la BDD. Walk me through your process. »

---

### Security Engineer — Questions techniques

1. « Nos JWT ont une expiration de 8h, stockés en cookie httpOnly/Secure/SameSite=Strict. Identifiez les faiblesses et proposez des améliorations. »
   - Attendu : pas de refresh token, pas de revocation, durée longue, session fixation

2. « L'isolation multi-tenant repose sur `tenantWhere()` ajouté par les développeurs à chaque requête. Comment auditez-vous que rien ne passe à travers ? »
   - Attendu : tests d'intrusion cross-tenant, middleware enforcé, grep/lint rules, fuzzing

3. « Nous stockons des IBANs. Quelles sont vos obligations PCI DSS et comment sécurisez-vous le stockage ? »
   - Attendu : chiffrement at-rest, tokenization, accès restreint, audit logs, scope PCI

4. « Le npm audit CI est en `continue-on-error: true`. Votre réaction ? »
   - Attendu : risque accepté documenté ou fix, snyk/dependabot, politique de SLA vulnérabilités

5. « Comment testez-vous la sécurité d'un webhook Stripe en production ? »
   - Attendu : timing-safe comparison (déjà fait), replay attacks, IP whitelisting, payload validation

**Mise en situation :**
> « Un chercheur vous signale via un responsible disclosure qu'il peut accéder aux adhésions d'un autre tenant via manipulation de l'ID organisation dans l'URL. Actions immédiates ? »

---

### AI/ML Specialist — Questions techniques

1. « Notre Quality Engine actuel utilise un scoring heuristique (0-100) basé sur des règles. Comment le transformez-vous en modèle ML avec les données disponibles (adhésion, campagne, recruteur, âge, montant, canal) ? »
   - Attendu : feature engineering, survival analysis vs classification, XGBoost, calibration

2. « Nous avons 6 mois de données (3750 adhésions/mois). Le taux d'attrition est notre target. Quels problèmes de data quality anticipez-vous ? »
   - Attendu : censoring (pas assez de recul), class imbalance, data leakage, saisonnalité

3. « Comment déployez-vous un modèle XGBoost dans un environnement Next.js API route (Node.js) ? »
   - Attendu : ONNX runtime, microservice Python, pre-computed scores, API séparée

4. « Le benchmark réseau anonymisé doit comparer les partenaires sans révéler leurs données individuelles. Approche ? »
   - Attendu : differential privacy, agrégation, k-anonymity, percentiles

5. « Comment mesurez-vous la performance d'un modèle de churn en production quand le ground truth arrive avec 3-12 mois de délai ? »
   - Attendu : early indicators, proxy metrics, monitoring de drift, rétro-validation

**Mise en situation :**
> « Le modèle prédit un churn de 60% pour le top recruteur d'un partenaire clé. Le partenaire conteste. Comment gérez-vous ? »

---

### Engineering Manager — Questions

1. « L'équipe passe de 2 à 6 personnes en 6 mois. Comment structurez-vous les process sans ralentir la vélocité ? »
   - Attendu : introduction progressive, ceremonies légères, squads, autonomie

2. « Le fondateur/CTO code 80% du temps. Comment facilitez-vous sa transition vers un rôle plus stratégique ? »
   - Attendu : délégation progressive, pair coding pour transfert, documentation, confiance

3. « Un développeur senior est en désaccord avec l'architecture choisie (monolithe Next.js vs microservices). Comment arbitrez-vous ? »
   - Attendu : ADR, critères objectifs, time-boxing, test de la proposition, décision réversible

4. « La roadmap 18 mois contient 8 features majeures v2. Le CPO veut tout. Comment priorisez-vous avec des ressources limitées ? »
   - Attendu : RICE/ICE scoring, impact business, dépendances techniques, quick wins

5. « Comment mesurez-vous la productivité de l'équipe sans tomber dans des métriques toxiques (lignes de code, tickets fermés) ? »
   - Attendu : DORA metrics, throughput, cycle time, qualité, satisfaction

**Mise en situation :**
> « Deux développeurs sont en conflit sur l'approche technique d'une feature critique. Deadline dans 2 semaines. Actions ? »

---

## 3. Scorecard d'évaluation (template)

| Critère | Poids | Score (1-5) | Pondéré |
|---------|-------|-------------|---------|
| Compétences techniques clés | 30% | | |
| Expérience contexte similaire (SaaS/startup) | 20% | | |
| Problem solving (mise en situation) | 20% | | |
| Communication & collaboration | 15% | | |
| Fit culturel (startup, autonomie) | 10% | | |
| Motivation pour le projet/secteur | 5% | | |
| **TOTAL** | **100%** | | **/5** |

**Seuil de recrutement :** ≥ 3.5/5 pondéré
**Red flags :** Score < 2 sur n'importe quel critère à 20%+

---

## 4. Canaux de recrutement recommandés

| Canal | Rôles ciblés | Coût | Efficacité |
|-------|-------------|------|------------|
| LinkedIn (direct sourcing) | Tous | Gratuit → 200€/mois premium | ★★★★ |
| Welcome to the Jungle | Dev, DevOps | 400-800€/annonce | ★★★★ (FR) |
| GitHub Jobs / HN Who's hiring | Dev, DevOps | Gratuit | ★★★ |
| Stack Overflow | Dev, Security | 500-2000€ | ★★★ |
| Malt / Comet | Security, AI (freelance) | Commission 10-15% | ★★★★ |
| Cooptation (prime 2000€) | Tous | Variable | ★★★★★ |
| École 42 / EPITECH (stages) | Dev junior | Gratuit | ★★★ |
| Meetups Paris (TypeScript, Node.js) | Dev | Gratuit | ★★★ |
| Conferences (DevFest, Devoxx) | Senior profiles | 500-1500€ sponsor | ★★ |

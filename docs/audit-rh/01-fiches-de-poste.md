# Fiches de Poste — MS Conseil / F2F Manager

> Date d'audit : 6 juillet 2026
> Contexte : Startup SaaS B2B — Vertical Field Fundraising
> Stack : Next.js 16 / TypeScript / Prisma / PostgreSQL / Vercel / Docker

---

## 1. DevOps Engineer

**Mission :** Garantir la fiabilité, la scalabilité et l'automatisation de l'infrastructure F2F Manager.

**Responsabilités :**
- Administrer et optimiser les pipelines CI/CD (GitHub Actions existant)
- Gérer l'infrastructure cloud (Vercel production + Docker on-premise pour clients grands comptes)
- Configurer et surveiller les environnements (staging, production)
- Mettre en place l'observabilité (logs Pino existants → centralisation, alerting, APM)
- Automatiser les déploiements Prisma migrations en production
- Gérer les secrets et la rotation des clés (AUTH_SECRET, API keys Stripe/Brevo/Twilio)
- Implémenter le backup/restore (workflow backup.yml existant → tester, valider)
- Orchestrer le scaling horizontal quand multi-tenant externe arrive (Phase 4 roadmap)

**Compétences requises :**
- Docker, Kubernetes ou ECS pour orchestration
- GitHub Actions (CI existant, à compléter)
- Vercel / Node.js runtime
- PostgreSQL administration (migration SQLite → Postgres prod)
- Monitoring : Datadog, Grafana, ou Vercel Analytics
- IaC : Terraform ou Pulumi
- Sécurité opérationnelle : secrets management (Vault, AWS Secrets Manager)

**KPIs :**
- Uptime > 99.9%
- Temps de déploiement < 5 min
- MTTR (Mean Time To Recovery) < 30 min
- Zero downtime deployments
- Temps de build < 15s (déjà atteint)

**Séniorité recherchée :** Mid-Senior (3-5 ans)
**Salaire indicatif (FR) :** 50-65k€

---

## 2. Cloud Architect

**Mission :** Concevoir l'architecture cloud qui supportera la croissance de 1 à 25+ partenaires et l'expansion internationale.

**Responsabilités :**
- Définir l'architecture cible multi-région (FR → EU → International)
- Concevoir la stratégie multi-tenant à grande échelle (isolation données, performance)
- Architecturer la haute disponibilité et le disaster recovery
- Définir la stratégie de données : PostgreSQL clustering, read replicas, caching (Redis/Upstash déjà en stack)
- Concevoir l'architecture réseau (CDN, edge computing, VPN clients)
- Planifier la conformité réglementaire cloud (RGPD, hébergement santé si applicable)
- Optimiser les coûts cloud et définir la stratégie FinOps
- Accompagner le passage d'un monolithe Next.js vers des microservices si nécessaire

**Compétences requises :**
- AWS / GCP / Azure — certification architecte solutions
- Design patterns : multi-tenancy, event-driven, CQRS
- PostgreSQL à grande échelle (partitioning, sharding)
- Redis / Upstash (déjà en stack pour rate limiting)
- Serverless vs containers — arbitrage selon charge
- Conformité RGPD / HDS
- Costing et capacity planning

**KPIs :**
- Coût infra / adhésion traitable
- Latence P95 < 200ms
- RTO < 1h, RPO < 5min
- Scalabilité prouvée (10x charge actuelle)

**Séniorité recherchée :** Senior (5-8 ans)
**Salaire indicatif (FR) :** 65-85k€

---

## 3. Software Developer (Full-Stack TypeScript)

**Mission :** Développer les features produit de F2F Manager en maintenant la qualité du code et la couverture de tests.

**Responsabilités :**
- Développer les nouvelles features (API publique OpenAPI, intégrations CRM, certification partenaires)
- Maintenir et étendre les 33 API routes et 31 pages existantes
- Écrire et maintenir les tests (138 existants, objectif couverture > 80%)
- Implémenter les composants UI accessibles (WCAG AA déjà vérifié)
- Intégrer les services tiers (Stripe, Brevo, Twilio)
- Participer aux code reviews et maintenir les conventions (commitlint, husky, prettier)
- Documenter les APIs (OpenAPI 3.1 prévu en v2)

**Compétences requises :**
- TypeScript 5 end-to-end (3+ ans)
- Next.js App Router (RSC, Server Actions, Route Handlers)
- Prisma ORM + SQL
- React 19 + Tailwind CSS
- Vitest / Testing Library
- Zod (validation existante)
- API REST design
- Git flow avec conventional commits

**KPIs :**
- Vélocité features livrées / sprint
- Couverture de tests > 80%
- 0 régression en production
- Temps de review < 24h

**Séniorité recherchée :** Mid (2-4 ans), 2-3 développeurs nécessaires à terme
**Salaire indicatif (FR) :** 42-55k€

---

## 4. System Administrator / SRE

**Mission :** Assurer la stabilité opérationnelle quotidienne, gérer les incidents et la performance.

**Responsabilités :**
- Monitoring 24/7 des services (app, BDD, services tiers)
- Gestion des incidents et post-mortems
- Administration PostgreSQL (backups, vacuum, index tuning, migrations)
- Gestion des certificats SSL, DNS, domaines
- Patch management et mises à jour sécurité
- Support N2/N3 pour les problèmes techniques des partenaires
- Gestion des accès et onboarding technique des nouveaux partenaires
- Automatisation des tâches récurrentes (cron existants : attrition, daily-emails, weekly-report, mission-reminders)

**Compétences requises :**
- Linux (Ubuntu/Alpine — containers existants)
- PostgreSQL administration avancée
- Docker / container runtime
- Réseau : DNS, TLS, reverse proxy, load balancing
- Scripting : Bash, Python ou TypeScript
- Monitoring : Prometheus, Grafana, PagerDuty
- ITIL ou équivalent pour gestion d'incidents

**KPIs :**
- SLA respecté (99.9% uptime)
- Temps de résolution incidents P1 < 1h
- Taux de patches critiques appliqués < 48h
- 0 perte de données

**Séniorité recherchée :** Mid (3-5 ans)
**Salaire indicatif (FR) :** 45-58k€

---

## 5. Security Engineer

**Mission :** Protéger les données sensibles (IBAN, données donateurs, données financières) et garantir la conformité réglementaire.

**Responsabilités :**
- Auditer et renforcer la sécurité applicative (OWASP Top 10)
- Gérer la conformité RGPD (registre des traitements existant dans docs/)
- Tester la sécurité : pentests, SAST, DAST
- Renforcer l'authentification (JWT existant → évoluer vers OAuth2/OIDC si besoin)
- Valider l'isolation multi-tenant (tenantWhere() existant — audit continu)
- Superviser le rate limiting (4 presets existants via Upstash)
- Implémenter la signature électronique eIDAS (roadmap v2)
- Gérer le cycle de vie des secrets et la rotation
- Répondre aux exigences de sécurité des associations clientes (Greenpeace, MdM...)
- Mettre en conformité PCI DSS pour le traitement des mandats SEPA

**Compétences requises :**
- Sécurité applicative web (3+ ans)
- RGPD / DPO adjoint
- Pentest (Burp Suite, OWASP ZAP)
- Cryptographie appliquée (JWT, bcrypt, HMAC — déjà en stack)
- Node.js security (prototype pollution, SSRF, injection)
- PCI DSS (mandats SEPA, données bancaires IBAN)
- Certification : CEH, OSCP, ou CISSP apprécié

**KPIs :**
- 0 fuite de données
- Conformité RGPD 100% (CNIL-ready)
- Pentests trimestriels sans critique non corrigée
- Temps de correction vulnérabilité critique < 24h

**Séniorité recherchée :** Mid-Senior (4-6 ans)
**Salaire indicatif (FR) :** 55-75k€

---

## 6. Network Engineer

**Mission :** Concevoir et sécuriser l'infrastructure réseau supportant les déploiements multi-tenant et l'accès terrain mobile.

**Responsabilités :**
- Architecturer le réseau cloud (VPC, subnets, security groups)
- Configurer les pare-feux applicatifs (WAF) et anti-DDoS
- Optimiser le CDN pour la PWA et les assets statiques
- Gérer les interconnexions avec les partenaires (API, VPN site-to-site si besoin)
- Assurer la performance réseau pour les équipes terrain (PWA offline-first, sync)
- Configurer le DNS et le load balancing multi-région
- Surveiller le trafic et détecter les anomalies

**Compétences requises :**
- Réseau cloud : AWS VPC, CloudFront / Vercel Edge
- WAF, DDoS mitigation (Cloudflare, AWS Shield)
- TLS/mTLS, certificate management
- DNS management (Route 53 ou Cloudflare)
- Monitoring réseau : flow logs, latence, packet loss
- WebSocket / SSE pour temps réel (si roadmap le prévoit)

**KPIs :**
- Latence réseau P95 < 100ms (France), < 300ms (international)
- 0 incident DDoS non mitigé
- Disponibilité DNS 100%
- Temps de propagation changement < 5min

**Séniorité recherchée :** Mid (3-5 ans)
**Salaire indicatif (FR) :** 48-62k€

**Note :** Ce rôle peut être combiné avec DevOps ou Cloud Architect en phase early-stage.

---

## 7. Engineering Manager

**Mission :** Structurer et piloter l'équipe technique pour livrer la roadmap produit dans les délais et avec la qualité attendue.

**Responsabilités :**
- Recruter et onboarder l'équipe technique (de 1 → 8-10 personnes)
- Définir les processus de développement (sprints, ceremonies, Definition of Done)
- Arbitrer les choix techniques avec le CTO / fondateur
- Gérer la roadmap technique vs roadmap produit (18 mois planifiés)
- Garantir la qualité : code reviews, tests, dette technique maîtrisée
- Piloter les KPIs engineering (vélocité, qualité, satisfaction équipe)
- Interface avec le business (associations, partenaires) sur les aspects techniques
- Gérer le budget engineering (recrutement, outils, infra)

**Compétences requises :**
- Background technique solide (5+ ans de dev, idéalement TypeScript/Node.js)
- Management d'équipe technique (3+ ans, 5-15 personnes)
- Méthodologies agiles (Scrum/Kanban)
- Capacity planning et roadmap management
- Communication stakeholders non-techniques
- Recrutement tech (entretiens, assessment)
- Connaissance SaaS B2B (métriques, delivery)

**KPIs :**
- Roadmap delivery > 80% on-time
- Rétention équipe > 90%
- eNPS > 40
- Temps to market features clés respecté
- Ratio dette technique < 20% du backlog

**Séniorité recherchée :** Senior (8+ ans dont 3+ en management)
**Salaire indicatif (FR) :** 70-90k€

---

## 8. AI/ML Specialist Developer

**Mission :** Développer le Quality Engine prédictif et les fonctionnalités d'intelligence artificielle de la plateforme.

**Responsabilités :**
- Faire évoluer le Quality Engine existant (scoring survie, risque) vers du ML avancé
- Implémenter XGBoost pour la prédiction d'attrition (+15% précision — objectif roadmap v2)
- Concevoir les pipelines de données pour l'entraînement des modèles
- Développer le benchmark réseau anonymisé (comparaison partenaires)
- Créer des recommandations automatiques (optimisation campagnes, affectation terrain)
- Intégrer les modèles dans l'API existante (Next.js API routes)
- Monitorer la performance des modèles en production (drift, accuracy)
- Potentiellement : NLP pour l'analyse des feedbacks donateurs

**Compétences requises :**
- Python (scikit-learn, XGBoost, pandas) + TypeScript pour l'intégration
- MLOps : MLflow, model versioning, A/B testing
- Statistiques : analyse de survie, modèles de churn
- Feature engineering sur données temporelles (adhésions, maintien)
- SQL avancé (PostgreSQL)
- API ML serving (FastAPI ou intégration Node.js via ONNX/TensorFlow.js)
- Connaissance business fundraising (attrition, taux de maintien, LTV donateur)

**KPIs :**
- Précision prédiction attrition > 85% (vs baseline actuelle)
- Temps d'inférence < 100ms
- Réduction churn partenaires grâce aux recommandations
- Modèles en production < 2 mois après prototypage

**Séniorité recherchée :** Mid-Senior (3-5 ans ML + 2 ans prod)
**Salaire indicatif (FR) :** 55-75k€

---

## 9. Business Decision Maker / CPO (Chief Product Officer)

**Mission :** Définir la stratégie produit, prioriser la roadmap et maximiser la valeur pour toutes les parties prenantes.

**Responsabilités :**
- Définir et prioriser la roadmap produit (arbitrage entre les besoins associations, partenaires, terrain)
- Valider les spécifications fonctionnelles
- Conduire la discovery : interviews utilisateurs, analyse concurrentielle (COMPETITIVE-ANALYSIS.md existant)
- Piloter le modèle économique (260€/adhésion, SaaS 199-1499€/mois, addons)
- Suivre les métriques business (ARR, MRR, LTV/CAC, churn)
- Définir la stratégie de pricing et les paliers (3 plans, 5 addons existants)
- Piloter les réponses aux appels d'offres (Greenpeace, MdM — déjà réalisées)
- Définir la stratégie internationale (multi-langue, multi-pays)
- Représenter le produit auprès des investisseurs

**Compétences requises :**
- Expérience produit SaaS B2B (5+ ans)
- Connaissance du secteur associatif / fundraising (fort plus)
- Data-driven decision making
- Pricing strategy et revenue modeling
- User research et product discovery
- Outils : Notion, Linear, Figma (pour specs)
- Communication investisseurs et pitch

**KPIs :**
- ARR growth (objectif 224k€ an 3 SaaS seul)
- NPS > 50
- Adoption features clés > 70%
- Win rate appels d'offres > 50%
- Time to value nouveaux partenaires < 30 jours

**Séniorité recherchée :** Senior (7+ ans produit, idéalement CPO/VP Product)
**Salaire indicatif (FR) :** 75-100k€ (ou co-fondateur)

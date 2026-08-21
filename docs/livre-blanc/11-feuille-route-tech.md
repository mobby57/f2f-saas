# Partie 11 — Feuille de route technologique

---

## 11.1 Vision technologique à 3 ans

La technologie est le levier principal de MS Conseil. Sans elle, le réseau ne serait qu'un intermédiaire commercial. Avec elle, il devient une **infrastructure de confiance à effet de réseau** : chaque partenaire supplémentaire enrichit les données, améliore les algorithmes et renforce la valeur pour tous.

### Principes directeurs technologiques

1. **Build for scale, deploy for today.** L'architecture supporte 100× le volume actuel, mais le déploiement reste simple et maîtrisé.
2. **API-first.** Tout ce que fait le logiciel est accessible par API. L'interface est un client parmi d'autres.
3. **Data is the moat.** La donnée agrégée du réseau est l'actif stratégique. Chaque fonctionnalité est pensée pour enrichir et exploiter cette donnée.
4. **Security by design.** La sécurité n'est pas une couche ajoutée : elle est intégrée à chaque décision architecturale.
5. **Pragmatisme.** On choisit la bonne technologie pour le bon problème, pas la plus récente ou la plus à la mode.

---

## 11.2 Roadmap par horizon

### Horizon 1 — Consolidation (0-6 mois)

**Objectif :** Solidifier les fondations pour supporter la croissance.

| Chantier | Livrable | Priorité |
|----------|----------|----------|
| Tests et couverture | Passer de 64 à 150+ tests, couverture > 80 % | Critique |
| Migration PostgreSQL prod | Environnement de production sur PostgreSQL managé | Critique |
| CI/CD renforcé | Pipeline complet : lint → test → build → deploy → smoke | Haute |
| Monitoring et alerting | APM (Application Performance Monitoring), alertes Slack/email | Haute |
| Documentation API | OpenAPI 3.1 auto-générée depuis le code | Moyenne |
| Backup et disaster recovery | Backup automatique quotidien, procédure de restauration testée | Critique |
| Audit sécurité | Pentest externe, correction des findings | Haute |

### Horizon 2 — Enrichissement (6-12 mois)

**Objectif :** Différenciation produit et préparation de l'internationalisation.

| Chantier | Livrable | Priorité |
|----------|----------|----------|
| App mobile terrain | Application React Native (iOS + Android) pour les recruteurs | Haute |
| IA prédictive v2 | Modèle XGBoost pour la prédiction d'attrition | Haute |
| Multi-langue (i18n) | Interface en FR + EN, architecture extensible | Haute |
| Signature électronique | Intégration d'un prestataire de signature qualifiée (eIDAS) | Moyenne |
| Intégrations CRM | Connecteurs Salesforce et HubSpot bidirectionnels | Moyenne |
| API publique v1 | Endpoints REST documentés pour intégrations tierces | Moyenne |
| Géolocalisation avancée | Heatmaps de performance, recommandation de zones | Moyenne |
| Notifications push | Alertes temps réel terrain (mobile) | Basse |

### Horizon 3 — Plateforme (12-24 mois)

**Objectif :** Devenir une plateforme extensible et ouvrir l'écosystème.

| Chantier | Livrable | Priorité |
|----------|----------|----------|
| SDK partenaires | Kit de développement pour intégrations custom | Haute |
| Marketplace modules | Store de modules additionnels (propres + tiers) | Moyenne |
| White-label complet | Déploiement personnalisé par marque partenaire | Moyenne |
| BI et data warehouse | Entrepôt de données analytique, requêtes ad-hoc | Haute |
| NLP et analyse de sentiment | Analyse des retours donateurs, détection de signaux faibles | Basse |
| Digital twin réseau | Simulation de scénarios stratégiques (ajout de partenaires, modification de règles) | Basse |
| Multi-devises | Support natif EUR, GBP, CHF, USD | Haute (si international) |
| Conformité multi-pays | Configuration réglementaire paramétrable par pays | Haute (si international) |

---

## 11.3 Architecture cible

### Architecture actuelle (monolithe modulaire)

```
┌─────────────────────────────────────────────────┐
│  Next.js Application (App Router)               │
│                                                 │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐     │
│  │ API      │  │ Pages    │  │ Cron     │     │
│  │ Routes   │  │ (SSR)    │  │ Jobs     │     │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘     │
│       │              │              │           │
│  ┌────▼──────────────▼──────────────▼─────┐    │
│  │  Business Logic Layer (src/lib)        │    │
│  │  • Auth      • Quality Engine          │    │
│  │  • Tenant    • Pricing                 │    │
│  │  • Billing   • Onboarding             │    │
│  │  • Email     • Simulation             │    │
│  └────────────────────┬───────────────────┘    │
│                       │                         │
│  ┌────────────────────▼───────────────────┐    │
│  │  Prisma ORM                            │    │
│  └────────────────────┬───────────────────┘    │
└───────────────────────┼─────────────────────────┘
                        │
                        ▼
              ┌──────────────────┐
              │  PostgreSQL      │
              └──────────────────┘
```

### Architecture cible (microservices sélectifs)

À terme, certains modules à forte charge ou nécessitant une scalabilité indépendante seront extraits :

```
┌─────────────────────────────────────────────────────────────────┐
│  API Gateway (rate limiting, auth, routing)                     │
└────┬──────────┬──────────────┬─────────────┬──────────────────┘
     │          │              │             │
     ▼          ▼              ▼             ▼
┌─────────┐ ┌─────────┐ ┌──────────┐ ┌───────────────┐
│ Core    │ │ Quality │ │ Billing  │ │ Notifications │
│ App     │ │ Engine  │ │ Service  │ │ Service       │
│(Next.js)│ │(Python) │ │          │ │(email+sms)    │
└────┬────┘ └────┬────┘ └────┬─────┘ └──────┬────────┘
     │           │           │               │
     ▼           ▼           ▼               ▼
┌──────────────────────────────────────────────────────┐
│  Message Queue (events)                              │
└──────────────────────────────────────────────────────┘
     │           │           │               │
     ▼           ▼           ▼               ▼
┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────────┐
│ Postgres│ │ ML      │ │ Postgres│ │ Redis       │
│ (main)  │ │ Models  │ │ (billing│ │ (cache+     │
│         │ │ Store   │ │  ledger)│ │  sessions)  │
└─────────┘ └─────────┘ └─────────┘ └─────────────┘
```

**Important :** Cette architecture cible n'est pas un objectif immédiat. La migration vers des microservices ne se fera que lorsque le monolithe atteindra ses limites mesurables (latence, couplage bloquant, équipe > 10 développeurs). Éviter le micro-services prématuré.

---

## 11.4 Sécurité — Feuille de route

### Mesures actuelles (implémentées)

- ✅ JWT HS256 + expiration 8h
- ✅ bcrypt cost 12
- ✅ Rate limiting (10 auth/min, 100 API/min)
- ✅ Cookies httpOnly, Secure, SameSite
- ✅ Validation Zod sur tous les inputs
- ✅ Isolation multi-tenant systématique
- ✅ Pas de secrets dans le code (env-based)

### Améliorations planifiées

| Mesure | Horizon | Impact |
|--------|---------|--------|
| Rotation des secrets JWT | H1 | Réduction de la fenêtre en cas de compromission |
| MFA (authentification multi-facteur) | H1 | Protection contre le phishing |
| WAF (Web Application Firewall) | H1 | Protection contre les attaques connues |
| Chiffrement at-rest (colonne) | H1 | Protection des données sensibles (IBAN, emails) |
| Logging des accès données sensibles | H1 | Traçabilité RGPD |
| SOC 2 Type II (préparation) | H2 | Certification pour les grands comptes |
| Pentest récurrent (trimestriel) | H2 | Détection continue des vulnérabilités |
| Bug bounty program | H3 | Élargissement de la surface de test |
| Zero-trust architecture | H3 | Sécurité en profondeur |
| Certification ISO 27001 | H3 | Standard international de sécurité |

### Politique de gestion des vulnérabilités

| Gravité | Délai de correction | Communication |
|---------|--------------------:|---------------|
| Critique (CVSS ≥ 9) | 24h | Notification immédiate aux parties prenantes |
| Haute (CVSS 7-8.9) | 7 jours | Notification dans le rapport mensuel |
| Moyenne (CVSS 4-6.9) | 30 jours | Correction dans la prochaine release |
| Basse (CVSS < 4) | 90 jours | Backlog, correction opportuniste |

---

## 11.5 API et interopérabilité

### Stratégie API

| Phase | Périmètre | Audience |
|-------|-----------|----------|
| V0 (actuelle) | API interne (36 routes) | Application F2F Manager uniquement |
| V1 (H2) | API publique read | Associations (consultation résultats, KPIs) |
| V2 (H3) | API publique read/write | Partenaires techniques, intégrations CRM |
| V3 (H3+) | API plateforme | Développeurs tiers (marketplace) |

### Standards API

- **Format :** REST (JSON) pour la V1-V2, évaluation GraphQL pour la V3.
- **Documentation :** OpenAPI 3.1, Swagger UI, exemples interactifs.
- **Authentification :** OAuth 2.0 (client credentials pour les intégrations M2M).
- **Versioning :** URL-based (/v1/, /v2/) avec sunset policy (12 mois de support après nouvelle version).
- **Rate limiting :** Par clé API, quotas selon le plan.
- **Webhooks :** Notifications en push pour les événements clés (nouvelle adhésion, changement de statut, alerte qualité).

### Intégrations prioritaires

| Système | Type | Direction | Horizon |
|---------|------|-----------|---------|
| Salesforce | CRM | Bidirectionnel | H2 |
| HubSpot | CRM | Bidirectionnel | H2 |
| iRaiser | CRM associatif | Export → Import | H1 (fait) |
| Stripe/GoCardless | Paiement | Webhook entrant | H1 |
| Brevo (Sendinblue) | Email | Sortant | H1 (fait) |
| Twilio | SMS | Sortant | H1 (fait) |
| Pennylane / QuickBooks | Comptabilité | Export | H2 |
| Slack / Teams | Communication | Notifications | H2 |
| Power BI / Tableau | BI | Connecteur lecture | H3 |

---

## 11.6 Infrastructure et déploiement

### Environnements

| Environnement | Usage | Infrastructure |
|---------------|-------|---------------|
| Local (dev) | Développement | SQLite + Next.js dev server |
| Staging | Tests d'intégration, recette | PostgreSQL managé, déploiement automatique |
| Production | Opérations réelles | PostgreSQL HA, CDN, monitoring complet |
| DR (Disaster Recovery) | Reprise d'activité | Région secondaire, réplication async |

### Stack d'infrastructure cible

| Couche | Technologie | Justification |
|--------|-------------|---------------|
| Compute | Docker + orchestrateur (ECS/K8s) ou Vercel | Scalabilité, reproductibilité |
| Base de données | PostgreSQL managé (RDS/Supabase/Neon) | Fiabilité, backup automatique |
| Cache | Redis | Sessions, rate limiting, cache de requêtes |
| CDN | Cloudflare / Vercel Edge | Performance globale, protection DDoS |
| Stockage objet | S3 / R2 | PDF factures, exports, backups |
| Queue | SQS / BullMQ | Tâches asynchrones (emails, cron, ML) |
| Monitoring | Datadog / Grafana | APM, logs, alertes |
| CI/CD | GitHub Actions | Build, test, deploy automatisé |

### Objectifs d'infrastructure

| Métrique | Cible court terme | Cible long terme |
|----------|-------------------|-----------------|
| Disponibilité | 99,5 % | 99,9 % |
| RPO (Recovery Point Objective) | 1h | 5 min |
| RTO (Recovery Time Objective) | 4h | 30 min |
| Temps de déploiement | < 5 min | < 2 min |
| Rollback | < 1 min | < 30 sec |

---

## 11.7 Données et analytique

### Stratégie data

La donnée est l'actif stratégique de MS Conseil. La stratégie data vise à :

1. **Collecter** — Chaque interaction terrain génère de la donnée structurée.
2. **Fiabiliser** — Validation à l'entrée, détection d'anomalies, nettoyage automatique.
3. **Enrichir** — Croisement de sources, calcul d'indicateurs dérivés, scoring.
4. **Exploiter** — Tableaux de bord, alertes, prédictions, recommandations.
5. **Protéger** — Accès contrôlé, anonymisation pour l'analytique, conformité RGPD.

### Architecture data (cible)

```
Sources               Ingestion          Stockage          Exploitation
────────              ─────────          ────────          ────────────
App (Prisma)    ──►  ETL/CDC     ──►   Data Warehouse ──► BI / Dashboards
API externes    ──►  Streaming   ──►   (PostgreSQL     ──► ML Models
Webhooks        ──►  Batch       ──►    analytics)     ──► Reporting auto
Imports CSV     ──►                                    ──► API analytics
```

### Gouvernance des données

| Principe | Application |
|----------|-------------|
| Data ownership | Chaque donnée a un propriétaire identifié |
| Data quality | Score de qualité par dataset, alertes si dégradation |
| Data catalog | Dictionnaire des données maintenu à jour |
| Data lineage | Traçabilité de l'origine à l'exploitation |
| Data retention | Politique de rétention par catégorie de données |

---

## 11.8 Innovation et veille technologique

### Domaines de veille active

| Domaine | Opportunités pour MS Conseil |
|---------|------------------------------|
| IA générative | Génération de rapports, chatbot support, aide à la rédaction |
| Computer Vision | Vérification de documents, OCR signatures |
| Edge computing | Fonctionnalités offline avancées sur mobile |
| Blockchain | Certification de données qualité (preuve d'intégrité) — à évaluer |
| Low-code/No-code | Configuration de workflows par les utilisateurs |
| Voice AI | Analyse des appels de bienvenue, coaching vocal |

### Processus d'innovation

1. **Veille** — Chaque membre de l'équipe technique consacre 10 % de son temps à la veille.
2. **POC** — Les idées prometteuses font l'objet d'un proof of concept (budget temps : 1 semaine max).
3. **Évaluation** — Le POC est évalué sur : valeur utilisateur, faisabilité, coût, risque.
4. **Intégration** — Si validé, le POC est priorisé dans la roadmap standard.
5. **Capitalisation** — Les apprentissages (y compris les échecs) sont documentés.

---

## 11.9 Équipe technique (structure cible)

### Phase 1 (0-12 mois) — Fondation

| Rôle | ETP | Responsabilité |
|------|-----|----------------|
| CTO / Lead Dev | 1 | Architecture, développement core, décisions techniques |
| Fullstack Dev | 1-2 | Features, API, UI |
| DevOps / SRE (partiel) | 0,5 | Infrastructure, CI/CD, monitoring |

### Phase 2 (12-24 mois) — Structuration

| Rôle | ETP | Responsabilité |
|------|-----|----------------|
| CTO | 1 | Vision technique, architecture, management |
| Backend Dev | 2 | API, services, intégrations |
| Frontend Dev | 1 | UI/UX, mobile |
| Data / ML Engineer | 1 | Modèles IA, data pipeline |
| DevOps / SRE | 1 | Infrastructure, sécurité, performance |
| QA Engineer | 0,5 | Tests automatisés, recette |

### Phase 3 (24+ mois) — Spécialisation

Ajout progressif de : Product Manager, Designer UX, Security Engineer, Data Analyst selon les besoins et la croissance.

---

## 11.10 Budget technologique indicatif

| Poste | An 1 | An 2 | An 3 |
|-------|-----:|-----:|-----:|
| Infrastructure cloud | 500 €/mois | 1 500 €/mois | 4 000 €/mois |
| Services tiers (Brevo, Twilio, etc.) | 200 €/mois | 800 €/mois | 2 000 €/mois |
| Licences (outils dev, monitoring) | 300 €/mois | 800 €/mois | 1 500 €/mois |
| Sécurité (pentest, certifications) | 5 000 €/an | 15 000 €/an | 30 000 €/an |
| **Total hors masse salariale** | **~17 000 €/an** | **~52 000 €/an** | **~120 000 €/an** |

*Note : La masse salariale technique représente le poste principal (150-400 k€/an selon la phase) mais n'est pas détaillée ici car elle relève du budget général.*

---

*Fin de la Partie 11 — Feuille de route technologique*

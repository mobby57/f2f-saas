# Priorité de Recrutement — Analyse & Recommandations

> Basé sur l'état actuel du projet F2F Manager (juillet 2026)
> Hypothèse : 1 fondateur technique, budget limité, premiers clients en cours (AO Greenpeace, MdM)

---

## Analyse de la situation actuelle

### Ce qui est déjà construit et fonctionne
- ✅ MVP complet (33 API, 31 pages, 138 tests, 0 erreur TS)
- ✅ CI/CD basique (GitHub Actions avec lint, test, build, security audit)
- ✅ Docker prêt
- ✅ Multi-tenancy et RBAC fonctionnels
- ✅ Sécurité de base (JWT, rate limiting, headers, isolation)
- ✅ Quality Engine v1 (scoring heuristique)

### Ce qui manque (gaps critiques)
- ❌ Déploiement production réel (placeholders dans CI/CD)
- ❌ Monitoring et observabilité en production
- ❌ Scalabilité multi-tenant externe (roadmap Phase 4)
- ❌ ML/prédiction avancée (QualityEngine v2)
- ❌ App mobile native
- ❌ API publique documentée
- ❌ Tests E2E et performance
- ❌ Conformité PCI DSS formelle
- ❌ Équipe pour absorber la croissance

### Contraintes business
- Premiers contrats imminents (réponses AO)
- Budget limité (pre-revenue ou early revenue)
- Besoin de livrer rapidement pour crédibilité
- Données sensibles (IBAN, donateurs) → sécurité non négociable

---

## Ordre de recrutement recommandé

### 🥇 Priorité 1 — IMMÉDIAT (Mois 1-3)

#### Recrue #1 : Software Developer Full-Stack Senior

**Pourquoi en premier :**
- Le produit fonctionne mais doit évoluer rapidement (appels d'offres gagnés → fonctionnalités à livrer)
- Le fondateur est le goulot d'étranglement sur tout le code
- Permet de paralléliser le développement et accélérer la vélocité x2
- Le plus facile à recruter et le ROI le plus immédiat

**Profil recherché :**
- 3-5 ans TypeScript/Next.js
- Autonome, capable de prendre la responsabilité de features complètes
- Sensibilité DevOps (peut déployer, debugger en prod)
- Potentiel Lead Dev / futur CTO si le fondateur migre vers le business

**Coût :** 45-55k€ / an
**Impact :** Vélocité développement x2, libère le fondateur pour business

---

#### Recrue #2 : DevOps / SRE hybride

**Pourquoi en deuxième :**
- Le CI/CD existe mais les déploiements production sont des placeholders
- Impossible de servir des clients réels sans infra prod robuste
- Monitoring inexistant = aveugle sur les problèmes
- Le passage SQLite → PostgreSQL prod nécessite un ops compétent
- Sécurité opérationnelle (secrets, backups) critique pour la confiance client

**Profil recherché :**
- 3-5 ans DevOps, idéalement avec expérience Node.js/Vercel
- Docker + GitHub Actions (déjà en place)
- PostgreSQL administration
- Touche à la sécurité (secrets management, monitoring)
- Comfortable avec du scripting TypeScript (cohérence stack)

**Coût :** 50-60k€ / an
**Impact :** Production opérationnelle, confiance client, SLA tenable

---

### 🥈 Priorité 2 — COURT TERME (Mois 4-6)

#### Recrue #3 : Security Engineer (mi-temps ou consultant)

**Pourquoi :**
- Les premiers clients (grandes associations : Greenpeace, MdM) exigeront des garanties sécurité
- Données IBAN / SEPA = obligations PCI DSS
- RGPD formalisé nécessaire (registre existe mais pas audité)
- Pentest initial indispensable avant mise en production client

**Format recommandé :**
- Consultant 2-3j/semaine ou freelance spécialisé
- Audit initial (1-2 semaines) + accompagnement continu
- Internalisation en Phase 2 si le volume justifie

**Coût :** 800-1200€/jour en consulting, ou 30-40k€/an en mi-temps
**Impact :** Conformité, confiance clients, protection des données

---

#### Recrue #4 : Deuxième Software Developer

**Pourquoi :**
- La roadmap est ambitieuse (API publique, intégrations CRM, certification, multi-langue)
- 2 devs ne suffiront pas pour la Phase 2 (Mois 7-12)
- Spécialisation possible : un back, un front+PWA

**Profil recherché :**
- Mid (2-4 ans), TypeScript/React
- Spécialisation complémentaire au premier dev
- Focus front-end/PWA OU intégrations/API serait idéal

**Coût :** 42-50k€ / an
**Impact :** Capacité à tenir la roadmap Phase 2

---

### 🥉 Priorité 3 — MOYEN TERME (Mois 7-12)

#### Recrue #5 : AI/ML Specialist

**Pourquoi à ce moment :**
- Le Quality Engine v1 (heuristique) suffit pour les premiers mois
- Les données d'adhésions réelles seront nécessaires pour entraîner un vrai modèle
- XGBoost / prédiction d'attrition = différenciation produit majeure
- Nécessite 6+ mois de données en production pour être pertinent

**Alternative Phase 1 :** Freelance data scientist pour le bootstrapping du modèle

**Coût :** 55-70k€ / an
**Impact :** Différenciation produit, +15% précision prédiction, benchmark réseau

---

#### Recrue #6 : Engineering Manager

**Pourquoi à ce moment :**
- À partir de 5-6 développeurs, le fondateur ne peut plus manager ET coder ET vendre
- Structurer les process avant que la dette organisationnelle ne s'accumule
- Libérer le CTO/fondateur pour l'architecture et la stratégie tech

**Coût :** 70-85k€ / an
**Impact :** Scaling équipe, vélocité maintenue, fondateur libéré

---

### 📅 Priorité 4 — LONG TERME (Mois 13-24)

| # | Rôle | Raison | Coût estimé |
|---|------|--------|-------------|
| 7 | Cloud Architect | Multi-région, scaling 25+ tenants | 65-80k€ |
| 8 | 3ème-4ème Développeur | Volume features v2 | 42-55k€ × 2 |
| 9 | Network Engineer | International, WAF, edge | 48-60k€ |
| 10 | CPO dédié (si fondateur ≠ CPO) | Scaling produit | 75-95k€ |

---

## Budget récapitulatif

| Phase | Mois | Nouvelles recrues | Coût cumulé annuel |
|-------|------|-------------------|--------------------|
| Prio 1 | M1-3 | Dev Senior + DevOps | 95-115k€ |
| Prio 2 | M4-6 | Security (mi-tps) + Dev 2 | 165-205k€ |
| Prio 3 | M7-12 | AI Specialist + Eng Manager | 290-360k€ |
| Prio 4 | M13-24 | Cloud Arch + Devs + Network | 490-620k€ |

---

## Matrice Urgence × Impact

```
            IMPACT ÉLEVÉ
                ▲
                │
    ┌───────────┼───────────┐
    │           │           │
    │  Security │ Dev Senior│  ← FAIRE MAINTENANT
    │ (consult.)│  DevOps   │
    │           │           │
    ├───────────┼───────────┤
    │           │           │
    │  Cloud    │ AI Spec.  │  ← PLANIFIER
    │ Architect │ Eng Mgr   │
    │           │           │
    │           │           │
    └───────────┼───────────┘
                │
   URGENCE ◄───┼───► URGENCE
   FAIBLE      │     ÉLEVÉE
                │
    ┌───────────┼───────────┐
    │           │           │
    │  Network  │  Dev 2    │  ← PEUT ATTENDRE
    │  CPO dédié│           │
    │           │           │
    └───────────┼───────────┘
                │
                ▼
            IMPACT MODÉRÉ
```

---

## Recommandation finale

**Action immédiate (cette semaine) :**
1. Publier l'offre **Software Developer Senior Full-Stack TypeScript/Next.js**
2. Publier l'offre **DevOps Engineer / SRE** (ou chercher en freelance si budget contraint)
3. Contacter 2-3 **consultants sécurité** pour un audit initial et accompagnement

**Ces 3 premiers recrutements permettront de :**
- Servir les premiers clients avec un SLA crédible
- Passer en production réelle (pas de placeholders)
- Répondre aux exigences sécurité des grandes associations
- Libérer le fondateur pour le commercial et le pilotage stratégique

**Signal de recrutement suivant :**
- Quand le pipeline commercial se remplit (>3 clients signés) → Dev #2
- Quand les données d'adhésion s'accumulent (>6 mois prod) → AI Specialist
- Quand l'équipe atteint 5+ → Engineering Manager

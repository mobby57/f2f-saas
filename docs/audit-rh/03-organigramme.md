# Organigramme MS Conseil — Structure Cible

> Progression de la structure de 1 personne (aujourd'hui) à l'équipe complète (an 2-3)

---

## Phase actuelle — Fondateur solo / 1-2 personnes

```
┌─────────────────────────────────────────┐
│           FONDATEUR / CEO               │
│        (tous les rôles confondus)       │
│                                         │
│  • Développement full-stack             │
│  • DevOps & infra                       │
│  • Sécurité                             │
│  • Business / Commercial                │
│  • Produit                              │
└─────────────────────────────────────────┘
```

---

## Phase 1 — Équipe fondatrice (Mois 1-6, 3-4 personnes)

```
                ┌─────────────────┐
                │   CEO/Fondateur │
                │   (CPO + Biz)   │
                └────────┬────────┘
                         │
         ┌───────────────┼───────────────┐
         ▼               ▼               ▼
┌─────────────┐  ┌─────────────┐  ┌─────────────┐
│  Lead Dev   │  │  DevOps /   │  │ Commercial  │
│ Full-Stack  │  │  Sécurité   │  │   (Biz)     │
│ (futur CTO) │  │  (hybride)  │  │             │
└─────────────┘  └─────────────┘  └─────────────┘
```

**Rôles combinés :**
- Le Lead Dev couvre : Software Development + début Architecture
- Le DevOps couvre : CI/CD + Sécurité basique + SysAdmin
- Le CEO couvre : CPO + Business Decision Maker + Engineering Manager

---

## Phase 2 — Croissance (Mois 7-12, 6-8 personnes)

```
                    ┌─────────────────┐
                    │       CEO       │
                    │  (Stratégie +   │
                    │   Fundraising)  │
                    └────────┬────────┘
                             │
              ┌──────────────┼──────────────┐
              ▼              ▼              ▼
     ┌─────────────┐  ┌──────────┐  ┌─────────────┐
     │     CTO     │  │   CPO    │  │    COO /    │
     │(Eng Manager │  │(Produit +│  │  Commercial │
     │ + Architect)│  │ Business)│  │             │
     └──────┬──────┘  └──────────┘  └─────────────┘
            │
   ┌────────┼────────┬───────────┐
   ▼        ▼        ▼           ▼
┌──────┐ ┌──────┐ ┌──────┐ ┌──────────┐
│Dev 1 │ │Dev 2 │ │DevOps│ │ Security │
│(Back)│ │(Front│ │+ SRE │ │ (mi-tps) │
│      │ │+PWA) │ │      │ │          │
└──────┘ └──────┘ └──────┘ └──────────┘
```

---

## Phase 3 — Structure cible (Mois 13-24, 10-14 personnes)

```
                         ┌─────────────────┐
                         │       CEO       │
                         │   MS Conseil    │
                         └────────┬────────┘
                                  │
           ┌──────────────────────┼──────────────────────┐
           ▼                      ▼                      ▼
  ┌─────────────────┐    ┌──────────────┐    ┌──────────────────┐
  │       CTO       │    │     CPO      │    │  Dir. Commercial │
  │ (Tech + Vision) │    │  (Produit)   │    │    (Revenue)     │
  └────────┬────────┘    └──────┬───────┘    └──────────────────┘
           │                    │
           │                    ├── Product Designer (UX)
           │                    └── Data Analyst
           │
  ┌────────┴─────────────────────────────────────┐
  │                                              │
  │  ┌─────────────────────────────────────┐     │
  │  │     Engineering Manager             │     │
  │  └──────────────┬──────────────────────┘     │
  │                 │                             │
  │    ┌────────────┼────────────┐               │
  │    ▼            ▼            ▼               │
  │ ┌──────┐   ┌──────┐   ┌──────────┐          │
  │ │Squad │   │Squad │   │Squad     │          │
  │ │Core  │   │Growth│   │Platform  │          │
  │ │(2dev)│   │(2dev)│   │(DevOps+  │          │
  │ │      │   │+AI)  │   │ SRE)     │          │
  │ └──────┘   └──────┘   └──────────┘          │
  │                                              │
  │  ┌─────────────────────────────────────┐     │
  │  │     Cloud Architect (transverse)    │     │
  │  └─────────────────────────────────────┘     │
  │                                              │
  │  ┌─────────────────────────────────────┐     │
  │  │     Security Engineer (transverse)  │     │
  │  └─────────────────────────────────────┘     │
  │                                              │
  └──────────────────────────────────────────────┘
```

### Squads détaillées

**Squad Core (Produit cœur)**
- 2 Software Developers full-stack
- Focus : adhésions, facturation, onboarding, portail client
- Owner : fonctionnalités quotidiennes des utilisateurs

**Squad Growth (Intelligence + Scale)**
- 1 Software Developer + 1 AI/ML Specialist
- Focus : Quality Engine ML, prédiction, benchmark, intégrations CRM
- Owner : différentiation produit, features avancées

**Squad Platform (Infra + Fiabilité)**
- 1 DevOps/SRE + 1 SysAdmin (ou 1 DevOps Senior qui couvre les deux)
- Focus : CI/CD, déploiement, monitoring, scaling, support partenaires
- Owner : uptime, performance, DX (developer experience)

**Transverses**
- Cloud Architect : consulte toutes les squads, définit les standards
- Security Engineer : audite, forme, valide — peut être mi-temps ou consultant au début

---

## Récapitulatif headcount par phase

| Phase | Timeline | Headcount tech | Headcount total | Budget annuel estimé |
|-------|----------|---------------|-----------------|---------------------|
| Actuelle | Maintenant | 1 | 1-2 | — |
| Phase 1 | M1-M6 | 2-3 | 3-4 | 180-220k€ |
| Phase 2 | M7-M12 | 5-6 | 7-8 | 380-450k€ |
| Phase 3 | M13-M24 | 8-10 | 12-14 | 650-850k€ |

---

## Postes externalisables (réduction coût Phase 1-2)

| Rôle | Internalisation recommandée | Alternative externe |
|------|----------------------------|---------------------|
| Cloud Architect | Phase 3 | Consultant senior (2-4j/mois) |
| Security Engineer | Phase 2-3 | Audit trimestriel + pentests externalisés |
| Network Engineer | Phase 3+ | Inclus dans le rôle DevOps/Cloud |
| AI Specialist | Phase 2 | Freelance spécialisé pour le bootstrap ML |
| SysAdmin | Phase 2 | Mutualisé avec DevOps en Phase 1 |

# F2F SaaS — Roadmap 12 mois

## Vision : De MVP vendable → Leader du secteur

---

## 🏁 PHASE 1 — MVP VENDABLE (Mois 1-3)

> Objectif : Premier client payant

### Sprint 1-2 (Semaines 1-4)

- [x] Schéma Prisma complet (Org, Team, Mission, Adhesion, Invoice)
- [x] Service facturation automatique (split 230/30)
- [x] Validation IBAN (mod97)
- [x] API adhésions (CRUD + stats recruteur)
- [x] API factures (génération + statut)
- [x] Cron attrition quotidien
- [ ] Migration SQLite → Turso (production)
- [ ] Seed data réaliste multi-org

### Sprint 3-4 (Semaines 5-8)

- [ ] UI formulaire adhésion terrain (mobile-first)
- [ ] Composant signature canvas
- [ ] Dashboard recruteur (perf du jour)
- [ ] Dashboard manager (équipe + alertes)
- [ ] Dashboard admin (finance + global)
- [ ] Navigation multi-rôle (layout conditionnel)

### Sprint 5-6 (Semaines 9-12)

- [ ] Gestion équipes (CRUD + affectation)
- [ ] Planning missions (calendrier + assignation)
- [ ] Check-in/check-out géolocalisé
- [ ] Génération PDF facture
- [ ] Onboarding first-run (création org + premier user)
- [ ] **DEPLOY V1 — premier client pilote**

---

## 📈 PHASE 2 — PRODUCT-MARKET FIT (Mois 4-6)

> Objectif : 5-10 clients, feedback loop

### Sprint 7-8

- [ ] Mode offline (Service Worker + IndexedDB)
- [ ] Sync queue (retry auto au retour réseau)
- [ ] Intégration email (Resend) : templates de base
- [ ] Email rappel mission J-1
- [ ] Email résumé quotidien manager

### Sprint 9-10

- [ ] Portail client ONG (dashboard read-only)
- [ ] Reporting hebdo automatique (email ONG)
- [ ] Export CSV/JSON adhésions
- [ ] Alertes qualité temps réel (conversion < seuil)
- [ ] Notifications in-app

### Sprint 11-12

- [ ] Multi-tenancy complète (isolation org + admin super)
- [ ] Onboarding self-service (inscription org + paiement)
- [ ] Intégration Stripe (abonnement SaaS)
- [ ] Page pricing publique
- [ ] **LANCEMENT COMMERCIAL**

---

## 🚀 PHASE 3 — SCALE (Mois 7-9)

> Objectif : 30+ clients, stabilité, features premium

### Sprint 13-14

- [ ] Analytics avancés (graphiques perf, tendances)
- [ ] Scoring recruteurs (classement + badges)
- [ ] Gamification (challenges, leaderboard)
- [ ] Export FEC (format comptable français)
- [ ] API webhook (événements adhésion/facture)

### Sprint 15-16

- [ ] Détection fraude basique (doublons, patterns)
- [ ] Audit trail complet (qui a fait quoi, quand)
- [ ] Export RGPD (données donateur pseudonymisées)
- [ ] Rôles personnalisés (permissions granulaires)
- [ ] SSO (Google / Microsoft)

### Sprint 17-18

- [ ] App mobile PWA (wrapper natif optionnel)
- [ ] Push notifications terrain
- [ ] Intégration CRM (Salesforce, HubSpot via API)
- [ ] Facturation multi-devises (UK expansion)
- [ ] **PRODUCT ENTERPRISE-READY**

---

## 🧠 PHASE 4 — INTELLIGENCE (Mois 10-12)

> Objectif : Features premium IA, positionnement leader

### Sprint 19-20

- [ ] Prédiction attrition (ML sur historique)
- [ ] Recommandation planning optimal (zones + horaires)
- [ ] Scoring comportemental donateur
- [ ] Dashboard IA (insights automatiques)

### Sprint 21-22

- [ ] Benchmark secteur (comparaison anonymisée entre agences)
- [ ] Optimisation automatique des équipes
- [ ] Rapports personnalisés (drag & drop)
- [ ] API publique documentée (pour intégrateurs)

### Sprint 23-24

- [ ] White-label (ONG en direct)
- [ ] Marketplace intégrations
- [ ] Préparation internationalisation (i18n, multi-pays)
- [ ] **PRÊT SERIES A**

---

## 📊 KPI par phase

| Phase         | Clients     | MRR                 | Feature coverage  |
| ------------- | ----------- | ------------------- | ----------------- |
| Phase 1 (M3)  | 1-2 pilotes | 0€ (pilote gratuit) | Core 80%          |
| Phase 2 (M6)  | 5-10        | 3 500-7 000€        | Core 100% + Email |
| Phase 3 (M9)  | 20-30       | 14 000-21 000€      | Enterprise ready  |
| Phase 4 (M12) | 40-50       | 28 000-40 000€      | IA + API          |

---

## 🛡️ Risques & mitigations

| Risque                 | Probabilité | Impact | Mitigation                               |
| ---------------------- | ----------- | ------ | ---------------------------------------- |
| Adoption lente         | Moyenne     | Haut   | Pilote gratuit 3 mois + onboarding dédié |
| Offline complexe       | Haute       | Moyen  | PWA progressive, sync simple d'abord     |
| Réglementation RGPD    | Moyenne     | Haut   | DPO externe + audit dès M4               |
| Concurrence CRM adapté | Faible      | Moyen  | Avantage vertical natif + UX terrain     |
| Scalabilité SQLite     | Moyenne     | Moyen  | Migration Turso/Postgres planifiée M1    |

---

## 🎯 Milestones décisionnels

- **M3** : Premier client utilise le produit en conditions réelles → GO/NO-GO
- **M6** : 5 clients payants → valider pricing + PMF
- **M9** : 20+ clients → décision levée de fonds
- **M12** : MRR > 30k€ → Series A

---

_Dernière mise à jour : Juin 2026_

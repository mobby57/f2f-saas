# Plan d'Automation — F2F Manager
## Senior Automation Engineer — Analyse & Roadmap

**Date :** 09/07/2026  
**Basé sur :** Livre Blanc MS Conseil (sections 4-9, 11), code en production, ROADMAP-18-MONTHS.md  
**Objectif :** Atteindre l'automation complète du réseau orchestré tel que décrit dans le Livre Blanc fondateur

---

## 1. État des lieux

### ✅ Déjà automatisé (opérationnel)
| Process | Mécanisme | Déclencheur |
|---------|-----------|-------------|
| Onboarding donateur | Séquence email/SMS 6 étapes | Adhésion créée |
| Notification contrat dispo | Broadcast réseau | Contrat → SIGNED |
| Notification attribution | Email Manager PME | Assignment créé |
| Alerte qualité quotidienne | Cron /api/cron/quality-alerts | Quotidien |
| Certification mensuelle | Cron /api/cron/certification | Mensuel |
| Facturation contrat | Cron /api/cron/contract-billing | Mensuel (1er du mois) |
| Accompagnement rappels | Cron /api/cron/accompaniment-reminders | Hebdomadaire |
| Quality Engine scoring | Calcul temps réel | Lecture dashboard |
| Matching intelligent | Algo scoring 5 critères | Manuel (admin) |
| Sync CRM (push) | Event-driven | Adhésion validée |
| Sync CRM (pull) | Webhook entrant | Event CRM |

### ❌ Manquant (promis dans le Livre Blanc mais pas implémenté)
| Process | Référence LB | Impact |
|---------|-------------|--------|
| Parcours donateur adaptatif (3 chemins selon risque) | §6.2 | Réduction attrition 15-20% |
| Early Warning System (tendance 4 semaines) | §8.6 | Détection décrochage avant certification |
| Attribution auto des campagnes (6 critères + rotation) | §8.5 | Supprime le travail manuel d'allocation |
| Bonus/malus progressif automatique | §4.3-4.4 | Lié à la facturation, motive les partenaires |
| Non-conformités & escalades 4 niveaux | §7 audit | Gestion des incidents structurée |
| Rapports automatiques multi-niveaux | §7.10 | Dashboard + PDF + email par niveau |

---

## 2. Architecture d'automation cible

```
                    ┌─────────────────────────┐
                    │   EVENT BUS (central)    │
                    │   (BullMQ / Redis)       │
                    └──────────┬──────────────┘
                               │
          ┌────────────────────┼────────────────────┐
          │                    │                    │
  ┌───────▼───────┐   ┌───────▼───────┐   ┌───────▼───────┐
  │  QUALITY      │   │  LIFECYCLE    │   │  NETWORK      │
  │  AUTOMATION   │   │  AUTOMATION   │   │  AUTOMATION   │
  │               │   │               │   │               │
  │ • Scoring     │   │ • Onboarding  │   │ • Assignment  │
  │ • Alerts      │   │ • Relances    │   │ • Rotation    │
  │ • EWS         │   │ • Escalades   │   │ • Certification│
  │ • Bonus/Malus │   │ • Recovery    │   │ • Billing     │
  └───────────────┘   └───────────────┘   └───────────────┘
```

---

## 3. Sprint 1 — EARLY WARNING + ADAPTIVE ONBOARDING (Semaine 1-2)

### 3.1 Early Warning System (EWS)

**Objectif :** Détecter qu'un partenaire décroche AVANT que sa certification ne baisse.

**Logique (§8.6 LB) :**
- Calcul hebdomadaire d'un "trend score" sur fenêtre glissante 4 semaines
- Si le volume d'adhésions baisse de >25% vs les 4 semaines précédentes → alerte
- Si le taux de rejet augmente de >10 points → alerte
- Si la survie M1 passe sous 80% sur les 2 dernières semaines → alerte

**Actions automatiques :**
1. Notification MEDIUM au Manager PME ("Vos indicateurs baissent")
2. Notification LOW à l'admin (monitoring)
3. Si tendance persiste 2 semaines supplémentaires → escalade HIGH
4. Si tendance persiste 4 semaines → réunion auto-planifiée + gel potentiel d'attribution

### 3.2 Parcours donateur adaptatif

**Objectif (§6.2 LB) :** Adapter le parcours onboarding selon le risque prédit de l'adhésion.

**3 chemins :**
| Risque | Parcours | Touchpoints |
|--------|----------|-------------|
| LOW | Standard | Email confirmation → rappel J-3 → remerciement post-débit |
| MEDIUM | Renforcé | + Appel bienvenue J+2 → SMS J+7 → 2e email J+14 |
| HIGH | Intensif | + Appel J+1 → courrier kit → appel J+7 → SMS J-1 débit → appel post-échec |

**Calcul du risque initial :**
- Montant < 10€ → +risque
- Pas de téléphone → +risque
- Âge < 25 → +risque
- IBAN étranger → +risque
- Signature après 18h → +risque
- Recruiter avec historique faible → +risque

---

## 4. Sprint 2 — ATTRIBUTION AUTO + ROTATION (Semaine 3-4)

### 4.1 Attribution automatique (§8.5 LB)

**Objectif :** Quand un contrat est signé, le système propose ET exécute l'attribution optimale.

**6 critères pondérés (conformes au LB) :**
1. **Compétence** (20%) : historique sur le même type de campagne/ONG
2. **Géographie** (20%) : zones couvertes vs zones demandées
3. **Capacité** (20%) : places disponibles vs volume demandé
4. **Certification** (15%) : niveau Bronze→Platinum
5. **Performance KPI** (15%) : score qualité moyen
6. **Rotation** (10%) : temps depuis la dernière attribution (éviter la concentration)

**Règle dure (§8.5 LB) :** Aucun partenaire ne peut détenir >40% du volume d'un contrat.

**Workflow :**
1. Contrat passe à SIGNED → déclenchement auto
2. Matching → top 3 candidats proposés
3. Vérification règle 40%
4. Attribution auto (mode confiance) OU notification admin pour validation (mode supervisé)
5. Campagnes créées automatiquement

### 4.2 Rotation équitable

**Objectif :** Éviter que les mêmes partenaires monopolisent les contrats.

**Mécanisme :**
- Score de rotation = jours depuis la dernière attribution × coefficient
- Un partenaire non attribué depuis 30j gagne un bonus de rotation
- Un partenaire qui a >40% de charge perd du score
- Reset du score à chaque nouvelle attribution

---

## 5. Sprint 3 — BONUS/MALUS AUTOMATIQUE + NON-CONFORMITÉS (Semaine 5-6)

### 5.1 Système bonus/malus (§4.3-4.4 LB)

**Objectif :** Les bonus et malus sont calculés, appliqués aux factures, et notifiés automatiquement.

**Grille (tirée du §4 LB) :**

| Type | Condition | Montant | Cumulable |
|------|-----------|---------|-----------|
| Bonus M3 | Survie M3 > 80% | +10€/adhésion éligible | ✅ |
| Bonus M6 | Survie M6 > 70% | +15€/adhésion éligible | ✅ |
| Bonus M12 | Survie M12 > 60% | +20€/adhésion éligible | ✅ |
| Malus M1 | Survie M1 < 85% | -20€/adhésion en excès | ❌ |
| Malus M3 | Survie M3 < 65% | -30€/adhésion en excès | ❌ |
| Malus M6 | Survie M6 < 55% | -50€/adhésion en excès | ❌ |

**Workflow automatique :**
1. Cron mensuel → calcule les taux de survie par partenaire
2. Applique la grille → crée des `QualityAdjustment` (modèle existant)
3. Statut `CALCULATED` → notification au partenaire ("Bonus M3 : +500€")
4. Si contestation sous 15 jours → passe à `CONTESTED`
5. Sinon → passe à `APPROVED` → intégré à la prochaine facture
6. Ajouté comme ligne de facture (`QUALITY_BONUS` ou `QUALITY_PENALTY`)

### 5.2 Non-conformités à 4 niveaux (§7 LB)

**Objectif :** Structurer la gestion des incidents qualité.

**4 niveaux de sévérité :**
| Niveau | Exemples | SLA traitement | Escalade si non résolu |
|--------|----------|----------------|----------------------|
| Mineure | Formulaire incomplet, retard saisie <48h | 7 jours | → Majeure à J+14 |
| Majeure | Taux rejet >15%, plainte donateur, retard >72h | 3 jours | → Grave à J+7 |
| Grave | Faux IBAN récurrent, plainte ONG, refus audit | 24h | → Critique à J+3 |
| Critique | Fraude, violation RGPD, harcèlement terrain | Immédiat | Suspension + comité |

**Automatisations :**
- Détection auto des non-conformités mineures (taux rejet, retard saisie)
- Notification + ouverture ticket
- Escalade automatique si SLA non respecté
- Impact certification si >3 mineures/mois ou >1 grave/trimestre

---

## 6. Sprint 4 — REPORTING AUTOMATION + FULL LIFECYCLE (Semaine 7-8)

### 6.1 Rapports automatiques multi-niveaux (§7.10 LB)

| Rapport | Fréquence | Destinataire | Format |
|---------|-----------|-------------|--------|
| Dashboard temps réel | Continu | Tous | Web |
| Rapport qualité mensuel | 1er du mois | Admin + ONG | PDF + email |
| Rapport certification | Trimestriel | Partenaires | PDF |
| Rapport RSE annuel | Annuel | ONG + partenaires | PDF |
| Benchmark réseau anonymisé | Mensuel | Partenaires (Gold+) | Web |

### 6.2 Recovery automation (donateurs perdus)

**Objectif :** Quand un prélèvement échoue, déclencher automatiquement une séquence de récupération.

**Séquence :**
1. J+0 échec : Email "problème technique" + SMS
2. J+3 : Appel collecte info (nouveau RIB ?)
3. J+7 : Email avec lien de mise à jour coordonnées
4. J+14 : Dernier appel
5. J+21 : Email fin de tentative → marquer LOST ou RECOVERED

### 6.3 Rétrocession progressive (§4 LB)

**Grille automatique basée sur le volume mensuel :**
| Palier | Volume/mois | Rétrocession |
|--------|-------------|-------------|
| Starter | < 50 PA | 220€ |
| Standard | 50-150 PA | 230€ |
| Performance | 150-300 PA | 238€ |
| Excellence | > 300 PA | 245€ |

**Automatisation :** Le cron de facturation mensuel calcule automatiquement le palier du mois pour chaque partenaire et applique le bon taux de rétrocession.

---

## 7. KPIs d'automation (ce qu'on mesure)

| Métrique | Cible Sprint 1 | Cible Sprint 4 |
|----------|---------------|---------------|
| % process manuels vs auto | 60% / 40% | 15% / 85% |
| Temps moyen attribution contrat | 2-3 jours | < 4h |
| Détection décrochage partenaire | Jamais (constaté après) | 4 semaines d'avance |
| Taux récupération donateurs échec | 0% (pas de process) | 25-35% |
| Erreurs facturation bonus/malus | N/A (manuel) | 0% (automatique) |
| Temps génération rapport mensuel | 4h (manuel) | 0 (auto + email) |

---

## 8. Prérequis techniques

| Besoin | Solution | Priorité |
|--------|----------|----------|
| File d'attente événements | BullMQ + Redis | Sprint 1 |
| Scheduler cron avancé | Vercel Cron ou BullMQ repeatable | Sprint 1 |
| Stockage config automation par org | Table dédiée (AutomationConfig) | Sprint 1 |
| PDF report generation | PDFKit existant + templates | Sprint 4 |
| ML risk scoring (v2) | Python microservice ou edge function | Post-Sprint 4 |

---

## 9. Ordre d'exécution recommandé

```
Sprint 1 (S1-S2) : EWS + Adaptive Onboarding
    ↓
Sprint 2 (S3-S4) : Attribution auto + Rotation
    ↓
Sprint 3 (S5-S6) : Bonus/Malus + Non-conformités
    ↓
Sprint 4 (S7-S8) : Reporting + Recovery + Rétrocession progressive
```

**Pourquoi cet ordre :**
1. EWS + Adaptive = réduit l'attrition immédiatement (impact direct sur le CA)
2. Attribution = supprime ton travail manuel le plus chronophage
3. Bonus/Malus = aligne les incitations (les partenaires comprennent que la qualité paie)
4. Reporting = prouve la valeur aux ONG (renouvellement contrats)

---

## 10. Impact business estimé

| Sprint | Impact |
|--------|--------|
| Sprint 1 | -15% attrition M1 → +15% marge nette par contrat |
| Sprint 2 | -80% temps admin sur l'attribution → focus commercial |
| Sprint 3 | +10-15% rétrocession moyenne (motivation partenaires) |
| Sprint 4 | +30% taux renouvellement ONG (rapports = preuve de valeur) |

**Impact cumulé à 2 mois :** Tu passes de "je gère tout manuellement" à "le système fait tourner le réseau et je pilote les exceptions".

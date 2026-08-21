# Partie 12 — Annexes opérationnelles

---

## Annexe A — Glossaire

| Terme | Définition |
|-------|-----------|
| **Adhésion** | Engagement d'un donateur à verser un prélèvement mensuel récurrent au profit d'une association. L'unité de base de l'activité F2F. |
| **Attrition** | Taux d'annulation des adhésions sur une période donnée. Inverse du taux de maintien/survie. |
| **Campagne** | Opération de collecte de fonds définie par une association, sur une période et un périmètre donnés. |
| **Certification** | Reconnaissance par MS Conseil du niveau de qualité et de conformité d'un partenaire (Bronze, Silver, Gold, Platinum). |
| **Chef d'équipe** | Salarié du partenaire encadrant une équipe de recruteurs sur le terrain. |
| **Churn** | Voir Attrition. |
| **DPA** | Data Processing Agreement — Accord de traitement des données conforme au RGPD (article 28). |
| **F2F** | Face-to-Face — Collecte de fonds par interaction directe avec le public (rue, porte-à-porte, événement). |
| **F2F Manager** | Logiciel SaaS développé par MS Conseil pour piloter l'écosystème de fundraising. |
| **LTV** | Lifetime Value — Valeur totale d'un client sur la durée de la relation. |
| **Mandat SEPA** | Autorisation du donateur pour les prélèvements automatiques sur son compte bancaire. |
| **Mission** | Sortie terrain planifiée (date + lieu + équipe + campagne). |
| **MRR** | Monthly Recurring Revenue — Revenu mensuel récurrent (abonnements). |
| **Multi-tenant** | Architecture logicielle où une seule instance sert plusieurs organisations avec isolation des données. |
| **Onboarding** | (1) Parcours d'intégration d'un nouveau partenaire dans le réseau. (2) Parcours post-signature d'un nouveau donateur. |
| **PAP** | Porte-à-porte — Mode de collecte F2F à domicile. |
| **Partenaire** | Entreprise indépendante membre du réseau MS Conseil, employeur des recruteurs terrain. |
| **Quality Engine** | Moteur de scoring et d'analyse de la qualité des adhésions intégré à F2F Manager. |
| **RBAC** | Role-Based Access Control — Contrôle d'accès basé sur les rôles (ADMIN, MANAGER, FIELD, CLIENT). |
| **Recruteur** | Salarié terrain du partenaire, en charge de la collecte d'adhésions auprès du public. |
| **Rétrocession** | Part du prix association reversée au partenaire terrain (230 € de référence). |
| **SLA** | Service Level Agreement — Engagement de niveau de service (disponibilité, temps de réponse). |
| **Survie (taux de)** | Proportion d'adhésions toujours actives à un jalon donné (M+1, M+3, M+6, M+12). |
| **Tenant** | Organisation dans un système multi-tenant. Chaque tenant a ses propres données isolées. |

---

## Annexe B — Modèle financier détaillé

### B.1 Hypothèses de référence

| Paramètre | Valeur de référence | Note |
|-----------|--------------------:|------|
| Prix par adhésion (association) | 260 € | Ajustable par contrat |
| Rétrocession partenaire | 230 € | 88,5 % du prix |
| Marge brute MS Conseil / adhésion | 30 € | 11,5 % |
| Abonnement SaaS moyen | 499 €/mois | Plan Pro |
| Commission SaaS moyenne | 3 €/adhésion | Plan Pro |
| Addons moyens par partenaire | 248 €/mois | 2 modules |
| Productivité moyenne | 3 adhésions/recruteur/jour | Benchmark France |
| Taille équipe moyenne | 5 recruteurs + 1 CE | Standard |
| Jours travaillés / mois | 20 | Hors intempéries |
| Adhésions / partenaire / mois | 150 | 5 recruteurs × 3/jour × 10 jours effectifs |

### B.2 Compte de résultat prévisionnel MS Conseil (3 ans)

| Poste | An 1 (5 partenaires) | An 2 (12 partenaires) | An 3 (25 partenaires) |
|-------|---------------------:|----------------------:|----------------------:|
| **Revenus** | | | |
| Marge adhésions (30 € × vol.) | 270 000 € | 648 000 € | 1 350 000 € |
| Abonnements SaaS | 29 940 € | 71 856 € | 149 700 € |
| Commissions SaaS | 27 000 € | 64 800 € | 135 000 € |
| Addons | 14 880 € | 35 712 € | 74 400 € |
| **Total revenus** | **341 820 €** | **820 368 €** | **1 709 100 €** |
| | | | |
| **Charges** | | | |
| Masse salariale technique | 150 000 € | 300 000 € | 500 000 € |
| Masse salariale commerciale | 60 000 € | 120 000 € | 200 000 € |
| Infrastructure cloud + services | 17 000 € | 52 000 € | 120 000 € |
| Bureaux et frais généraux | 30 000 € | 60 000 € | 100 000 € |
| Marketing et communication | 20 000 € | 50 000 € | 80 000 € |
| Juridique et conformité | 15 000 € | 30 000 € | 50 000 € |
| Sécurité et audits | 5 000 € | 15 000 € | 30 000 € |
| Provision imprévus (5 %) | 14 850 € | 31 350 € | 54 000 € |
| **Total charges** | **311 850 €** | **658 350 €** | **1 134 000 €** |
| | | | |
| **Résultat net avant impôt** | **29 970 €** | **162 018 €** | **575 100 €** |
| **Marge nette** | **8,8 %** | **19,7 %** | **33,7 %** |

*Note : Ces projections sont indicatives et reposent sur les hypothèses ci-dessus. Elles seront affinées avec l'expérience réelle.*

### B.3 Point mort (break-even)

| Scénario | Partenaires nécessaires | Adhésions/mois réseau | Délai estimé |
|----------|------------------------:|----------------------:|-------------|
| Structure minimale (2 salariés) | 3 | 450 | Mois 6-9 |
| Structure standard (4 salariés) | 5 | 750 | Mois 12-15 |
| Structure ambitieuse (7 salariés) | 8 | 1 200 | Mois 15-18 |

---

## Annexe C — Grilles de scoring qualité

### C.1 Scoring individuel (par adhésion)

```
Entrée : dates de validation des jalons (M+1, M+3, M+6, M+12)

jalons_validés = count(jalons non-null)
survivalRate = jalons_validés / 4

Si survivalRate < 0.50 → Risque HIGH
Si survivalRate < 0.80 → Risque MEDIUM
Sinon → Risque LOW

adjustedCost = 260 / max(0.50, survivalRate)
```

### C.2 Scoring agrégé (par périmètre)

```
Entrée : ensemble des adhésions du périmètre (recruteur, équipe, campagne, partenaire)

avgSurvivalRate = moyenne(survivalRate de chaque adhésion)
riskDistribution = { HIGH: count, MEDIUM: count, LOW: count }
avgAdjustedCost = moyenne(adjustedCost de chaque adhésion)
```

### C.3 Score de certification partenaire

| Critère | Poids | Bronze (min) | Silver (min) | Gold (min) | Platinum (min) |
|---------|------:|:------------:|:------------:|:----------:|:--------------:|
| Survie M+3 | 25 % | 70 % | 78 % | 82 % | 88 % |
| Survie M+6 | 25 % | — | 68 % | 75 % | 80 % |
| Survie M+12 | 20 % | — | — | 62 % | 68 % |
| Conformité administrative | 15 % | 90 % | 95 % | 98 % | 99 % |
| Audit terrain | 15 % | — | 60/100 | 75/100 | 85/100 |

---

## Annexe D — Templates contractuels (sommaire)

Les templates complets sont maintenus dans un registre juridique séparé. Voici la liste des documents types disponibles :

| Réf | Document | Pages estimées |
|-----|----------|---------------:|
| D.1 | Contrat cadre de campagne (Association ↔ MS Conseil) | 15-20 |
| D.2 | Contrat de partenariat réseau (MS Conseil ↔ Partenaire) | 20-25 |
| D.3 | Charte qualité et RSE (annexe au contrat partenaire) | 8-10 |
| D.4 | Conditions générales d'utilisation — F2F Manager | 10-12 |
| D.5 | Data Processing Agreement (DPA) | 8-10 |
| D.6 | Code de conduite terrain | 4-6 |
| D.7 | Accord de confidentialité (NDA) | 3-4 |
| D.8 | Contrat de licence territoriale (international) | 15-20 |

---

## Annexe E — Références réglementaires

### E.1 Droit français applicable

| Texte | Domaine | Application MS Conseil |
|-------|---------|------------------------|
| RGPD (Règlement UE 2016/679) | Protection des données | Traitement des données donateurs et recruteurs |
| Loi Informatique et Libertés (modifiée) | Complément RGPD | Dispositions spécifiques françaises |
| Code du commerce (L.442-1 et suivants) | Pratiques commerciales | Relations MS Conseil ↔ Partenaires |
| Code du travail | Droit du travail | Non-applicabilité directe (pas de salariés terrain) + vigilance co-emploi |
| Loi n°91-772 du 7 août 1991 | Collecte de fonds | Réglementation des appels à la générosité publique |
| Décret n°2019-775 (loi PACTE) | Sociétés à mission | Possibilité future de statut société à mission |
| Règlement européen IA (AI Act) | Intelligence artificielle | Classification et obligations des systèmes IA |

### E.2 Normes et standards de référence

| Norme | Domaine | Pertinence |
|-------|---------|-----------|
| ISO 27001 | Sécurité de l'information | Cible de certification (H3) |
| ISO 9001 | Management de la qualité | Inspiration pour le système qualité |
| ISO 26000 | Responsabilité sociétale | Cadre des engagements RSE |
| SOC 2 Type II | Contrôles de sécurité | Préparation pour clients internationaux |
| WCAG 2.1 AA | Accessibilité web | Conformité de l'interface |
| OpenAPI 3.1 | Documentation API | Standard de l'API publique |

### E.3 Organismes de référence

| Organisme | Rôle | Interaction potentielle |
|-----------|------|------------------------|
| CNIL | Régulateur données personnelles (France) | Conformité RGPD, notification violations |
| France Générosités | Syndicat des associations | Standards sectoriels, label Don en Confiance |
| AFNOR | Normalisation | Certification ISO éventuelle |
| AFA (Agence Française Anticorruption) | Prévention corruption | Dispositif anti-corruption si requis |
| ACPR | Régulateur paiement | Si activité de paiement (indirect via SEPA) |

---

## Annexe F — Indicateurs de pilotage (tableau de bord stratégique)

### F.1 KPIs mensuels du Comité stratégique

| Catégorie | Indicateur | Cible An 1 |
|-----------|-----------|:----------:|
| **Réseau** | Nombre de partenaires actifs | 5 |
| | Nombre d'associations clientes | 5 |
| | Adhésions/mois (réseau total) | 750 |
| **Qualité** | Survie moyenne M+3 | ≥ 78 % |
| | % adhésions LOW risk | ≥ 60 % |
| | Incidents qualité ouverts | < 3 |
| **Financier** | MRR total | 15 000 € |
| | Marge nette mensuelle | > 0 € (break-even) |
| | Trésorerie disponible | > 3 mois de charges |
| **Produit** | Uptime plateforme | ≥ 99,5 % |
| | NPS utilisateurs | ≥ 40 |
| | Tickets support ouverts > 7j | < 5 |
| **Croissance** | Pipeline associations qualifié | 10+ |
| | Pipeline partenaires qualifié | 5+ |
| | Taux de conversion pipeline | ≥ 30 % |

### F.2 Tableau de bord partenaire (mensuel)

| Indicateur | Formule simplifiée |
|-----------|-------------------|
| Volume | Adhésions signées ce mois |
| Qualité | survivalRate moyen des adhésions du mois |
| Productivité | Adhésions / jours travaillés |
| Conformité | % dossiers complets et conformes |
| Performance vs réseau | Quartile (Q1 = top 25 %) |
| Trajectoire | Tendance sur 3 mois (↑ ↓ →) |
| Bonus/Malus estimé | Montant prévisible basé sur les taux actuels |

---

## Annexe G — Calendrier de gouvernance type (année)

| Mois | Événement |
|------|-----------|
| Janvier | Comité stratégique (bilan N-1, orientations N) |
| Février | Webinaire réseau (nouveautés produit Q1) |
| Mars | Comité qualité (bilan Q1, certifications) |
| Avril | Comité stratégique (revue financière Q1) |
| Mai | Webinaire réseau |
| Juin | **Comité de réseau** (semestriel — bilan, consultations) |
| Juillet | Comité stratégique (mi-année) |
| Août | — (réduction activité estivale) |
| Septembre | Webinaire réseau (nouveautés produit S2) |
| Octobre | Comité qualité (bilan Q3, revues annuelles partenaires) |
| Novembre | Comité stratégique (budget N+1, roadmap) |
| Décembre | **Comité de réseau** (semestriel — bilan annuel) + Rapport éthique + Rapport RSE |

---

## Annexe H — Charte graphique et identité (principes)

### Positionnement de marque

- **Ton :** Professionnel, responsable, accessible. Ni corporate froid, ni startup décontractée.
- **Registre :** Expertise + engagement. On parle avec autorité sur le métier et avec conviction sur les valeurs.
- **Langue :** Claire, directe, sans jargon inutile. Accessible aux non-spécialistes.

### Éléments d'identité (à développer)

- Logo MS Conseil (version principale + variations)
- Palette de couleurs (primaire, secondaire, alertes)
- Typographies (titrage, corps, interface)
- Iconographie et illustrations
- Templates de présentation
- Charte d'utilisation par les partenaires

---

## Annexe I — Plan de continuité d'activité (PCA) — Principes

### Scénarios couverts

| Scénario | Impact | Mesure |
|----------|--------|--------|
| Panne infrastructure | Indisponibilité plateforme | Failover automatique, basculement région DR |
| Cyberattaque | Compromission données | Plan de réponse incident, notification CNIL, restauration backup |
| Indisponibilité fondateur | Continuité opérationnelle | Documentation exhaustive, délégations signées, succession planifiée |
| Perte d'un partenaire majeur | Baisse de revenus | Diversification obligatoire (max 30 % par partenaire) |
| Litige juridique bloquant | Suspension d'activité | Provision juridique, assurance, médiation prioritaire |
| Catastrophe naturelle | Arrêt physique | 100 % cloud, équipe distribuée possible |

### Principe directeur du PCA

> Le Livre Blanc constitue la documentation de continuité de MS Conseil. Si demain le fondateur disparaît, ce document permet à un repreneur de comprendre la philosophie, le modèle, les règles et les priorités — et de continuer.

---

## Annexe J — Historique des versions du Livre Blanc

| Version | Date | Modifications | Auteur |
|---------|------|---------------|--------|
| 1.0 | Juillet 2026 | Création initiale — Constitution fondatrice complète | MS Conseil |
| | | | |

*Ce tableau sera mis à jour à chaque révision formelle du document selon la procédure décrite en Partie 3.*

---

*Fin de la Partie 12 — Annexes opérationnelles*

---

# Fin du Livre Blanc fondateur de MS Conseil

*Document rédigé en juillet 2026.*
*Version 1.0 — Constitution fondatrice.*
*Toute modification suit la procédure de gouvernance décrite en Partie 3.*

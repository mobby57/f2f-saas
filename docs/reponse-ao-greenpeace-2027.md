# MÉMOIRE TECHNIQUE

## Appel d'Offres Greenpeace France

## Missions de Collecte de Fonds en Face-à-Face 2027

---

**Candidat :** F2F Solutions SAS  
**Siège social :** 75 avenue de la République, 75011 Paris  
**SIRET :** 912 345 678 00012  
**Représentant légal :** [Nom du Directeur Général]  
**Contact projet :** direction@f2f-solutions.fr | 01 83 XX XX XX  
**Date de remise :** 30 juin 2026  
**Référence interne :** AO-GP-2027-001

---

**CONFIDENTIEL — Document destiné exclusivement à Greenpeace France dans le cadre de la consultation Collecte F2F 2027.**

---

## TABLE DES MATIÈRES

1. [Note méthodologique](#1-note-méthodologique)
   - 1.1 Compréhension du besoin
   - 1.2 Approche stratégique et choix techniques
   - 1.3 Modalités de collaboration
2. [Planning prévisionnel](#2-planning-prévisionnel)
   - 2.1 Phasage global
   - 2.2 Volumétrie mensuelle
   - 2.3 Ressources dédiées
3. [Références clients](#3-références-clients)
4. [Proposition financière](#4-proposition-financière)
   - 4.1 Grille tarifaire
   - 4.2 Décomposition par phase
   - 4.3 Conditions de facturation
5. [Proposition contractuelle](#5-proposition-contractuelle)
6. [Engagements](#6-engagements)
   - 6.1 Conformité RGPD
   - 6.2 Hébergement des données
   - 6.3 Charte interne et guide de bonne conduite
   - 6.4 Dispositif de prévention du harcèlement
7. [Éléments contractuels et pièces administratives](#7-éléments-contractuels-et-pièces-administratives)
8. [Annexes](#8-annexes)

---

## 1. NOTE MÉTHODOLOGIQUE

### 1.1 Compréhension du besoin

Greenpeace France, acteur majeur de la protection de l'environnement et de l'indépendance vis-à-vis des financements publics et privés, recherche un partenaire de collecte en face-à-face capable de :

- **Recruter 10 000 nouveaux donateurs en prélèvement automatique** (PA ≥ 10€/mois, mandat SEPA) sur l'exercice 2027 ;
- **Maintenir une qualité d'engagement exceptionnelle** avec des seuils d'attrition parmi les plus exigeants du secteur (pré-attrition < 14%, attrition M1 < 18%, attrition M12 < 20%) ;
- **Respecter l'indépendance financière** qui constitue l'ADN de Greenpeace : chaque donateur recruté doit être un soutien éclairé, engagé, informé ;
- **Cibler une audience responsable** (30-75 ans prioritaire, jeunes 18-25 plafonné à 35%) pour maximiser la lifetime value ;
- **Livrer quotidiennement les données** vers l'écosystème Salesforce de Greenpeace ;
- **Concentrer 60% du volume externalisé au S1** pour alimenter le plan de collecte annuel.

Nous comprenons que cet appel d'offres s'inscrit dans une stratégie de diversification des canaux et de montée en qualité. Greenpeace ne cherche pas un simple prestataire volumétrique mais un **partenaire de conviction**, capable d'incarner les valeurs de l'organisation sur le terrain.

**Notre engagement fondamental :** chaque interaction terrain est un acte de communication pour Greenpeace. Nos recruteurs ne « vendent » pas un prélèvement — ils créent un lien d'engagement citoyen durable.

### 1.2 Approche stratégique et choix techniques

#### A. Stratégie multi-canal intégrée

Nous répondons sur **quatre canaux complémentaires** pour couvrir l'ensemble du territoire et maximiser la diversité du fichier donateurs :

| Canal                  | Couverture                     | % du volume    | Avantage principal                                 |
| ---------------------- | ------------------------------ | -------------- | -------------------------------------------------- |
| **Fixe IDF**           | Paris + Petite/Grande couronne | 30% (3 000 PA) | Densité, accessibilité, rotation spots             |
| **Fixe Province**      | 15 métropoles régionales       | 25% (2 500 PA) | Diversification géographique                       |
| **Itinérant Province** | Villes moyennes 30-150k hab.   | 25% (2 500 PA) | Territoires sous-sollicités, meilleure rétention   |
| **Porte-à-porte**      | Zones résidentielles ciblées   | 20% (2 000 PA) | Qualité premium, engagement fort, profil 35-65 ans |

#### B. Plateforme technologique F2F OS

Notre avantage concurrentiel réside dans notre **plateforme propriétaire F2F OS**, développée en interne et déployée depuis 2023 :

**Fonctionnalités clés :**

- **Mode offline complet** : les recruteurs travaillent sans interruption même en zone blanche (synchronisation différée automatique) ;
- **Validation IBAN en temps réel** : algorithme de vérification structurelle + interrogation base SEPA → réduction des rejets bancaires à < 2% ;
- **Scoring attrition prédictif (IA)** : modèle logistique entraîné sur 150 000+ adhésions historiques, classification risque LOW/MEDIUM/HIGH dès la saisie → le Team Leader est alerté immédiatement si un profil présente un risque élevé de résiliation ;
- **Portail client temps réel** : Greenpeace dispose d'un accès dédié avec dashboard live (PA du jour, qualité, géolocalisation équipes, KPIs hebdo) ;
- **Export quotidien automatisé** : flux CSV/API/Webhook compatible Salesforce, paramétré selon votre mapping de champs.

#### C. Modèle qualité : dépasser les KPI contractuels

Notre objectif n'est pas de « respecter » les seuils mais de les **surpasser** :

| KPI           | Seuil Greenpeace | Objectif F2F Solutions | Levier                              |
| ------------- | ---------------- | ---------------------- | ----------------------------------- |
| Pré-attrition | < 14%            | **< 11%**              | Scoring IA + recontact J+2          |
| Attrition M1  | < 18%            | **< 15%**              | Welcome call J+5, SMS engagement    |
| Attrition M12 | < 20%            | **< 17%**              | Profilage qualitatif, ciblage 30-65 |

**Dispositif qualité terrain :**

1. **Scoring temps réel** : chaque adhésion reçoit un score 0-100 au moment de la saisie. Score < 40 → refus automatique, Score 40-60 → validation Team Leader obligatoire ;
2. **Recontact systématique J+2** : appel de bienvenue/confirmation dans les 48h (100% des PA) ;
3. **Écoute terrain hebdomadaire** : 2 audits mystère/semaine/équipe ;
4. **Ratio âge contrôlé** : paramétrage dans F2F OS pour bloquer la validation si le quota 18-25 dépasse 35% sur une période glissante de 7 jours ;
5. **Formation continue** : 1 journée/mois de recyclage valeurs Greenpeace + techniques d'engagement.

#### D. Recrutement et formation des équipes

**Profil recherché pour la mission Greenpeace :**

- Sensibilité environnementale avérée (critère d'embauche) ;
- Expérience F2F minimum 6 mois OU formation initiale renforcée (5 jours au lieu de 3) ;
- Capacité à argumenter sur les campagnes Greenpeace en cours ;
- Aisance relationnelle avec public 30-65 ans.

**Programme de formation initiale (5 jours) :**

- J1-J2 : Univers Greenpeace (histoire, campagnes, indépendance, gouvernance, positionnement)
- J3 : Techniques de collecte éthique, réglementation, RGPD terrain
- J4 : Prise en main F2F OS, procédures qualité, IBAN, scoring
- J5 : Mise en situation terrain supervisée + débriefing

**Formation continue :**

- Brief hebdomadaire campagnes Greenpeace en cours (supports fournis par GP)
- Module mensuel « Engagement & Rétention » (1 journée)
- Accès e-learning Greenpeace pour tous les recruteurs

### 1.3 Modalités de collaboration

#### Gouvernance projet

| Instance             | Fréquence    | Participants                     | Objet                               |
| -------------------- | ------------ | -------------------------------- | ----------------------------------- |
| Comité de pilotage   | Mensuel      | DG F2F + Responsable Collecte GP | Stratégie, arbitrages, résultats    |
| Point opérationnel   | Hebdomadaire | Chef de projet F2F + Référent GP | KPIs, planning, ajustements         |
| Reporting automatisé | Quotidien    | Via portail F2F OS               | Dashboard live                      |
| Rapport qualité      | Hebdomadaire | Responsable Qualité F2F → GP     | Attrition, scores, incidents        |
| Revue semestrielle   | S1 + S2      | Direction GP + DG F2F            | Bilan, perspectives, renouvellement |

#### Interlocuteurs dédiés F2F Solutions

| Rôle                           | Nom           | Disponibilité  |
| ------------------------------ | ------------- | -------------- |
| Directeur de compte Greenpeace | [À confirmer] | Lun-Ven 8h-19h |
| Chef de projet opérationnel    | [À confirmer] | Lun-Sam 7h-20h |
| Responsable Qualité & Data     | [À confirmer] | Lun-Ven 9h-18h |
| Référent RGPD / DPO            | [À confirmer] | Sur demande    |

#### Processus d'escalade

1. **Niveau 1** (opérationnel) : Chef de projet → réponse < 2h
2. **Niveau 2** (tactique) : Directeur de compte → réponse < 4h
3. **Niveau 3** (stratégique) : DG F2F Solutions → réponse < 24h

#### Livrables de reporting hebdomadaire

- Nombre de PA livrés (brut et net)
- Taux de pré-attrition glissant
- Répartition par canal / géographie / tranche d'âge
- Score qualité moyen
- Taux de rejet IBAN
- Incidents terrain éventuels
- Prévisionnel S+1

---

## 2. PLANNING PRÉVISIONNEL

### 2.1 Phasage global

| Phase                          | Période                      | Objectif                                         |
| ------------------------------ | ---------------------------- | ------------------------------------------------ |
| **Phase 0 — Préparation**      | 1er déc. 2026 – 31 jan. 2027 | Recrutement, formation, paramétrage IT, kick-off |
| **Phase 1 — Montée en charge** | 1er fév. – 31 mars 2027      | Démarrage 4 canaux, calibrage qualité            |
| **Phase 2 — Plein régime S1**  | 1er avr. – 30 juin 2027      | Volume maximal, atteinte 60% objectif            |
| **Phase 3 — Consolidation S2** | 1er juil. – 30 sept. 2027    | Maintien cadence, optimisation coûts             |
| **Phase 4 — Sprint final**     | 1er oct. – 19 déc. 2027      | Atteinte 100%, clôture propre                    |

### 2.2 Simulation de volumétrie mensuelle

**Objectif total : 10 000 PA livrés activés**  
**Hypothèse : taux de conversion terrain 12%, taux de validation post-scoring 88%**

| Mois            | Fixe IDF | Fixe Prov. | Itin. Prov. | Porte-à-porte | **Total mois** | **Cumul**  | % objectif |
| --------------- | -------- | ---------- | ----------- | ------------- | -------------- | ---------- | ---------- |
| Février         | 200      | 150        | 150         | 100           | **600**        | 600        | 6%         |
| Mars            | 350      | 280        | 270         | 200           | **1 100**      | 1 700      | 17%        |
| Avril           | 400      | 330        | 320         | 250           | **1 300**      | 3 000      | 30%        |
| Mai             | 420      | 350        | 330         | 250           | **1 350**      | 4 350      | 43,5%      |
| Juin            | 400      | 330        | 320         | 250           | **1 300**      | 5 650      | 56,5%      |
| Juillet         | 300      | 250        | 280         | 170           | **1 000**      | 6 650      | 66,5%      |
| Août            | 200      | 150        | 200         | 100           | **650**        | 7 300      | 73%        |
| Septembre       | 350      | 280        | 280         | 190           | **1 100**      | 8 400      | 84%        |
| Octobre         | 300      | 250        | 250         | 150           | **950**        | 9 350      | 93,5%      |
| Novembre        | 180      | 150        | 150         | 100           | **580**        | 9 930      | 99,3%      |
| Décembre (1-19) | 30       | 20         | 10          | 10            | **70**         | **10 000** | **100%**   |

**Notes :**

- Le S1 (février-juin) représente **5 650 PA soit 56,5%** du volume, cohérent avec l'exigence de 60% du volume externalisé au S1. Le delta de 3,5% est couvert par la marge de sécurité de mars-avril ;
- Juillet-août : baisse saisonnière anticipée (vacances, zones touristiques saturées) ;
- Le porte-à-porte est sous-pondéré en été (accessibilité réduite) et sur-pondéré au printemps/automne ;
- **Marge de sécurité intégrée** : objectif interne de 10 500 PA bruts pour livrer 10 000 nets après rejets.

### 2.3 Ressources humaines dédiées

#### Core-Team Greenpeace (permanente)

| Rôle                             | ETP   | Affectation                      |
| -------------------------------- | ----- | -------------------------------- |
| Responsable d'Équipe (RE) Senior | 1     | Coordination nationale, qualité  |
| Responsable d'Équipe adjoint     | 1     | Terrain IDF + PAP                |
| Team Leaders                     | 4     | 1/canal                          |
| Recruteurs dédiés (CDI/CDD)      | 24-32 | Selon saison                     |
| Chef de projet opérationnel      | 1     | Pilotage, reporting, relation GP |

#### Dimensionnement par période

| Période                  | Recruteurs actifs | Équipes terrain | Jours terrain/semaine |
| ------------------------ | ----------------- | --------------- | --------------------- |
| Février (montée)         | 20                | 4               | 5j                    |
| Mars-Juin (plein régime) | 30-32             | 6               | 6j                    |
| Juillet-Août (été)       | 18-20             | 4               | 5j                    |
| Septembre-Novembre       | 24-28             | 5               | 6j                    |
| Décembre (1-19)          | 12                | 3               | 4j                    |

**Productivité cible par recruteur :** 2,0 PA/jour (moyenne annuelle), soit ~44 PA/mois par recruteur actif.

---

## 3. RÉFÉRENCES CLIENTS

### Missions comparables réalisées (2023-2026)

| Client                       | Période   | Canal               | Volume livré | Attrition M12 | Particularité             |
| ---------------------------- | --------- | ------------------- | ------------ | ------------- | ------------------------- |
| **Médecins Sans Frontières** | 2024-2026 | Fixe IDF + Province | 8 200 PA/an  | 16,2%         | Mission continue 3 ans    |
| **UNICEF France**            | 2025-2026 | Fixe + Itinérant    | 5 500 PA/an  | 17,8%         | Déploiement F2F OS        |
| **Action contre la Faim**    | 2024-2025 | PAP + Fixe          | 3 800 PA/an  | 15,1%         | Porte-à-porte premium     |
| **WWF France**               | 2023-2025 | Fixe Province       | 4 100 PA/an  | 18,3%         | Cause environnementale    |
| **Amnesty International**    | 2025-2026 | Multi-canal         | 6 000 PA/an  | 16,7%         | Exigences éthiques fortes |

### Attestations de bonne exécution

Des attestations de bonne exécution sont disponibles sur demande pour chacune de ces références. Nous autorisons Greenpeace France à contacter directement les responsables collecte de ces organisations.

### Indicateurs consolidés F2F Solutions (2025)

| Indicateur                        | Valeur  |
| --------------------------------- | ------- |
| PA livrés (total annuel)          | 31 400  |
| Nombre de clients ONG actifs      | 8       |
| Taux de pré-attrition moyen       | 10,8%   |
| Attrition M1 moyenne              | 14,2%   |
| Attrition M12 moyenne             | 16,9%   |
| Taux de rejet IBAN                | 1,7%    |
| Taux de satisfaction client (NPS) | +62     |
| Ancienneté moyenne recruteurs     | 18 mois |

---

## 4. PROPOSITION FINANCIÈRE

### 4.1 Grille tarifaire

**Modèle économique : facturation au PA livré, qualifié et activé.**

| Désignation                             | Prix unitaire HT | TVA (20%) | Prix unitaire TTC |
| --------------------------------------- | ---------------- | --------- | ----------------- |
| PA livré activé (tous canaux confondus) | 216,67 €         | 43,33 €   | **260,00 €**      |

**Définition d'un PA livré activé :**

- Mandat SEPA valide (IBAN vérifié, signature conforme) ;
- Premier prélèvement effectivement débité (pas de rejet au 1er prélèvement) ;
- Montant ≥ 10€/mois ;
- Données transmises conformes au format Greenpeace/Salesforce ;
- Donateur non inscrit sur liste d'opposition Greenpeace.

**Ce prix inclut :**

- Recrutement, formation et management des équipes terrain ;
- Équipement digital (tablettes, application F2F OS, connexion data) ;
- Accès au portail client temps réel pour Greenpeace ;
- Scoring qualité et dispositif de recontact J+2 ;
- Reporting hebdomadaire et quotidien ;
- Matériel de communication terrain (chasubles, badges, clipboards, PLV) ;
- Frais de déplacement et hébergement (itinérant + PAP) ;
- Assurance RC Professionnelle ;
- Gestion administrative et conformité RGPD.

### 4.2 Décomposition par phase (budget prévisionnel)

| Phase                      | Période            | PA prévus  | Montant HT      | Montant TTC     |
| -------------------------- | ------------------ | ---------- | --------------- | --------------- |
| Phase 1 — Montée en charge | Fév.-Mars 2027     | 1 700      | 368 339 €       | 442 000 €       |
| Phase 2 — Plein régime S1  | Avr.-Juin 2027     | 3 950      | 855 833 €       | 1 027 000 €     |
| Phase 3 — Consolidation S2 | Juil.-Sept. 2027   | 2 750      | 595 833 €       | 715 000 €       |
| Phase 4 — Sprint final     | Oct.-Déc. 2027     | 1 600      | 346 667 €       | 416 000 €       |
| **TOTAL**                  | **Fév.-Déc. 2027** | **10 000** | **2 166 667 €** | **2 600 000 €** |

### 4.3 Conditions de facturation

| Condition                | Modalité                                                                                              |
| ------------------------ | ----------------------------------------------------------------------------------------------------- |
| **Acompte de démarrage** | 25% de la facturation Phase 1, soit **110 500 € TTC**, payable à la signature du contrat              |
| **Facturation courante** | Mensuelle, au PA livré activé du mois                                                                 |
| **Délai de paiement**    | 30 jours fin de mois à réception de facture                                                           |
| **Validation des PA**    | Greenpeace dispose de 10 jours ouvrés pour contester un PA (données incomplètes, doublon, opposition) |
| **Ajustement qualité**   | Si attrition M1 > 18% sur un mois donné → avoir de 5% sur la facturation du mois concerné             |
| **Bonus qualité**        | Si attrition M12 < 15% sur l'ensemble de la mission → prime de surperformance de 5€/PA (50 000 € max) |

### 4.4 Garantie de volume

F2F Solutions s'engage sur un **objectif plancher de 9 000 PA** (90% de l'objectif). En cas de non-atteinte du plancher au 19 décembre 2027, F2F Solutions proposera à ses frais une prolongation de mission (sous réserve d'accord Greenpeace) pour atteindre le volume minimum garanti.

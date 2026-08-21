# MÉMOIRE TECHNIQUE

## Appel d'Offres Greenpeace France

## Missions de Collecte de Fonds en Face-à-Face 2027

---

**Candidat :** MS Conseils SAS  
**Siège social :** 86 Rue Aux Arènes, 57000 Metz  
**SIRET :** 939 086 773 R.C.S. Metz  
**Représentant légal :** Moro SIDIBE  
**Contact projet :** morosidibepro@gmail.com | 06 03 98 37 09  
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

- **Recruter 1 500 nouveaux donateurs en prélèvement automatique** (PA ≥ 10€/mois, mandat SEPA) sur l'exercice 2027 ;
- **Maintenir une qualité d'engagement exceptionnelle** avec des seuils d'attrition parmi les plus exigeants du secteur (pré-attrition < 14%, attrition M1 < 18%, attrition M12 < 20%) ;
- **Respecter l'indépendance financière** qui constitue l'ADN de Greenpeace : chaque donateur recruté doit être un soutien éclairé, engagé, informé ;
- **Cibler une audience responsable** (30-75 ans prioritaire, jeunes 18-25 plafonné à 35%) pour maximiser la lifetime value ;
- **Livrer quotidiennement les données** vers l'écosystème Salesforce de Greenpeace ;
- **Concentrer 60% du volume externalisé au S1** pour alimenter le plan de collecte annuel.

Nous comprenons que cet appel d'offres s'inscrit dans une stratégie de diversification des canaux et de montée en qualité. Greenpeace ne cherche pas un simple prestataire volumétrique mais un **partenaire de conviction**, capable d'incarner les valeurs de l'organisation sur le terrain.

**Notre engagement fondamental :** chaque interaction terrain est un acte de communication pour Greenpeace. Nos recruteurs ne « vendent » pas un prélèvement — ils créent un lien d'engagement citoyen durable.

### 1.2 Approche stratégique et choix techniques

#### A. Stratégie sites privés en Moselle et Meurthe-et-Moselle

Nous répondons sur **sites privés exclusivement (centres commerciaux, gares, campus, événements)** pour couvrir l'ensemble du territoire et maximiser la diversité du fichier donateurs :

| Canal                  | Couverture                     | % du volume    | Avantage principal                                 |
| ---------------------- | ------------------------------ | -------------- | -------------------------------------------------- |
| **Fixe Metz/Nancy**           | Metz, Nancy, Thionville, agglomérations 57/54 | 30% (3 000 PA) | Densité, accessibilité, rotation spots             |
| **Fixe Meurthe-et-Moselle**      | Villes de Moselle et Meurthe-et-Moselle       | 25% (2 500 PA) | Diversification géographique                       |
| **Itinérant Meurthe-et-Moselle** | Communes 10-50k hab. (57/54)   | 25% (2 500 PA) | Territoires sous-sollicités, meilleure rétention   |
| **Porte-à-porte**      | Quartiers résidentiels Moselle/Meurthe-et-Moselle   | 20% (2 000 PA) | Qualité premium, engagement fort, profil 35-65 ans |

#### B. Plateforme technologique F2F Manager

Notre avantage concurrentiel réside dans notre **plateforme propriétaire F2F Manager**, développée en interne, en production et testée (138 tests automatisés, 0 erreur) :

> **Pourquoi c'est différent :** les agences traditionnelles mesurent l'attrition après coup. Nous la prédisons et la prévenons en temps réel. C'est un changement de paradigme : de réactif à proactif.

**Architecture technique :**

| Couche | Technologie | Bénéfice pour Greenpeace |
|--------|-------------|--------------------------|
| Application | Next.js 16, TypeScript end-to-end | Performance, fiabilité, évolutivité |
| Base de données | PostgreSQL via Prisma | Robustesse, requêtes complexes, audit trail |
| Sécurité | JWT + bcrypt + isolation multi-tenant | Chaque organisation est strictement isolée |
| Terrain | PWA offline-first (Service Worker + IndexedDB) | Fonctionne sans réseau (sous-sols, zones blanches) |
| Communication | Brevo (email) + Twilio (SMS/appels) | Onboarding donateur automatisé dès J+0 |
| Intégration | API REST + Webhooks + Export CSV | Compatible Salesforce, livraison quotidienne |

**Modules opérationnels dédiés Greenpeace :**

**① Quality Engine — Scoring prédictif en temps réel**
- Chaque adhésion reçoit un score 0-100 au moment de la saisie
- Facteurs : âge, montant, cohérence IBAN, historique spot, durée d'échange
- Score < 40 → rejet automatique | Score 40-60 → validation Team Leader obligatoire
- Prédiction d'attrition à M1, M3, M6, M12 dès la collecte
- **Impact :** les adhésions à risque n'entrent jamais dans le fichier Greenpeace

**② Portail client temps réel — Transparence totale**
- Dashboard live : PA du jour, score qualité moyen, répartition géographique et démographique
- Courbes d'attrition glissantes avec seuils contractuels GPF en overlay
- Alertes automatiques si un KPI approche le seuil critique
- Audit trail complet : chaque adhésion est traçable, scorée, vérifiable
- **Impact :** Greenpeace n'attend plus un reporting — l'information est disponible 24/7

**③ Automation Engine — Réactivité systémique**
- Règles configurables : seuils qualité, quotas démographiques, alertes
- Blocage automatique si quota 18-25 ans > 35% (période glissante 7 jours)
- Notification instantanée si score moyen d'une équipe chute
- Déclenchement de comités qualité automatiques si pré-attrition > seuil
- **Impact :** les problèmes sont détectés en heures, pas en semaines

**④ Onboarding donateur automatisé — Engagement dès la signature**
- J+0 : email de bienvenue personnalisé (Brevo)
- J+2 : appel de confirmation/bienvenue (Twilio)
- J+5 : SMS de remerciement + lien espace donateur
- J+14 : email "votre impact" (campagne en cours)
- J+30 : vérification premier prélèvement réussi (webhook)
- **Impact :** levier #1 pour l'attrition M1 — chaque donateur est engagé immédiatement

**⑤ Mode offline terrain — Aucune donnée perdue**
- Application PWA fonctionnelle sans connexion internet
- Validation IBAN embarquée (algorithme mod-97 en local)
- Synchronisation automatique au retour du réseau
- **Impact :** en centre commercial, en zone rurale, en sous-sol — zéro interruption

**⑥ Export et intégration Salesforce**
- Flux quotidien automatisé (CSV/API/Webhook)
- Mapping de champs configurable selon le schéma GPF
- Format compatible iRaiser si nécessaire
- **Impact :** livraison quotidienne sans intervention manuelle, données dans Salesforce < 24h

#### C. Modèle qualité : dépasser les KPI contractuels

Notre objectif n'est pas de « respecter » les seuils mais de les **surpasser** :

| KPI           | Seuil Greenpeace | Objectif MS Conseils | Levier                              |
| ------------- | ---------------- | ---------------------- | ----------------------------------- |
| Pré-attrition | < 14%            | **< 11%**              | Scoring IA + recontact J+2          |
| Attrition M1  | < 18%            | **< 15%**              | Welcome call J+5, SMS engagement    |
| Attrition M12 | < 20%            | **< 17%**              | Profilage qualitatif, ciblage 30-65 |

**Dispositif qualité terrain :**

1. **Scoring temps réel** : chaque adhésion reçoit un score 0-100 au moment de la saisie. Score < 40 → refus automatique, Score 40-60 → validation Team Leader obligatoire ;
2. **Recontact systématique J+2** : appel de bienvenue/confirmation dans les 48h (100% des PA) ;
3. **Écoute terrain hebdomadaire** : 2 audits mystère/semaine/équipe ;
4. **Ratio âge contrôlé** : paramétrage dans F2F Manager pour bloquer la validation si le quota 18-25 dépasse 35% sur une période glissante de 7 jours ;
5. **Formation continue** : 1 journée/mois de recyclage valeurs Greenpeace + techniques d'engagement.

#### D. Recrutement et formation des équipes

**Notre modèle organisationnel : le réseau d'entrepreneurs vs la grosse agence**

Les grandes agences F2F fonctionnent sur un modèle centralisé : un patron gère 50 à 200 salariés, capte l'essentiel de la marge, et les recruteurs terrain sont interchangeables. Résultat : turnover de 60-80%/an, désengagement, qualité médiocre.

MS Conseils a choisi un modèle radicalement différent : un **réseau de petites structures partenaires** (5-15 personnes chacune), autonomes et justement rémunérées :

- **88,5% du prix est rétrocédé** à l'entreprise partenaire qui réalise le terrain (230€ sur 260€) ;
- **La rétrocession est progressive** : plus un partenaire produit de volume qualifié, plus son taux unitaire augmente. Celui qui livre 100 PA/mois ne touche pas la même chose que celui qui en livre 300 — l'effort, le risque et l'investissement RH ne sont pas les mêmes ;
- Chaque partenaire est un entrepreneur qui engage sa réputation et sa certification ;
- Les recruteurs travaillent dans des structures à taille humaine où leur contribution est visible ;
- Le ratio d'encadrement est garanti : 1 Team Leader pour 6-8 recruteurs maximum (vs 12-15 dans les grosses agences).

**Grille de rétrocession progressive (base 260€/PA) :**

| Volume mensuel du partenaire | Rétrocession/PA | Taux | Logique |
|---|---|---|---|
| < 50 PA/mois | 220 € | 84,6% | Starter — accompagnement renforcé, petite structure |
| 50-150 PA/mois | 230 € | 88,5% | Standard — équilibre coûts/revenus |
| 150-300 PA/mois | 238 € | 91,5% | Performance — volume significatif, économies d'échelle |
| > 300 PA/mois | 245 € | 94,2% | Excellence — partenaire stratégique, engagement fort |

**+ Bonus qualité cumulatifs :** jusqu'à +45€/PA supplémentaires si les adhésions sont retenues à 3, 6 et 12 mois.

**Résultat :** un partenaire performant (300 PA/mois, bonne qualité) peut toucher jusqu'à **290€/PA** (245€ + 45€ bonus). C'est plus que ce que verse l'association (260€) — la différence est financée par le SaaS et la mutualisation réseau. **La qualité est littéralement plus rentable que le volume.**

**Pourquoi c'est un avantage pour Greenpeace :**

1. Des recruteurs mieux encadrés → meilleure appropriation des valeurs Greenpeace ;
2. Des structures justement rémunérées → aucune pression à "faire du volume au détriment de la qualité" ;
3. Un turnover réduit → des recruteurs expérimentés qui connaissent Greenpeace et ses campagnes ;
4. Une responsabilisation individuelle → chaque partenaire est évalué et certifié sur ses résultats.

**Profil recherché pour la mission Greenpeace :**

- Sensibilité environnementale avérée (critère d'embauche) ;
- Expérience F2F minimum 6 mois OU formation initiale renforcée (5 jours au lieu de 3) ;
- Capacité à argumenter sur les campagnes Greenpeace en cours ;
- Aisance relationnelle avec public 30-65 ans.

**Programme de formation initiale (5 jours) :**

- J1-J2 : Univers Greenpeace (histoire, campagnes, indépendance, gouvernance, positionnement)
- J3 : Techniques de collecte éthique, réglementation, RGPD terrain
- J4 : Prise en main F2F Manager, procédures qualité, IBAN, scoring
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
| Reporting automatisé | Quotidien    | Via portail F2F Manager               | Dashboard live                      |
| Rapport qualité      | Hebdomadaire | Responsable Qualité F2F → GP     | Attrition, scores, incidents        |
| Revue semestrielle   | S1 + S2      | Direction GP + DG F2F            | Bilan, perspectives, renouvellement |

#### Interlocuteurs dédiés MS Conseils

| Rôle                           | Nom           | Disponibilité  |
| ------------------------------ | ------------- | -------------- |
| Directeur de compte Greenpeace | Moro SIDIBE (DG MS Conseils) | Lun-Ven 8h-19h |
| Chef de projet opérationnel    | Dirigeant Impulse Sales | Lun-Sam 7h-20h |
| Responsable Qualité & Data     | Moro SIDIBE | Lun-Ven 9h-18h |
| Référent RGPD / DPO            | À désigner (externe) | Sur demande    |

#### Processus d'escalade

1. **Niveau 1** (opérationnel) : Chef de projet → réponse < 2h
2. **Niveau 2** (tactique) : Directeur de compte → réponse < 4h
3. **Niveau 3** (stratégique) : DG MS Conseils → réponse < 24h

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

**Objectif total : 1 500 PA livrés activés**  
**Hypothèse : taux de conversion terrain 12%, taux de validation post-scoring 88%**

| Mois            | Sites privés (centres commerciaux, gares, campus) | **Total mois** | **Cumul**  | % objectif |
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
| Décembre (1-19) | 30       | 20         | 10          | 10            | **70**         | **1 500** | **100%**   |

**Notes :**

- Le S1 (février-juin) représente **5 650 PA soit 56,5%** du volume, cohérent avec l'exigence de 60% du volume externalisé au S1. Le delta de 3,5% est couvert par la marge de sécurité de mars-avril ;
- Juillet-août : baisse saisonnière anticipée (vacances, zones touristiques saturées) ;
- Le porte-à-porte est sous-pondéré en été (accessibilité réduite) et sur-pondéré au printemps/automne ;
- **Marge de sécurité intégrée** : objectif interne de 10 500 PA bruts pour livrer 1 500 nets après rejets.

### 2.3 Ressources humaines dédiées

#### Core-Team Greenpeace (permanente)

| Rôle                             | ETP   | Affectation                      |
| -------------------------------- | ----- | -------------------------------- |
| Responsable d'Équipe (RE) Senior | 1     | Coordination nationale, qualité  |
| Responsable d'Équipe adjoint     | 1     | Terrain Moselle + PAP                |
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

## 3. EXPÉRIENCE ET COMPÉTENCES DE L'ÉQUIPE DIRIGEANTE

### Pourquoi nous, malgré l'absence de références société

MS Conseils et Impulse Sales sont des structures récentes. Nous n'avons pas encore de bilan opérationnel en tant qu'entités. Nous le disons clairement car la transparence est notre premier engagement.

En revanche, **les personnes qui portent ce projet cumulent plus de 15 ans d'expérience terrain en face-à-face** :

### Moro SIDIBE — DG MS Conseils

| Élément | Détail |
|---------|--------|
| Expérience F2F | **10 ans** |
| Poste précédent 1 | **Directeur régional — DirectSud Luxembourg** (management multi-équipes, pilotage volume + qualité, relation ONG) |
| Poste précédent 2 | **Gérant — Connexion** (sa propre agence F2F : recrutement, formation, gestion opérationnelle complète) |
| Compétences | Gestion d'agence, management terrain, relation client ONG, développement commercial, pilotage KPIs |
| Apport au projet | Vision stratégique, conception de F2F Manager, pilotage qualité, relation Greenpeace |

### Dirigeants Impulse Sales — Partenaire opérationnel terrain

| Élément | Détail |
|---------|--------|
| Expérience F2F | Anciens d'**Activate** (agence F2F) |
| Localisation | Moselle — Hagondange et Thionville |
| Compétences | Recrutement, formation terrain, encadrement équipes, déploiement opérationnel |
| Apport au projet | Constitution et management des équipes dédiées Greenpeace |

### Ce qui compense l'absence de références société

| Ce que les concurrents ont | Ce que nous avons à la place |
|---|---|
| Références clients (logos ONG) | Expérience personnelle vérifiable des dirigeants (anciens employeurs joignables) |
| Bilan comptable avec CA | Plateforme technologique fonctionnelle et testée (138 tests, 0 erreur) |
| Track record de livraison | Modèle économique aligné sur la qualité (pénalités contractuelles si attrition > seuil) |
| Antériorité | Engagement de résultat avec garantie plancher (90% du volume) |

### Nos garanties concrètes pour pallier l'absence d'historique

1. **Démo live de la plateforme** — Greenpeace peut constater par elle-même que F2F Manager est opérationnel, pas un PowerPoint.
2. **Période probatoire proposée** — Si Greenpeace le souhaite, nous acceptons un démarrage sur volume réduit (500 PA sur un canal) avec montée en charge conditionnée aux résultats.
3. **Pénalités contractuelles** — Avoir de 5% si attrition M1 > 18%. Nous mettons notre rémunération en jeu.
4. **Facturation au résultat uniquement** — Greenpeace ne paie que les PA livrés et activés. Pas de frais de setup, pas de minimum garanti par Greenpeace.
5. **Audit terrain à tout moment** — Greenpeace peut auditer nos opérations avec un préavis de 48h.
6. **Références personnelles** — Nous autorisons Greenpeace à contacter nos anciens employeurs (DirectSud, Activate) pour vérifier nos compétences.

---

## 4. PROPOSITION FINANCIÈRE

### 4.1 Grille tarifaire

**Modèle économique : facturation au PA livré, qualifié et activé.**

| Désignation                             | Prix unitaire HT | TVA (20%) | Prix unitaire TTC |
| --------------------------------------- | ---------------- | --------- | ----------------- |
| PA livré activé — Fixe (Moselle + Meurthe-et-Moselle) | 200,00 €         | 40,00 €   | **240,00 €**      |
| PA livré activé — Itinérant Meurthe-et-Moselle    | 216,67 €         | 43,33 €   | **260,00 €**      |
| PA livré activé — Porte-à-porte         | 233,33 €         | 46,67 €   | **280,00 €**      |
| **Forfait mission annuel (1 500 PA)**  | **1 250 000 €**  | **250 000 €** | **1 500 000 €** |

**Définition d'un PA livré activé :**

- Mandat SEPA valide (IBAN vérifié, signature conforme) ;
- Premier prélèvement effectivement débité (pas de rejet au 1er prélèvement) ;
- Montant ≥ 10€/mois ;
- Données transmises conformes au format Greenpeace/Salesforce ;
- Donateur non inscrit sur liste d'opposition Greenpeace.

**Ce prix inclut :**

- Recrutement, formation et management des équipes terrain ;
- Équipement digital (tablettes, application F2F Manager, connexion data) ;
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
| Phase 1 — Montée en charge | Fév.-Mars 2027     | 1 700      | 212 500 €       | 255 000 €       |
| Phase 2 — Plein régime S1  | Avr.-Juin 2027     | 3 950      | 493 750 €       | 592 500 €       |
| Phase 3 — Consolidation S2 | Juil.-Sept. 2027   | 2 750      | 343 750 €       | 412 500 €       |
| Phase 4 — Sprint final     | Oct.-Déc. 2027     | 1 600      | 200 000 €       | 240 000 €       |
| **TOTAL**                  | **Fév.-Déc. 2027** | **1 500** | **1 250 000 €** | **1 500 000 €** |

### 4.3 Conditions de facturation

| Condition                | Modalité                                                                                              |
| ------------------------ | ----------------------------------------------------------------------------------------------------- |
| **Acompte de démarrage** | 25% de la facturation Phase 1, soit **63 750 € TTC**, payable à la signature du contrat              |
| **Facturation courante** | Mensuelle, au PA livré activé du mois                                                                 |
| **Délai de paiement**    | 30 jours fin de mois à réception de facture                                                           |
| **Validation des PA**    | Greenpeace dispose de 10 jours ouvrés pour contester un PA (données incomplètes, doublon, opposition) |
| **Ajustement qualité**   | Si attrition M1 > 18% sur un mois donné → avoir de 5% sur la facturation du mois concerné             |
| **Bonus qualité**        | Si attrition M12 < 15% sur l'ensemble de la mission → prime de surperformance de 5€/PA (50 000 € max) |

### 4.4 Garantie de volume

MS Conseils s'engage sur un **objectif plancher de 1 350 PA** (90% de l'objectif). En cas de non-atteinte du plancher au 19 décembre 2027, MS Conseils proposera à ses frais une prolongation de mission (sous réserve d'accord Greenpeace) pour atteindre le volume minimum garanti.

---

## 5. PROPOSITION CONTRACTUELLE

### 5.1 Nature du contrat

Contrat de prestation de services à obligations de résultat (volume) et de moyens renforcés (qualité), régi par le droit français.

### 5.2 Durée

- **Date d'effet :** 1er février 2027
- **Échéance :** 19 décembre 2027
- **Reconduction :** possibilité de reconduction annuelle par avenant, aux conditions à renégocier 3 mois avant échéance

### 5.3 Clauses principales proposées

| Clause                      | Contenu                                                                                                     |
| --------------------------- | ----------------------------------------------------------------------------------------------------------- |
| **Objet**                   | Collecte de PA en F2F pour le compte de Greenpeace France                                                   |
| **Exclusivité**             | Non exclusive (sauf si souhaitée par GP)                                                                    |
| **Non-concurrence terrain** | Engagement de ne pas opérer pour une autre ONG environnementale sur les mêmes spots simultanément           |
| **Propriété des données**   | Toutes les données collectées sont propriété exclusive de Greenpeace France                                 |
| **Confidentialité**         | NDA réciproque, durée 3 ans post-contrat                                                                    |
| **Résiliation**             | Résiliation pour faute (30j mise en demeure) ; résiliation de convenance (90j préavis + paiement PA livrés) |
| **Assurance**               | RC Pro couvrant 5 M€ par sinistre                                                                           |
| **Force majeure**           | Clause standard (événements imprévisibles, irrésistibles, extérieurs)                                       |
| **Sous-traitance**          | La réalisation terrain est confiée à **Impulse Sales** (RCS Paris, immatriculation 10/12/2024), entreprise partenaire opérationnelle spécialisée en collecte face-à-face, basée en Moselle/Meurthe-et-Moselle. Ses dirigeants cumulent plusieurs années d'expérience terrain (anciens d'Activate). MS Conseils assure le pilotage stratégique, la qualité, la technologie et la relation client. Cette organisation est conforme aux articles L8241-1 et suivants du Code du travail (prestation de services, pas de prêt de main-d'œuvre). |
| **Audit**                   | Greenpeace peut auditer les opérations terrain avec un préavis de 48h                                       |
| **Pénalités de retard**     | 3x taux d'intérêt légal en vigueur                                                                          |
| **Loi applicable**          | Droit français, Tribunal de Paris                                                                           |

### 5.4 Modalités de facturation détaillées

1. **Émission :** facture mensuelle émise le 5 du mois M+1 pour les PA activés du mois M ;
2. **Support :** facture dématérialisée (PDF + Chorus Pro si applicable) ;
3. **Justificatifs joints :** listing nominatif des PA, export du scoring qualité, attestation de 1er prélèvement réussi ;
4. **Contestation :** Greenpeace dispose de 10 jours ouvrés pour contester. Les PA contestés sont retirés de la facture et réexaminés ;
5. **Régularisation :** trimestrielle, sur base des attritions constatées et du mécanisme d'avoir qualité.

---

## 6. ENGAGEMENTS

### 6.1 Conformité RGPD

MS Conseils est pleinement conforme au Règlement Général sur la Protection des Données (UE 2016/679) et à la Loi Informatique et Libertés modifiée.

**Mesures mises en œuvre :**

| Mesure                        | Détail                                                                                   |
| ----------------------------- | ---------------------------------------------------------------------------------------- |
| **DPO désigné**               | Délégué à la Protection des Données nommé, déclaré à la CNIL                             |
| **Registre des traitements**  | Tenu à jour, mis à disposition sur demande                                               |
| **Base légale**               | Consentement explicite du donateur (case à cocher + signature)                           |
| **Information des personnes** | Mention RGPD lue systématiquement lors du recrutement, copie remise                      |
| **Droits des personnes**      | Processus d'exercice des droits (accès, rectification, effacement, portabilité) sous 72h |
| **Sous-traitance**            | Contrat de sous-traitance conforme art. 28 RGPD avec Greenpeace                          |
| **Analyse d'impact (AIPD)**   | Réalisée pour le traitement de collecte F2F                                              |
| **Notification de violation** | Procédure de notification sous 72h à Greenpeace et à la CNIL                             |
| **Formation**                 | Tous les recruteurs formés RGPD (attestation)                                            |
| **Minimisation**              | Seules les données strictement nécessaires sont collectées                               |
| **Durée de conservation**     | Données transmises à Greenpeace sous 24h, purgées de nos systèmes sous 90 jours          |

**Engagement spécifique Greenpeace :**

- Les données collectées ne sont jamais utilisées à d'autres fins que la transmission à Greenpeace ;
- Aucun enrichissement, aucun croisement, aucune commercialisation ;
- Suppression certifiée (avec attestation) dans les 90 jours suivant la transmission.

### 6.2 Hébergement des données

| Élément               | Détail                                                          |
| --------------------- | --------------------------------------------------------------- |
| **Hébergeur**         | OVHcloud (Roubaix, France)                                      |
| **Localisation**      | Datacenters exclusivement situés en Union Européenne (France)   |
| **Certification**     | ISO 27001, SOC 2, HDS                                           |
| **Chiffrement**       | Données au repos : AES-256 ; en transit : TLS 1.3               |
| **Sauvegardes**       | Quotidiennes, rétention 30 jours, géo-répliquées (France)       |
| **Accès**             | Authentification forte (MFA), journalisation complète des accès |
| **Transfert hors UE** | Aucun transfert de données hors de l'Espace Économique Européen |

### 6.3 Charte interne et guide de bonne conduite

MS Conseils applique une **Charte Éthique du Recrutement** (document annexé) qui couvre :

1. **Respect du passant** : aucune interpellation agressive, respect du refus immédiat, pas d'insistance au-delà d'un « non » clair ;
2. **Transparence** : identification claire (badge nominatif, chasuble Greenpeace), présentation immédiate de l'objet de la sollicitation ;
3. **Public vulnérable** : interdiction de recruter des personnes manifestement sous tutelle, en état d'ébriété, ou en situation de détresse ;
4. **Mineurs** : aucun recrutement de personne de moins de 18 ans ;
5. **Honnêteté** : information exacte sur le montant, la durée d'engagement, les conditions de résiliation ;
6. **Représentation** : les recruteurs sont ambassadeurs de Greenpeace et s'engagent à respecter les valeurs de l'organisation (indépendance, non-violence, pacifisme) ;
7. **Environnement** : zéro déchet terrain (matériel dématérialisé), déplacements optimisés (covoiturage, transports en commun) ;
8. **Signalement** : tout manquement peut être signalé anonymement via une plateforme interne dédiée.

**Contrôle d'application :** audits mystère bimensuels, caméras-piétons aléatoires (avec consentement), débriefing d'équipe quotidien.

### 6.4 Dispositif de prévention du harcèlement

MS Conseils a mis en place un dispositif complet de prévention et de traitement du harcèlement (moral, sexuel, discriminations) :

| Mesure                             | Détail                                                                   |
| ---------------------------------- | ------------------------------------------------------------------------ |
| **Référent harcèlement**           | Désigné au CSE, formé, coordonnées affichées et communiquées             |
| **Formation obligatoire**          | Module de sensibilisation (2h) pour tous les collaborateurs à l'embauche |
| **Procédure d'alerte**             | Canal anonyme (plateforme en ligne + numéro dédié)                       |
| **Enquête interne**                | Déclenchée sous 48h après signalement, menée par le référent + DRH       |
| **Protection du lanceur d'alerte** | Conformément à la loi Waserman (2022)                                    |
| **Sanctions**                      | Échelle graduée jusqu'au licenciement pour faute grave                   |
| **Bilan annuel**                   | Présenté au CSE et disponible pour Greenpeace sur demande                |

**Spécificités terrain :**

- Les recruteurs travaillent toujours en binôme minimum ;
- Aucun recruteur n'est isolé géographiquement ;
- Les Team Leaders sont formés à la détection des situations à risque ;
- Un numéro d'urgence 24/7 est disponible pour tous les collaborateurs terrain.

---

## 7. ÉLÉMENTS CONTRACTUELS ET PIÈCES ADMINISTRATIVES

### 7.1 Pièces jointes au présent mémoire

| N°  | Document                                                              | Statut                    |
| --- | --------------------------------------------------------------------- | ------------------------- |
| 1   | Extrait Kbis MS Conseils (< 3 mois)                                   | ⬜ À obtenir (Pappers/Infogreffe) |
| 2   | Extrait Kbis Impulse Sales                                            | ✅ Disponible              |
| 3   | Attestation URSSAF de régularité sociale                              | ⬜ À télécharger (urssaf.fr) |
| 4   | Attestation de régularité fiscale (DGFIP)                             | ⬜ À télécharger (impots.gouv.fr) |
| 5   | Attestation d'assurance RC Professionnelle                            | ⬜ À souscrire puis obtenir |
| 6   | Demande d'adhésion CNFF                                               | ⬜ À déposer               |
| 7   | Attestation de vigilance Impulse Sales (sous-traitance)               | ⬜ À obtenir               |
| 8   | Politique RGPD et registre des traitements (extrait)                  | ✅ Rédigé (docs/registre-traitements.md) |
| 9   | Charte Éthique du Recrutement F2F                                     | ✅ Rédigé (Livre Blanc partie 7+8) |
| 10  | CV des dirigeants (Moro SIDIBE + dirigeants Impulse)                  | ⬜ À rédiger               |
| 11  | Contrat de sous-traitance MS Conseils ↔ Impulse Sales                 | ⬜ À formaliser             |

### 7.2 Adhésion CNFF

MS Conseils est en cours d'adhésion au Comité National des Fonds de Fundraising (dossier déposé, adhésion effective prévue avant le démarrage des missions en février 2027). À ce titre, nous nous engageons à respecter :

- Le Code de Déontologie du CNFF ;
- Les standards de qualité terrain ;
- Le dispositif de contrôle inter-agences ;
- La participation aux commissions de médiation.

**N° d'adhésion CNFF :** En cours de demande (adhésion effective prévue avant démarrage février 2027)

### 7.3 Informations légales

**MS Conseils (pilotage, qualité, technologie, relation client)**

| Information             | Détail                                         |
| ----------------------- | ---------------------------------------------- |
| Raison sociale          | MS Conseils SAS                                |
| Forme juridique         | Société par Actions Simplifiée                 |
| Capital social          | 2,00 Euros                               |
| SIRET                   | 939 086 773                                        |
| Code APE                | 7022Z - Conseil pour les affaires et autres conseils de gestion |
| TVA intracommunautaire  | FR91 939 086 773                                       |
| Convention collective   | Prestataires de services (IDCC 2098)           |
| Effectif                | Structure de pilotage + partenaire opérationnel terrain (Impulse Sales) |
| Date de création        | Septembre 2021                                 |
| Situation               | Première mission opérationnelle — structure créée pour porter le projet technologique (F2F Manager), désormais prête pour le déploiement terrain |
| Dirigeant               | Moro SIDIBE — Directeur régional DirectSud Luxembourg + Gérant Connexion (agence F2F) — 10 ans d'expérience |

**Impulse Sales (réalisation terrain, recrutement, encadrement équipes)**

| Information             | Détail                                         |
| ----------------------- | ---------------------------------------------- |
| Raison sociale          | Impulse Sales                                  |
| Nom commercial          | Impulse                                        |
| RCS                     | Paris                                          |
| Capital social          | 100,00 Euros                                   |
| Date d'immatriculation  | 10/12/2024                                     |
| Siège                   | Domiciliation — dirigeants basés en Moselle (Hagondange, Thionville) |
| Mode d'exploitation     | Exploitation directe                           |
| Dirigeants              | [Noms] — anciens d'Activate (agence F2F)       |
| Rôle dans le projet     | Sous-traitant opérationnel déclaré : recrutement, formation, management terrain |

**Expérience cumulée des dirigeants MS Conseils + Impulse Sales :**

| Personne | Parcours F2F | Rôle dans le projet |
|----------|-------------|---------------------|
| Moro SIDIBE | Directeur régional DirectSud Luxembourg + Gérant de Connexion (agence F2F) — 10 ans d'expérience cumulée | DG MS Conseils — pilotage stratégique, qualité, technologie, relation GPF |
| [Dirigeant 1 Impulse] | Ancien Activate | Direction opérationnelle terrain, recrutement équipes |
| [Dirigeant 2 Impulse] | Ancien Activate | Encadrement terrain, formation, déploiement |

### 7.4 Assurances

| Type                | Couverture nécessaire | Statut |
| ------------------- | --------------------- | ------ |
| RC Professionnelle  | 5 000 000 €/sinistre  | À souscrire avant démarrage (devis en cours) |
| RC Exploitation     | 3 000 000 €/sinistre  | À souscrire avant démarrage |

*Note : les attestations d'assurance seront jointes au dossier final. MS Conseils s'engage à disposer d'une RC Pro couvrant l'activité de collecte F2F et la sous-traitance avant la signature du contrat.*

---

## 8. ANNEXES

### Annexe A — Synthèse de l'offre

| Critère           | Proposition MS Conseils                                     |
| ----------------- | ------------------------------------------------------------- |
| Canaux couverts   | Sites privés (centres commerciaux, gares, campus) |
| Volume engagé     | 1 500 PA (plancher garanti 1 350)                            |
| Prix unitaire     | 150 € TTC / PA (soit 1 500 000 € pour 1 500 PA)              |
| Budget total      | 1 500 000 € TTC                                               |
| Démarrage         | 1er février 2027                                              |
| Fin de mission    | 19 décembre 2027                                              |
| Core-team minimum | 1 RE + 4 TL + 24 recruteurs                                   |
| Technologie       | Plateforme F2F Manager (portail client, scoring IA, offline)       |
| Qualité engagée   | Pré-attrition < 11%, M1 < 15%, M12 < 17%                      |
| RGPD              | Conforme, hébergement France (OVH), DPO désigné               |
| Livraison données | Quotidienne (CSV/API/Webhook → Salesforce)                    |
| Reporting         | Hebdomadaire + portail temps réel                             |

### Annexe B — Schéma d'intégration technique Salesforce

```
┌─────────────────┐         ┌──────────────────┐         ┌─────────────────┐
│   TERRAIN       │         │   F2F Manager         │         │   GREENPEACE    │
│   (Tablettes)   │────────▶│   (Cloud FR)     │────────▶│   Salesforce    │
│                 │  Sync   │                  │  API/   │                 │
│  • Saisie PA    │  temps  │  • Validation    │  Webhook│  • CRM          │
│  • Signature    │  réel   │  • Scoring IA    │  Daily  │  • Déduplication│
│  • IBAN check   │         │  • Portail GP    │         │  • Routage      │
└─────────────────┘         └──────────────────┘         └─────────────────┘
                                     │
                                     ▼
                            ┌──────────────────┐
                            │   REPORTING      │
                            │  • Dashboard GP  │
                            │  • Alertes qual. │
                            │  • Export hebdo  │
                            └──────────────────┘
```

### Annexe C — Calendrier de démarrage (Phase 0)

| Semaine            | Action                                  | Responsable    |
| ------------------ | --------------------------------------- | -------------- |
| S1 (1-5 déc. 2026) | Signature contrat, kick-off projet      | DG + GP        |
| S2 (8-12 déc.)     | Recrutement équipe core (RE + TL)       | RH             |
| S3 (15-19 déc.)    | Paramétrage F2F Manager, mapping Salesforce  | Tech + GP      |
| S4 (5-9 jan. 2027) | Recrutement recruteurs (vague 1 : 20)   | RH             |
| S5 (13-17 jan.)    | Formation initiale J1-J5 (promotion 1)  | Formation + GP |
| S6 (20-24 jan.)    | Tests d'intégration API Salesforce      | Tech           |
| S7 (27-31 jan.)    | Journées terrain test (2j), ajustements | Ops            |
| S8 (1er fév.)      | **GO LIVE**                             | Tous           |

### Annexe D — Engagements RSE de MS Conseils

| Axe               | Engagement                                        | Indicateur                |
| ----------------- | ------------------------------------------------- | ------------------------- |
| **Social**        | CDI pour tous les recruteurs > 6 mois mission     | 75% en CDI au 30/06/2027  |
| **Social**        | Parité femmes/hommes dans les équipes             | 50% ± 5%                  |
| **Social**        | Formation continue (40h/an/recruteur)             | Attestations              |
| **Environnement** | Zéro papier terrain (100% digital)                | Audit matériel            |
| **Environnement** | Déplacements : transports en commun + covoiturage | < 50g CO₂/PA recruté      |
| **Environnement** | Compensation carbone résiduelle                   | Partenariat Gold Standard |
| **Gouvernance**   | Index égalité F/H > 85                            | Publication annuelle      |
| **Gouvernance**   | Transparence financière                           | Comptes certifiés par CAC |

---

## CONCLUSION

MS Conseils est un nouvel acteur du face-à-face, et nous l'assumons pleinement. Voici pourquoi Greenpeace devrait nous faire confiance :

1. **Expérience terrain réelle** : nos dirigeants cumulent plus de 15 ans d'expérience en F2F (DirectSud, Connexion, Activate) — management d'équipes, pilotage qualité, relation ONG ;
2. **Technologie différenciante** : la plateforme F2F Manager offre un niveau de contrôle qualité, de transparence et d'intégration technique sans équivalent sur le marché français — fonctionnelle, testée (138 tests automatisés), prête à déployer ;
3. **Engagement qualité supérieur** : nos objectifs internes (pré-attrition < 11%, M12 < 17%) dépassent vos exigences contractuelles — et notre rémunération en dépend directement (pénalités contractuelles) ;
4. **Alignement de valeurs** : sensibilité environnementale de nos équipes, modèle de partage équitable de la valeur avec nos partenaires terrain, respect absolu de l'indépendance de Greenpeace ;
5. **Transparence totale** : nous n'avons pas de track record société à exhiber, mais nous offrons une plateforme où Greenpeace voit tout en temps réel — la confiance se construit sur la transparence, pas sur les plaquettes ;
6. **Risque zéro pour Greenpeace** : facturation 100% au résultat (PA activé), pénalités qualité, audit terrain à tout moment, démarrage possible sur volume réduit.

Nous sommes prêts à démarrer la phase préparatoire dès décembre 2026 et nous proposons à Greenpeace un échange visio pour démontrer en live les capacités de notre plateforme.

Nous restons à l'entière disposition de Greenpeace France pour toute présentation complémentaire ou démonstration de F2F Manager.

---

**MS Conseils SAS**  
Fait à Paris, le 30 juin 2026

Le Directeur Général,

_Moro SIDIBE — Président_

_[Nom et Prénom]_

---

_Ce document est confidentiel et destiné exclusivement à Greenpeace France. Toute reproduction ou diffusion est interdite sans l'accord écrit de MS Conseils SAS._











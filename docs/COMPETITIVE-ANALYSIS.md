# Analyse Concurrentielle — F2F Manager

## Résumé exécutif

F2F Manager se positionne sur un segment **non couvert** par les acteurs existants du marché fundraising : le **pilotage opérationnel et qualité du terrain face-to-face**.

Les solutions existantes (iRaiser, Salesforce NPSP, Bloomerang, etc.) couvrent la collecte digitale et le CRM donateurs, mais aucune ne gère spécifiquement la chaîne de valeur F2F : recrutement terrain → qualification → suivi attrition → facturation prestataire.

---

## Cartographie concurrentielle

### Acteurs analysés

| Acteur                    | Fondé | Focus                                                     | Clients       | Tarif estimé                      |
| ------------------------- | ----- | --------------------------------------------------------- | ------------- | --------------------------------- |
| **iRaiser**               | 2012  | Fundraising digital (formulaires, P2P, crowdfunding, CRM) | 900+          | Sur devis (estimé 500-3000€/mois) |
| **Salesforce NPSP**       | 2000  | CRM généraliste adapté nonprofit                          | 40 000+       | 60-300€/user/mois                 |
| **Bloomerang**            | 2012  | CRM donateurs + rétention                                 | 15 000+       | 79-349$/mois                      |
| **Kentaa**                | 2011  | Peer-to-peer, événements NL/BE                            | 300+          | Sur devis                         |
| **Fundraise Up**          | 2017  | Optimisation conversion dons en ligne                     | 1 000+        | % sur donations                   |
| **ONG Conseil** (interne) | 1996  | Outils internes prestataire F2F                           | Usage interne | N/A                               |
| **F2F Manager**           | 2027  | Pilotage terrain F2F + qualité                            | Nouveau       | 199-1499€/mois                    |

---

## Matrice fonctionnelle détaillée

### Collecte & Digital

| Fonctionnalité               | iRaiser | Salesforce | Bloomerang | F2F Manager |
| ---------------------------- | ------- | ---------- | ---------- | ----------- |
| Formulaires de dons en ligne | ✅      | Via plugin | ❌         | ❌          |
| Peer-to-peer fundraising     | ✅      | ❌         | ❌         | ❌          |
| Crowdfunding                 | ✅      | ❌         | ❌         | ❌          |
| Événements / Ticketing       | ✅      | ❌         | ❌         | ❌          |
| 30+ moyens de paiement       | ✅      | Via Stripe | ❌         | SEPA/IBAN   |

### CRM & Données donateurs

| Fonctionnalité            | iRaiser  | Salesforce | Bloomerang | F2F Manager |
| ------------------------- | -------- | ---------- | ---------- | ----------- |
| Fiches contacts enrichies | ✅       | ✅         | ✅         | Basique     |
| Segmentation RFMC         | ✅       | ✅         | ✅         | ❌          |
| Reçus fiscaux auto        | ✅       | Via plugin | ✅         | ❌          |
| Scoring donateurs         | ✅       | Basique    | ✅         | ❌          |
| Intégrations CRM tiers    | ✅ (30+) | Natif      | 10+        | Export CSV  |
| Historique interactions   | ✅       | ✅         | ✅         | ✅          |

### Terrain F2F (notre marché)

| Fonctionnalité                       | iRaiser | Salesforce | Bloomerang | F2F Manager |
| ------------------------------------ | ------- | ---------- | ---------- | ----------- |
| Gestion campagnes F2F                | ❌      | Possible*  | ❌         | ✅          |
| Planning missions terrain            | ❌      | ❌         | ❌         | ✅          |
| Check-in/out géolocalisé             | ❌      | ❌         | ❌         | ✅          |
| Scoring qualité adhésion (1/3/6/12M) | ❌      | ❌         | ❌         | ✅          |
| Prédiction attrition algorithmique   | ❌      | ❌         | Indicateur | ✅          |
| Coût ajusté par qualité              | ❌      | ❌         | ❌         | ✅          |
| Performance par recruteur            | ❌      | ❌         | ❌         | ✅          |
| Facturation 260€/adhésion            | ❌      | ❌         | ❌         | ✅          |
| Simulation marge P&L                 | ❌      | ❌         | ❌         | ✅          |
| Multi-tenant (agence → ONG)          | Partiel | ✅         | ❌         | ✅          |
| Mode offline (terrain)               | ❌      | App mobile | ❌         | ✅ (PWA)    |
| Portail client ONG                   | ❌      | Possible*  | ❌         | ✅          |

*Salesforce peut techniquement tout faire, mais nécessite 50-100K€ d'intégration custom.

---

## Forces et faiblesses par acteur

### iRaiser

- **Force** : Leader digital fundraising en Europe, 900+ clients, produit mature
- **Faiblesse** : Zéro couverture du terrain F2F, pas de scoring attrition temps réel
- **Menace pour nous** : Pourrait développer un module F2F (mais pas leur ADN)
- **Opportunité** : Partenariat / intégration (leurs clients ONG ont besoin de nous)

### Salesforce NPSP

- **Force** : Tout est customisable, écosystème massif
- **Faiblesse** : Coût prohibitif (60-300€/user × 50 users = 3000-15000€/mois), complexité
- **Menace pour nous** : Une agence riche pourrait customiser Salesforce
- **Opportunité** : Nos clients sont trop petits pour Salesforce, on est 10x moins cher

### Bloomerang

- **Force** : Bon sur la rétention donateurs, UX simple
- **Faiblesse** : US-only, pas de SEPA, pas de F2F terrain, pas de facturation prestataire
- **Menace pour nous** : Faible (pas le même marché géographique ni le même segment)
- **Opportunité** : Aucune — marchés différents

### Outils internes agences (Excel, Access, Google Sheets)

- **Force** : Gratuit, flexible, pas de dépendance
- **Faiblesse** : Pas de scoring, pas temps réel, erreurs, pas scalable, pas partageable ONG
- **Menace pour nous** : Inertie du "on a toujours fait comme ça"
- **Opportunité** : Cible n°1 pour le remplacement, argument ROI facile

---

## Notre avantage concurrentiel (MOAT)

### 1. Vertical unique

Personne ne fait du SaaS vertical pour le **process F2F** spécifiquement. Les CRM fundraising gèrent les donateurs après la collecte. Nous gérons la collecte elle-même.

### 2. Quality Engine

Le scoring attrition en temps réel n'existe nulle part. iRaiser a un "tableau de survie" rétrospectif. Nous avons un scoring **prédictif** qui permet d'agir avant la perte.

### 3. Double positionnement

- **Pour les agences F2F** : outil de pilotage terrain + facturation
- **Pour les ONG** : portail de transparence + reporting qualité

Aucun concurrent n'a cette double casquette.

### 4. Time-to-value

- iRaiser : onboarding 65 jours
- Salesforce : 3-6 mois de projet
- F2F Manager : **48h**, données visibles immédiatement

### 5. Pricing accessible

- Salesforce : 3000-15000€/mois pour une agence de 50 users
- iRaiser : 500-3000€/mois (estimation)
- F2F Manager : **199-1499€/mois** (tout compris)

---

## Stratégie de positionnement

### Court terme (0-6 mois) : Complément à iRaiser

> "iRaiser gère vos dons en ligne. F2F Manager gère la qualité de votre terrain."

- Ne pas attaquer iRaiser frontalement
- Se positionner comme la brique manquante
- Proposer un export vers iRaiser CRM
- Cibler les ONG qui utilisent iRaiser mais n'ont rien pour le F2F

### Moyen terme (6-18 mois) : Alternative pour les moyennes orgas

> "Tout-en-un terrain + suivi, sans la complexité d'un CRM généraliste."

- Pour les ONG qui n'ont pas les moyens d'iRaiser + un outil terrain
- Pour les agences F2F qui veulent professionnaliser sans investir 100K€
- Argument : "Un seul outil au lieu de trois (Excel + iRaiser + téléphone)"

### Long terme (18+ mois) : Standard du marché F2F

> "F2F Manager est devenu le standard de pilotage terrain en Europe."

- 50+ clients = position dominante sur le segment
- Les ONG l'exigent dans les appels d'offres
- Acquisition possible par iRaiser, Salesforce, ou un PE

---

## Phrase à retenir pour les RDV

> "iRaiser est excellent pour transformer un visiteur web en donateur. Nous sommes excellents pour transformer une signature terrain en donateur qui reste 3 ans."

---

## Sources

- iRaiser.com — Analyse des fonctionnalités (juin 2026)
- SOFII.org — "How to reduce F2F attrition in the first 90 days"
- Marché F2F Europe estimé à 2Mds€/an (sources sectorielles)

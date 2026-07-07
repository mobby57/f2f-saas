# Partie 9 — Cadre contractuel

---

## 9.1 Architecture contractuelle

L'écosystème MS Conseil repose sur un ensemble de contrats articulés entre eux, formant une architecture cohérente où chaque relation est formalisée.

### Vue d'ensemble

```
┌─────────────────────────────────────────────────────────────────┐
│                         ASSOCIATION                              │
│                                                                 │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  CONTRAT CADRE DE CAMPAGNE                                │  │
│  │  (Association ↔ MS Conseil)                               │  │
│  └───────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                         MS CONSEIL                               │
│                                                                 │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  CONTRAT DE PARTENARIAT RÉSEAU                            │  │
│  │  (MS Conseil ↔ Partenaire)                                │  │
│  │  + Charte qualité (annexe)                                │  │
│  │  + Licence SaaS (annexe)                                  │  │
│  │  + DPA - Data Processing Agreement (annexe)               │  │
│  └───────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    ENTREPRISE PARTENAIRE                         │
│                                                                 │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │  CONTRAT DE TRAVAIL                                       │  │
│  │  (Partenaire ↔ Salarié/Recruteur)                         │  │
│  │  → Responsabilité exclusive du partenaire                 │  │
│  └───────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

### Principe fondamental : pas de lien de subordination indirect

MS Conseil ne donne aucune instruction directe aux salariés des partenaires. Le lien de subordination existe exclusivement entre le partenaire (employeur) et ses salariés. MS Conseil :

- Définit des standards (quoi atteindre).
- Fournit des outils (comment mesurer).
- N'intervient jamais sur le management opérationnel (comment faire au quotidien).

Ce principe protège juridiquement toutes les parties contre les risques de requalification (prêt de main-d'œuvre illicite, marchandage, co-emploi).

---

## 9.2 Contrat cadre de campagne (Association ↔ MS Conseil)

### Nature

Contrat de prestation de services par lequel MS Conseil s'engage à organiser et piloter une campagne de collecte de fonds face-à-face pour le compte de l'association.

### Clauses essentielles

| Clause | Contenu type |
|--------|-------------|
| **Objet** | Description de la campagne (cause, cible, zone, période, volume attendu) |
| **Obligations MS Conseil** | Sélection et affectation des partenaires, pilotage qualité, reporting, respect des seuils |
| **Obligations association** | Fourniture des éléments de la cause, validation des supports, paiement des factures |
| **Prix** | Prix par adhésion validée (260 € de référence), conditions de facturation |
| **Qualité** | Seuils de survie engagés, mécanisme de bonus/malus si applicable |
| **Durée** | Durée de la campagne + période de suivi qualité (12 mois post-signature) |
| **Résiliation** | Conditions de résiliation anticipée (préavis, indemnités) |
| **Confidentialité** | Protection des données de l'association et de ses donateurs |
| **RGPD** | Qualification des rôles (responsable conjoint / sous-traitant), DPA annexé |
| **Responsabilité** | Plafond, exclusions, assurance |
| **Propriété des données** | Les données donateurs appartiennent à l'association |

### Engagements de résultat vs obligations de moyens

- **Obligation de moyens renforcée** sur la qualité des adhésions : MS Conseil s'engage à mettre en œuvre tous les outils et processus décrits dans ce Livre Blanc.
- **Engagement de résultat** sur la conformité réglementaire : RGPD, droit de rétractation, validité des mandats SEPA.
- **Pas d'engagement de volume** : le nombre d'adhésions signées dépend de facteurs exogènes (météo, zone, réceptivité du public).

---

## 9.3 Contrat de partenariat réseau (MS Conseil ↔ Partenaire)

### Nature

Contrat-cadre de collaboration commerciale par lequel le partenaire intègre le réseau MS Conseil et s'engage à réaliser des missions terrain selon les standards du réseau.

### Clauses essentielles

| Clause | Contenu type |
|--------|-------------|
| **Objet** | Intégration au réseau, réalisation de missions terrain, utilisation de la plateforme |
| **Durée** | Durée indéterminée, avec période probatoire de 3 mois |
| **Indépendance** | Affirmation explicite de l'indépendance juridique du partenaire |
| **Charte qualité** | Annexée, valeur contractuelle, respect obligatoire |
| **Affectation des missions** | Mécanisme d'affectation, critères, pas de garantie de volume |
| **Rémunération** | Rétrocession par adhésion validée (230 €), mécanisme bonus/malus |
| **Facturation** | Modalités, délais de paiement (30 jours), facturation mensuelle |
| **Certification** | Niveaux, critères, conséquences |
| **Non-concurrence** | Limitée aux campagnes du réseau pendant la durée + 12 mois après sortie |
| **Non-sollicitation** | Interdiction de débaucher les salariés d'autres partenaires (12 mois) |
| **Confidentialité** | Données réseau, méthodes, algorithmes, données associations |
| **Résiliation** | Préavis de 6 mois, résiliation pour faute immédiate (cas listés) |
| **Propriété intellectuelle** | La plateforme et ses développements restent propriété de MS Conseil |

### Annexes contractuelles obligatoires

1. **Charte qualité et RSE** — Engagements détaillés (cf. Partie 7).
2. **Licence SaaS** — Conditions d'utilisation de F2F Manager (cf. section 9.4).
3. **Data Processing Agreement (DPA)** — Traitement des données personnelles sous-traité.
4. **Grille tarifaire** — Prix, commissions, bonus, pénalités.
5. **Code de conduite terrain** — Règles comportementales des recruteurs.

---

## 9.4 Licence SaaS (conditions d'utilisation de F2F Manager)

### Droits concédés

- Droit d'accès non exclusif à la plateforme F2F Manager.
- Droit d'utilisation pour les besoins du réseau MS Conseil uniquement.
- Nombre d'utilisateurs selon le plan souscrit.
- Accès aux mises à jour et nouvelles fonctionnalités incluses dans le plan.

### Restrictions

- Pas de droit de copie, modification, décompilation ou ingénierie inverse.
- Pas d'utilisation en dehors du cadre réseau MS Conseil.
- Pas de sous-licence à des tiers.
- Pas d'extraction massive de données à des fins concurrentielles.

### Niveaux de service (SLA)

| Plan | Disponibilité | Support | Temps de réponse |
|------|--------------|---------|-----------------|
| Starter | 99 % | Email (J+1) | 48h |
| Pro | 99,5 % | Email + chat (heures ouvrées) | 24h |
| Enterprise | 99,9 % | Email + chat + tel (24/7 critique) | 4h (critique), 12h (majeur) |

### Réversibilité

En cas de fin de contrat (quelle qu'en soit la cause) :

- Le partenaire dispose de 30 jours pour exporter ses données propres (format CSV/JSON).
- MS Conseil fournit une assistance raisonnable à l'export.
- Au-delà de 30 jours, les données sont archivées puis supprimées selon la politique de rétention.
- Les données mutualisées (scores réseau, benchmarks) ne sont pas exportables.

---

## 9.5 Data Processing Agreement (DPA)

### Qualification des rôles

| Relation | Responsable de traitement | Sous-traitant |
|----------|---------------------------|---------------|
| Association ↔ MS Conseil | Association (données donateurs) | MS Conseil |
| MS Conseil ↔ Partenaire | MS Conseil (données réseau) | Partenaire (saisie terrain) |
| Partenaire ↔ Salarié | Partenaire (données RH) | — (pas de sous-traitance) |

### Obligations du sous-traitant (MS Conseil vis-à-vis des associations)

Conformément à l'article 28 du RGPD :

- Traiter les données uniquement sur instructions documentées.
- Garantir la confidentialité (engagement de chaque personne ayant accès).
- Mettre en œuvre les mesures techniques et organisationnelles appropriées.
- Ne pas recruter de sous-traitant ultérieur sans autorisation écrite.
- Aider le responsable de traitement à répondre aux demandes des personnes.
- Supprimer ou restituer les données en fin de contrat.
- Mettre à disposition les informations nécessaires aux audits.
- Notifier toute violation dans un délai de 24h.

### Sous-traitants ultérieurs

MS Conseil tient à jour la liste de ses sous-traitants ultérieurs :

| Sous-traitant | Finalité | Localisation | Garanties |
|---------------|----------|-------------|-----------|
| Hébergeur cloud (à définir) | Infrastructure | UE | Certifié ISO 27001, HDS si applicable |
| Brevo | Emails transactionnels | UE (France) | Conforme RGPD, DPA signé |
| Twilio | SMS | USA + UE | Clauses contractuelles types |

Toute modification de cette liste est notifiée aux associations avec un préavis de 30 jours et un droit d'opposition.

---

## 9.6 Propriété intellectuelle

### Ce qui appartient à MS Conseil

| Élément | Nature du droit |
|---------|-----------------|
| Plateforme F2F Manager (code source) | Droit d'auteur exclusif |
| Algorithmes et modèles IA | Droit d'auteur + secret des affaires |
| Méthodologies et processus documentés | Savoir-faire protégé |
| Marque MS Conseil et logo | Marque déposée |
| Base de données agrégée réseau | Droit sui generis du producteur de BDD |
| Documentation et formations | Droit d'auteur |

### Ce qui appartient au partenaire

| Élément | Nature du droit |
|---------|-----------------|
| Données opérationnelles propres | Propriété du partenaire |
| Marque et identité du partenaire | Propriété du partenaire |
| Méthodes de management internes | Savoir-faire propre |
| Relations employeur-salarié | Responsabilité exclusive |

### Ce qui appartient à l'association

| Élément | Nature du droit |
|---------|-----------------|
| Données des donateurs | Responsable de traitement |
| Éléments de la cause (logo, visuels, argumentaire) | Propriété de l'association |
| Résultats de campagne (données brutes) | Propriété de l'association |

### Licence croisée

- MS Conseil accorde au partenaire un droit d'usage de sa marque pour les besoins du réseau.
- Le partenaire autorise MS Conseil à utiliser ses résultats (anonymisés) pour le benchmark réseau.
- L'association autorise MS Conseil à utiliser son logo dans les supports terrain (pendant la campagne).

---

## 9.7 Confidentialité

### Informations confidentielles

Sont considérées comme confidentielles :

- Les conditions tarifaires spécifiques de chaque contrat.
- Les algorithmes et modèles prédictifs de MS Conseil.
- Les données individuelles de performance des partenaires.
- Les données des donateurs.
- Les stratégies commerciales et la roadmap produit de MS Conseil.
- Toute information expressément désignée comme confidentielle.

### Durée de l'obligation

- Pendant la durée du contrat.
- 3 ans après la fin du contrat (5 ans pour les données personnelles et les secrets industriels).

### Exceptions

L'obligation de confidentialité ne s'applique pas aux informations :

- Déjà dans le domaine public (sans faute de la partie réceptrice).
- Reçues licitement d'un tiers non tenu au secret.
- Développées indépendamment.
- Dont la divulgation est imposée par la loi ou une autorité compétente.

---

## 9.8 Responsabilité et assurances

### Limitation de responsabilité de MS Conseil

- **Plafond :** La responsabilité totale de MS Conseil est plafonnée au montant des sommes versées par le partenaire au cours des 12 derniers mois.
- **Exclusions :** Dommages indirects, perte de chiffre d'affaires, perte de données non sauvegardées.
- **Force majeure :** Les événements de force majeure suspendent les obligations.

### Responsabilité du partenaire

Le partenaire est seul responsable :

- Du respect du droit du travail vis-à-vis de ses salariés.
- De la qualité de l'interaction terrain (sous réserve du respect des standards).
- De la véracité des données qu'il saisit dans la plateforme.
- Des conséquences de ses décisions managériales.

### Assurances requises

| Partie | Assurance | Minimum |
|--------|-----------|---------|
| MS Conseil | RC Pro | 1 M€ par sinistre |
| MS Conseil | Cyber-risques | 500 k€ |
| Partenaire | RC Pro | 500 k€ par sinistre |
| Partenaire | RC Exploitation | Selon activité |

---

## 9.9 Résiliation et conséquences

### Modes de résiliation

| Mode | Préavis | Conditions |
|------|---------|-----------|
| Résiliation ordinaire (partenaire) | 6 mois | Libre, sans motif |
| Résiliation ordinaire (MS Conseil) | 6 mois | Motivée (réorganisation réseau, cessation d'activité) |
| Résiliation pour faute (MS Conseil) | Immédiate | Faute grave listée (fraude, non-conformité critique, impayés > 60 jours) |
| Résiliation pour faute (partenaire) | 30 jours | Manquement grave de MS Conseil (indisponibilité > SLA × 3, non-paiement) |

### Conséquences de la fin du contrat

| Obligation | Durée post-contrat |
|-----------|-------------------|
| Confidentialité | 3 à 5 ans |
| Non-concurrence | 12 mois |
| Non-sollicitation | 12 mois |
| Restitution des données | 30 jours |
| Missions en cours | Achèvement obligatoire |
| Paiements en souffrance | Exigibles immédiatement |

---

## 9.10 Droit applicable et juridiction

- **Droit applicable :** Droit français.
- **Clause de médiation préalable :** Obligatoire avant toute action judiciaire (CMAP ou équivalent).
- **Juridiction compétente :** Tribunal de Commerce de Paris (en cas d'échec de la médiation).
- **Clause d'arbitrage** (optionnelle pour Enterprise) : Arbitrage CCI pour les litiges > 100 k€.

---

## 9.11 Évolution du cadre contractuel

### Principes d'évolution

- Les conditions générales peuvent être modifiées une fois par an maximum.
- Toute modification est communiquée avec un préavis de 90 jours.
- Les modifications ne s'appliquent pas aux contrats en cours avant leur renouvellement.
- Les modifications significatives (tarifs, obligations) suivent la procédure de concertation (Partie 3).

### Versioning

Chaque version du contrat-cadre est numérotée et datée. L'historique des versions est accessible aux partenaires. La version applicable est toujours celle signée par le partenaire, jusqu'à son acceptation explicite d'une version ultérieure.

---

*Fin de la Partie 9 — Cadre contractuel*

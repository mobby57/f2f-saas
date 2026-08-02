# ADR-005 : Modèle orchestrateur multi-PME

**Date** : Novembre 2024  
**Statut** : Acceptée

## Contexte

Le positionnement de F2F Manager est unique : ce n'est pas un outil pour UNE agence, mais l'infrastructure d'un RÉSEAU d'agences indépendantes pilotées par MS Conseil (l'orchestrateur).

Cela implique :
- Un contrat ONG → MS Conseil → réparti entre N PME partenaires
- Une attribution automatique selon des critères qualité
- Un bonus/malus qualité transparent
- Une facturation avec rétrocession automatique

## Décision

Implémenter un **modèle plateforme orchestrateur** avec :
1. Contrats ONG signés par MS Conseil (pas par les PME)
2. Attribution automatique basée sur 6 critères pondérés
3. Règle des 40% max (aucune PME ne reçoit plus de 40% d'un contrat)
4. Certification automatique (Bronze → Platinum)
5. Facturation consolidée avec rétrocession progressive

## Alternatives écartées

| Alternative | Raison du rejet |
|------------|-----------------|
| Marketplace libre (les PME postulent) | Pas de contrôle qualité, race to the bottom sur les prix |
| Franchise unique | Pas de diversité, risque concentration, scalabilité limitée |
| Simple agrégateur (listing) | Pas de valeur ajoutée, pas de qualité garantie |
| Modèle Uber (commission variable) | Incentive mal aligné — volume > qualité |

## Conséquences

**Positif :**
- Différenciateur unique (aucun concurrent ne fait ça)
- Alignement des incitations : qualité = plus de contrats = plus de revenus
- Scalabilité : ajouter une PME = ajouter de la capacité sans recrutement
- Transparence : l'ONG voit la qualité de chaque partenaire

**Négatif :**
- Complexité technique (matching, attribution, facturation multi-parties)
- Complexité juridique (contrat tripartite, responsabilité)
- Dépendance au volume de contrats ONG pour rémunérer le réseau
- Cold-start : il faut des PME ET des ONG dès le départ

**Mitigations :**
- Démarrage avec 1-2 ONG pilotes (Greenpeace, MdM) + 2-3 PME
- Attribution supervisée au début (mode "supervised" puis "auto")
- Contrat-type validé juridiquement avant lancement
- Livre Blanc comme référentiel de gouvernance partagé

# Partie 6 — Intelligence artificielle : Principes et applications

---

## 6.1 Positionnement de l'IA dans l'écosystème

L'intelligence artificielle au sein de MS Conseil n'est pas un argument marketing. C'est un **outil d'aide à la décision** qui amplifie les compétences humaines sans s'y substituer.

### Ce que l'IA fait

- **Prédire** : anticiper les risques d'attrition avant qu'ils ne se matérialisent.
- **Scorer** : évaluer objectivement la qualité d'une adhésion, d'un recruteur, d'une campagne.
- **Optimiser** : recommander les meilleures zones, les meilleurs horaires, les meilleures affectations.
- **Alerter** : détecter les anomalies et les dérives avant qu'elles ne deviennent des problèmes.
- **Automatiser** : exécuter les tâches répétitives à faible valeur ajoutée (relances, rapports, classifications).

### Ce que l'IA ne fait pas

- **Décider seule** : aucune décision impactant un humain (exclusion, sanction, rémunération) n'est prise par un algorithme sans validation humaine.
- **Remplacer le terrain** : l'IA ne recrute pas de donateurs. Elle aide ceux qui le font à mieux travailler.
- **Surveiller les individus** : l'IA analyse des patterns agrégés, pas des comportements individuels intrusifs.
- **Discriminer** : les modèles sont audités pour s'assurer qu'ils ne reproduisent pas de biais protégés.

---

## 6.2 Le Quality Engine : intelligence prédictive au service de la qualité

### Principe fondamental

Chaque adhésion est un engagement financier dans la durée (prélèvement mensuel). Sa valeur réelle pour l'association ne se mesure pas à la signature mais au maintien dans le temps. Le Quality Engine quantifie cette valeur réelle.

### Mécanisme de scoring

**Jalons de survie :**

Le système mesure la rétention de chaque adhésion à 4 points de contrôle :

| Jalon | Délai | Signification |
|-------|-------|---------------|
| M+1 | 1 mois après signature | Le 1er prélèvement est passé |
| M+3 | 3 mois | Confirmation de l'engagement initial |
| M+6 | 6 mois | Stabilisation du donateur |
| M+12 | 12 mois | Adhésion pérenne |

**Calcul du taux de survie :**

```
survivalRate = nombre de jalons validés / 4
```

Une adhésion qui a passé les 4 jalons a un taux de survie de 100 %. Une adhésion qui n'a passé que le premier jalon a un taux de 25 %.

**Classification de risque :**

| Taux de survie | Risque | Interprétation |
|----------------|--------|----------------|
| ≥ 75 % | LOW | Adhésion saine, peu de risque d'annulation |
| 50 % – 74 % | MEDIUM | Adhésion fragile, surveillance recommandée |
| < 50 % | HIGH | Adhésion à risque, action corrective nécessaire |

**Coût ajusté par la qualité :**

Pour refléter le coût réel d'une adhésion en tenant compte de sa probabilité de survie :

```
adjustedCost = 260 € / max(0.5, survivalRate)
```

Exemples :
- Adhésion à 100 % de survie : coût ajusté = 260 € (valeur nominale).
- Adhésion à 75 % de survie : coût ajusté = 347 € (il faut 1,33 adhésion pour en avoir une qui dure).
- Adhésion à 50 % de survie : coût ajusté = 520 € (il faut 2 adhésions pour en avoir une qui dure).

Ce calcul rend visible le coût caché de la mauvaise qualité.

### Agrégation multi-niveaux

Le Quality Engine agrège les scores à plusieurs niveaux :

| Niveau | Usage |
|--------|-------|
| Par adhésion | Suivi individuel, alerte précoce |
| Par recruteur | Évaluation de la qualité de travail |
| Par équipe | Performance collective |
| Par campagne | Résultat pour l'association |
| Par partenaire | Benchmark réseau, certification |
| Réseau global | Indicateur de santé de l'écosystème |

---

## 6.3 Prédiction d'attrition

### Modèle actuel (v1) — Régression logistique

Le modèle de prédiction d'attrition utilise les variables suivantes pour estimer la probabilité d'annulation :

**Variables d'entrée :**
- Ancienneté de l'adhésion (jours depuis signature).
- Montant mensuel du prélèvement.
- Résultat de l'appel de bienvenue (contacté / non-contacté / négatif).
- Résultat du 1er prélèvement (succès / échec / 2e tentative).
- Canal de recrutement (rue / porte-à-porte / événement).
- Jour et heure de la signature.
- Score du recruteur (qualité historique).

**Sortie :**
- Probabilité d'attrition à 3 mois (0 à 1).
- Classification (LOW / MEDIUM / HIGH).
- Facteurs contributifs principaux (explicabilité).

### Modèle cible (v2) — Machine Learning avancé

L'évolution prévue intègre :

- **Modèles ensemblistes** (Random Forest, XGBoost) pour capturer les interactions non-linéaires.
- **Données enrichies** : météo le jour de la signature, densité de la zone, historique de la campagne, saisonnalité.
- **Apprentissage continu** : le modèle se recalibre automatiquement à mesure que de nouvelles données de rétention arrivent.
- **A/B testing** : comparaison en continu des performances du modèle v1 vs v2.

---

## 6.4 Optimisation opérationnelle par l'IA

### Optimisation des zones

L'IA analyse les performances historiques par zone géographique pour recommander :

- Les zones à fort potentiel (taux de conversion élevé + qualité élevée).
- Les zones à éviter (saturation, faible réceptivité, risque réputationnel).
- Les horaires optimaux par zone.
- La densité d'équipe recommandée.

### Recommandation d'affectation

En fonction des profils de recruteurs et des caractéristiques des campagnes, l'IA peut suggérer :

- L'affectation optimale recruteur → campagne (matching compétences/cause).
- La taille d'équipe idéale par mission.
- Les rotations pour éviter l'usure.

### Détection d'anomalies

Le système surveille en continu :

- Les pics d'attrition inhabituels (alerte qualité).
- Les écarts de performance soudains (alerte management).
- Les patterns de fraude potentielle (signatures suspectes, IBAN invalides, doublons).
- Les dérives de conformité (horaires anormaux, géolocalisation incohérente).

---

## 6.5 Automatisations intelligentes

### Onboarding donateur adaptatif

L'IA personnalise le parcours post-signature en fonction du profil de risque :

| Risque prédit | Parcours adapté |
|---------------|-----------------|
| LOW | Séquence standard (confirmation → kit → rappel) |
| MEDIUM | Ajout d'un appel de réassurance à J+10 |
| HIGH | Appel prioritaire à J+2, SMS personnalisé, suivi renforcé |

### Rapports intelligents

- Génération automatique de rapports hebdomadaires personnalisés par rôle.
- Mise en évidence des points d'attention (pas juste des chiffres, des recommandations).
- Comparaison automatique avec la période précédente et le benchmark réseau.

### Alertes prédictives

Plutôt que d'alerter quand un problème est avéré, le système alerte quand un problème est **probable** :

- « L'attrition de cette campagne dépasse la tendance habituelle à ce stade. Risque de dépassement du seuil à M+3. »
- « La productivité de cette équipe est en baisse depuis 5 jours. Facteurs possibles : zone saturée, météo défavorable, recruteur absent. »

---

## 6.6 Principes éthiques de l'IA

### Transparence algorithmique

- Tout score ou classification est accompagné de son **explication** (quels facteurs ont contribué et dans quelle mesure).
- Les utilisateurs peuvent accéder à la documentation du modèle (inputs, logique, limites).
- Les associations peuvent demander un audit des algorithmes qui les concernent.

### Non-discrimination

- Les modèles n'utilisent jamais de variables protégées (âge, genre, origine, religion du donateur ou du recruteur).
- Un audit de biais est réalisé à chaque mise à jour du modèle.
- Si un biais est détecté, le modèle est retiré jusqu'à correction.

### Proportionnalité

- Le niveau de "surveillance algorithmique" est proportionné à l'enjeu.
- Les données individuelles ne sont jamais utilisées pour du scoring RH (c'est la responsabilité de l'employeur partenaire, pas de MS Conseil).
- Le droit à l'erreur existe : un mauvais mois ne détruit pas un historique.

### Droit au recours

- Tout partenaire ou recruteur peut contester un score ou une classification.
- La contestation déclenche une revue humaine dans un délai de 15 jours.
- Si l'algorithme est en erreur, correction rétroactive et analyse de la cause.

### Sobriété

- On n'utilise pas l'IA quand une règle simple suffit.
- On ne collecte pas de données "au cas où" — chaque donnée a un usage documenté.
- On privilégie les modèles interprétables aux boîtes noires quand les performances sont comparables.

---

## 6.7 Gouvernance de l'IA

### Comité IA

Un sous-comité du Comité qualité est dédié à la gouvernance IA :

- Validation des nouveaux modèles avant déploiement.
- Revue trimestrielle des performances et des biais.
- Décision de retrait en cas de dérive.
- Veille réglementaire (AI Act européen, réglementations sectorielles).

### Documentation obligatoire

Pour chaque modèle déployé :

| Document | Contenu |
|----------|---------|
| Model Card | Objectif, données d'entraînement, métriques de performance, limites connues |
| Impact Assessment | Risques identifiés, mesures de mitigation, populations affectées |
| Monitoring Plan | Métriques surveillées, seuils d'alerte, procédure de retrait |
| Change Log | Historique des versions, raisons des modifications |

### Conformité réglementaire

MS Conseil anticipe les exigences du **Règlement européen sur l'IA (AI Act)** :

- Classification des systèmes par niveau de risque.
- Documentation technique complète pour les systèmes à risque élevé.
- Supervision humaine obligatoire pour les décisions impactantes.
- Traçabilité des décisions algorithmiques.

---

## 6.8 Feuille de route IA

| Horizon | Capacité | Impact attendu |
|---------|----------|----------------|
| **Déployé** | Scoring qualité (survie, risque, coût ajusté) | Objectivation de la qualité |
| **Déployé** | Prédiction attrition (logistique) | Alertes précoces |
| **6 mois** | Modèle ML avancé (XGBoost) | +15 % précision prédictive |
| **6 mois** | Recommandation de zones | Optimisation terrain |
| **12 mois** | Onboarding adaptatif | Réduction attrition M+1 de 20 % |
| **12 mois** | Rapports auto-commentés | Gain de temps management |
| **18 mois** | Matching recruteur-campagne | Amélioration satisfaction |
| **24 mois** | NLP analyse satisfaction donateur | Détection signaux faibles |
| **24 mois** | Digital twin réseau | Simulation stratégique |

---

## 6.9 Limites assumées

L'IA de MS Conseil a des limites, et nous les assumons :

1. **Les modèles se trompent.** Aucun score n'est une vérité absolue. C'est un outil d'aide, pas un oracle.
2. **Les données passées ne prédisent pas toujours l'avenir.** Un changement de contexte (crise, réglementation, concurrence) peut invalider un modèle.
3. **La complexité n'est pas toujours souhaitable.** Un modèle simple et explicable vaut mieux qu'une boîte noire marginalement plus précise.
4. **L'humain reste décideur.** L'IA recommande, le manager décide, le comité arbitre.

Ces limites ne sont pas des faiblesses : elles sont la marque d'une approche responsable de l'intelligence artificielle.

---

*Fin de la Partie 6 — Intelligence artificielle : Principes et applications*

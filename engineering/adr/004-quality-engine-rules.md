# ADR-004 : Quality Engine basé règles (pas ML v1)

**Date** : Septembre 2024  
**Statut** : Acceptée (ML prévu v2)

## Contexte

Le Quality Engine doit scorer la qualité des adhésions pour :
- Calculer les bonus/malus des partenaires
- Prédire l'attrition des donateurs
- Certifier les partenaires (Bronze → Platinum)

Question : utiliser un modèle ML (XGBoost) dès v1 ou des règles déterministes ?

## Décision

Implémenter le scoring v1 avec des **règles déterministes** basées sur les milestones de survie (M1, M3, M6, M12), puis migrer vers ML en v2 quand le volume de données le permet.

```typescript
// Scoring v1 — règles simples
survivalRate = (m1 * 0.15 + m3 * 0.25 + m6 * 0.35 + m12 * 0.25)
risk = survivalRate < 0.4 ? "HIGH" : survivalRate < 0.7 ? "MEDIUM" : "LOW"
```

## Alternatives écartées

| Alternative | Raison du rejet |
|------------|-----------------|
| XGBoost dès v1 | Pas assez de données historiques (<1000 adhésions), risque d'overfitting |
| Score externe (API tierce) | Latence, coût, dépendance, pas de contrôle sur l'algo |
| Pas de scoring | Pas de différenciation vs concurrence |

## Conséquences

**Positif :**
- 100% déterministe → testable, auditable, explicable au client
- Pas de dépendance ML (Python, modèle à déployer)
- Fonctionne dès le premier donateur
- Les bonus/malus sont compréhensibles par les partenaires

**Négatif :**
- Précision limitée (~70% vs ~85% attendu avec ML)
- Pas de détection de patterns non-linéaires
- Recalibration manuelle des seuils

**Migration v2 :**
- Feature flag `AI_PREDICTION` déjà prête
- Interface du Quality Engine identique (entrée milestones → sortie score)
- Le ML sera un remplacement interne, pas un changement d'API
- Objectif : +15% précision avec 10 000+ adhésions historiques

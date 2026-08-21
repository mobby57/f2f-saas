# ADR-007 : Feature flags in-process (pas SaaS externe)

**Date** : Juillet 2026  
**Statut** : Acceptée

## Contexte

Le projet a 10+ features v2 en roadmap. Il faut pouvoir :
- Activer/désactiver des features sans redéployer
- Faire du rollout progressif par organisation
- Tester en production avec un sous-ensemble d'utilisateurs
- Garder le code propre (pas de branches mortes)

## Décision

Implémenter un **système de feature flags in-process** :
- Configuration par variables d'environnement (`FEATURE_FLAG_<NAME>=true`)
- Rollout par hash déterministe (orgId + flagName)
- API admin pour lister les flags
- Pas de dépendance externe

## Alternatives écartées

| Alternative | Raison du rejet |
|------------|-----------------|
| LaunchDarkly | $8-16/seat/mois, over-kill pour <50 utilisateurs internes |
| Unleash (self-hosted) | Infra supplémentaire à maintenir (PostgreSQL + service) |
| Flipper (Ruby) | Mauvais écosystème Node.js |
| Pas de feature flags | Branches longues, merge conflicts, pas de rollout progressif |

## Conséquences

**Positif :**
- Zéro dépendance, zéro coût
- Déterministe et testable (9 tests unitaires)
- Rollout par env var = changement sans redéploiement (si Vercel/Docker env)
- API admin pour visibilité

**Négatif :**
- Pas de UI web pour toggle (il faut modifier l'env)
- Pas d'analytics de feature usage intégrées
- Pas de targeting par user/role (seulement par org)

**Migration future :**
- Si >100 orgs ou >10 flags actifs simultanément → évaluer Unleash self-hosted
- L'interface `isFeatureEnabled(flag, orgId)` est stable → swap transparent

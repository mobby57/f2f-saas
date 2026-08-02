# ADR-006 : PWA offline-first pour le terrain

**Date** : Janvier 2025  
**Statut** : Acceptée

## Contexte

Les collecteurs terrain travaillent dans des zones à connectivité variable (centres commerciaux souterrains, marchés extérieurs, zones rurales). Ils doivent pouvoir saisir des adhésions même sans réseau.

## Décision

Implémenter une **Progressive Web App (PWA)** avec :
- Service Worker pour le cache des assets et pages
- IndexedDB comme queue de synchronisation offline
- Synchro automatique au retour du réseau
- Indicateur visuel online/offline

## Alternatives écartées

| Alternative | Raison du rejet |
|------------|-----------------|
| App native (React Native) | Coût de développement x3, mise à jour via stores, 2 codebases |
| Tablette avec app dédiée | Coût matériel, gestion de flotte, lock-in fabricant |
| Formulaire papier + saisie bureau | Latence J+1, erreurs de saisie, pas de géoloc/signature |
| Pas d'offline (retry only) | Inacceptable pour le terrain — perte de données = perte de CA |

## Conséquences

**Positif :**
- Fonctionne sur tout smartphone avec un navigateur
- Mises à jour instantanées (pas d'App Store)
- Installable sur l'écran d'accueil (UX native)
- Pas de coût matériel supplémentaire
- Signature + géoloc + timer fonctionnent offline

**Négatif :**
- Limitations iOS (Safari PWA : pas de push notifications fiables, 50MB storage)
- Pas d'accès hardware avancé (NFC, Bluetooth)
- UX légèrement inférieure à du natif pur
- Complexité de la queue de synchro (conflits, retry, idempotence)

**Mitigations :**
- Queue IndexedDB avec retry exponentiel
- Chaque adhésion a un UUID client-side (idempotence)
- Indicateur visuel clair "mode hors-ligne"
- App native React Native prévue en v2 (feature flag `MOBILE_NATIVE`)

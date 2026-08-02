# API Guidelines

## Contrat

- Concevoir les routes REST autour de ressources et verbes HTTP coherents.
- Valider requetes, parametres et payloads avec Zod.
- Employer des erreurs stables, actionnables et sans fuite de details internes.
- Documenter les routes publiques et les changements incompatibles dans OpenAPI.
- Versionner tout changement cassant d'une API publique.

## Fiabilite

- Exiger l'authentification et verifier les droits avant l'acces aux donnees.
- Appliquer le rate limiting approprie.
- Rendre les operations de creation rejouables lorsque le client peut reessayer.
- Prevoir pagination, filtres bornes et tri explicite pour les collections.

## Trace

- Accepter ou generer un correlation ID pour les flux multi-services.
- Conserver un audit trail pour les actions sensibles.

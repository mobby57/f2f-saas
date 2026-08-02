# Operational Readiness Review

Avant toute mise en production, verifier :

## Produit et livraison

- [ ] Le changement repond a un besoin utilisateur trace.
- [ ] Les chemins d'erreur et les autorisations ont ete testes.
- [ ] Les migrations et retours arriere sont documentes.
- [ ] Les variables d'environnement nouvelles sont declarees dans `.env.example`.
- [ ] La documentation et l'OpenAPI sont a jour si le comportement public change.

## Securite et donnees

- [ ] L'isolation tenant est appliquee a chaque lecture et ecriture.
- [ ] Les donnees sensibles ne sont ni exposees ni journalisees.
- [ ] Authentification, autorisation, validation et rate limiting sont verifies.
- [ ] Les sauvegardes, retention et restauration sont adaptees aux donnees modifiees.

## Operations

- [ ] Les logs permettent de diagnostiquer un echec.
- [ ] Les alertes, dashboards et runbooks necessaires existent.
- [ ] Les appels externes ont timeout, gestion d'erreur et idempotence adaptes.
- [ ] Les performances respectent les budgets definis dans `07_PERFORMANCE.md`.

## Qualite

- [ ] Les tests ciblent la nouvelle logique et les regressions probables.
- [ ] `npm run lint`, `npm test` et `npm run build` reussissent.
- [ ] La revue porte sur securite, multi-tenancy, observabilite et compatibilite.

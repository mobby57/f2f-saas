# Performance

## Budgets initiaux

Mesurer avant d'optimiser. Pour les parcours interactifs, viser p95 inferieur a 500 ms cote API hors dependances tierces et limiter les chargements inutiles cote client.

## Regles

- Paginer les listes et imposer une taille maximale.
- Indexer les champs utilises pour filtrer, joindre ou trier apres observation des requetes.
- Eviter les chargements Prisma excessifs et ne selectionner que les champs utiles.
- Mettre en cache seulement des donnees dont l'invalidation, le tenant et la securite sont explicites.
- Surveiller taille de bundle, requetes en cascade, N+1 et appels tiers lents.

Toute exception a ces regles doit etre mesuree et documentee avec son compromis.

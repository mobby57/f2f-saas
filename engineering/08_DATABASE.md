# Base de donnees

## Regles

- Toute evolution de schema passe par Prisma et une migration revue.
- Une migration doit etre compatible avec le deploiement et disposer d'un plan de retour arriere ou de correction.
- Garder les transactions courtes et limiter leur perimetre.
- Contraindre et indexer les donnees selon les invariants metier et les requetes reelles.
- Les requetes tenant doivent toujours etre bornees par l'organisation autorisee.

## Donnees sensibles

- Les donnees bancaires et personnelles sont traitees selon les services de chiffrement et d'anonymisation existants.
- Ne pas placer de donnees reelles dans les seeds, fixtures ou snapshots.

Source du schema : [`../prisma/schema.prisma`](../prisma/schema.prisma).

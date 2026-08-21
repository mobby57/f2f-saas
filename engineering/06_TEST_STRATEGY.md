# Strategie de test

## Pyramide

- Tests unitaires pour les regles de domaine, validations et calculs.
- Tests d'integration pour les services, Prisma et routes API.
- Tests de parcours critiques pour auth, RBAC, isolation tenant, facturation et exports.

## Regles

- Ajouter un test pour toute nouvelle regle metier ou correction de regression.
- Tester les cas limites, les erreurs et les acces inter-tenant refuses.
- Ne pas utiliser de donnees de production ni de donnees personnelles reelles.
- Les tests doivent etre deterministes: horloge, aleatoire et services externes sont controles.

## Commandes

```bash
npm test
npm run lint
npm run build
```

Executer au minimum le test cible pendant le developpement; executer les trois commandes avant livraison.

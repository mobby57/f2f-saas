# Operations

## Observabilite

- Preferer les logs structures via le logger du projet.
- Inclure l'action, le resultat, la duree, le tenant et les identifiants de ressources non sensibles.
- Remonter les exceptions non recuperees vers le systeme de suivi d'erreurs configure.

## Jobs planifies

- Chaque cron doit etre idempotent, authentifie et observable.
- Journaliser le debut, la fin, le nombre d'elements traites et les echecs.
- Prevoir une reprise sure en cas d'execution double ou interrompue.

## Incidents

1. Qualifier l'impact utilisateur et les tenants concernes.
2. Stabiliser le service sans compromettre l'integrite des donnees.
3. Conserver les identifiants utiles au diagnostic.
4. Documenter la cause racine, la correction et l'action preventive.

Les details de deploiement sont dans [`../docs/DEPLOYMENT.md`](../docs/DEPLOYMENT.md) et [`../docs/PRODUCTION-DEPLOY.md`](../docs/PRODUCTION-DEPLOY.md).

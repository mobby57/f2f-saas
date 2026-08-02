# Design Patterns

## Conception

- Appliquer SOLID avec pragmatisme; ne pas abstraire avant un besoin reel.
- Privilegier des services de domaine petits, explicites et testables.
- Injecter les dependances externes (horloge, transport email, client HTTP) lorsqu'elles rendent la logique deterministe.
- Reutiliser les helpers et schemas existants avant de creer une nouvelle variante.

## Erreurs et logs

- Ne jamais ecrire `catch {}` ou `catch { /* ignore */ }`.
- Traiter les erreurs attendues explicitement; propager celles qui ne peuvent pas etre resolues localement.
- Inclure dans les logs structures le contexte operationnel utile: action, identifiant de tenant, identifiant de ressource et correlation ID s'il existe.
- Ne jamais journaliser de secrets, mots de passe, IBAN, tokens ou donnees personnelles inutiles.

## Asynchrone et dependances externes

- Tout appel reseau a un timeout explicite.
- N'appliquer un retry que sur une erreur transitoire, borne et observable.
- Garantir l'idempotence des ecritures rejouables.
- Ajouter une protection de type circuit breaker lorsqu'une dependance critique le justifie.

## Donnees et API

- Utiliser des transactions courtes pour les changements atomiques.
- Paginer toute collection non bornee.
- Selectionner seulement les champs utiles; ne jamais utiliser `SELECT *`.
- Valider les entrees et les sorties aux frontieres avec des schemas explicites.

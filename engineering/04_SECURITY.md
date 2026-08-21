# Securite

## Regles non negociables

- Valider toute entree non fiable avec Zod.
- Appliquer l'autorisation et le filtre tenant avant tout acces aux donnees.
- Utiliser les helpers d'authentification, de rate limiting et de chiffrement existants.
- Stocker les secrets uniquement dans l'environnement; ne jamais les commiter ni les logger.
- Proteger les routes de webhook par verification de signature et comparaison sure.

## Donnees personnelles

- Ne collecter que les donnees necessaires au cas d'usage.
- Limiter les exports aux roles autorises et les rendre auditables.
- Appliquer les regles de retention et d'anonymisation du domaine.
- Masquer les donnees sensibles dans les erreurs, traces et outils de support.

## Revue securite

Tout changement portant sur l'authentification, RBAC, multi-tenancy, chiffrement, webhook, export ou donnees personnelles exige une revue securite specifique.

Sources : [`../docs/ARCHITECTURE.md`](../docs/ARCHITECTURE.md), [`../docs/registre-traitements.md`](../docs/registre-traitements.md).

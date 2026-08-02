# ADR-003 : JWT stateless (pas de sessions serveur)

**Date** : Juin 2024  
**Statut** : Acceptée

## Contexte

L'application doit authentifier des utilisateurs sur 4 rôles (ADMIN, MANAGER, FIELD, CLIENT) avec :
- Support offline (terrain sans réseau)
- Scalabilité horizontale (pas de session store partagé)
- Simplicité de déploiement

## Décision

Utiliser des **JWT signés HS256** stockés dans des cookies httpOnly/Secure/SameSite=Strict, avec expiration 8h.

## Alternatives écartées

| Alternative | Raison du rejet |
|------------|-----------------|
| Sessions Redis | Ajoute une dépendance infra (Redis), complique le déploiement Docker simple |
| NextAuth.js sessions | Trop opinionated, difficile à customiser pour le multi-tenant |
| OAuth2/OIDC externe | Over-engineering pour v1, les utilisateurs sont internes (pas de SSO externe) |
| Tokens opaque + DB lookup | Requête DB à chaque requête, latence, pas offline-compatible |

## Conséquences

**Positif :**
- Stateless : scale horizontal sans partage de state
- Cookie httpOnly : pas de vol via XSS
- Compatible offline (token valide même sans connectivité serveur)
- Simple à implémenter et tester

**Négatif :**
- Pas de révocation instantanée (attendre expiration)
- Token contient des claims → taille cookie
- Si le secret fuite, tous les tokens sont compromis

**Mitigations :**
- Expiration courte (8h) limite l'impact d'un token volé
- Secret via env var uniquement (jamais commité)
- Rate limiting sur `/api/auth/login` (10 req/min)
- Rotation de secret planifiée pour v2 (double-signing transition period)

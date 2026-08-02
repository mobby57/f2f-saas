# ADR-002 : Multi-tenancy par filtre Prisma (Row-Level Security applicatif)

**Date** : Juin 2024  
**Statut** : Acceptée

## Contexte

F2F Manager gère plusieurs organisations (agences PME) sur la même instance. L'isolation des données entre tenants est critique : une agence ne doit jamais voir les adhésions d'une autre.

## Décision

Implémenter la multi-tenancy par **filtre applicatif systématique** via un helper `tenantWhere()` appliqué à toute requête Prisma.

```typescript
// Chaque requête est bornée par l'organisation de l'utilisateur
const adhesions = await prisma.adhesion.findMany({
  where: { ...tenantWhere(ctx), status: "VALIDATED" },
})
```

## Alternatives écartées

| Alternative | Raison du rejet |
|------------|-----------------|
| PostgreSQL RLS (Row-Level Security) | Plus sûr en théorie, mais complexifie les migrations Prisma et le debugging. Prisma ne supporte pas nativement RLS. |
| Base de données par tenant | Impossible à gérer avec 25+ PME (connexions, migrations, coût). |
| Schema par tenant | Même problème de gestion à l'échelle. |
| Middleware Prisma (extension) | Expérimental, risque de bypass silencieux. |

## Conséquences

**Positif :**
- Simple à comprendre et auditer
- Testable unitairement (14 tests dédiés)
- Compatible avec tout provider SQL (SQLite dev, PostgreSQL prod)
- Pas de dépendance à un feature spécifique DB

**Négatif :**
- Risque d'oubli du filtre → fuite de données cross-tenant
- Performance : pas d'index partiel automatique

**Mitigations :**
- `tenantWhere()` est obligatoire — code review systématique
- Tests d'isolation cross-tenant dans la suite de tests
- Lint rule custom possible (futur) pour détecter les `.findMany()` sans filtre tenant
- Helper `getTenantContext()` centralise la vérification auth + tenant

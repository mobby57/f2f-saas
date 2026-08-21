# Architecture

## Systeme

- Next.js App Router et TypeScript pour l'interface et les routes API.
- Prisma pour l'acces aux donnees.
- Zod pour la validation des entrees.
- JWT (`jose`) et cookies securises pour l'authentification.
- Vitest pour les tests.

Les details evolutifs de l'infrastructure sont conserves dans [`../docs/ARCHITECTURE.md`](../docs/ARCHITECTURE.md). Toute modification structurante doit mettre a jour ce document et, si necessaire, creer un ADR.

## Organisation du code

```text
src/app/          Pages App Router et routes API
src/components/   Composants UI partages
src/lib/          Logique metier, securite, integrations et validation
prisma/           Schema, migrations et seed
tests/            Tests unitaires et d'integration
```

## Regles d'architecture

- Organiser la logique par domaine metier, pas seulement par type technique.
- Les routes API orchestrent; les services portent les regles metier.
- Ne pas appeler Prisma directement depuis un composant client.
- Partager les schemas Zod entre les frontieres qui les utilisent.
- Preserver l'isolation tenant avec les helpers dedies, notamment `tenantWhere()`.
- Ne pas introduire une dependance sans justifier son cout, sa maintenance et son impact securite.

## Decisions d'architecture

Ajouter les ADR dans `engineering/adr/` avec : contexte, decision, alternatives, consequences et date. Une ADR est requise pour une technologie, une frontiere de service, un stockage ou un modele de securite nouveau.

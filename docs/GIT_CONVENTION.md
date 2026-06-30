# Convention Git — f2f-saas

## 1. Stratégie de Branches

```
main (production)
 └── develop (intégration)
      ├── feature/xxx
      ├── fix/xxx
      ├── hotfix/xxx
      └── chore/xxx
```

### Branches permanentes

| Branche   | Rôle                                 | Déploiement     |
| --------- | ------------------------------------ | --------------- |
| `main`    | Code stable, prêt pour la production | Production      |
| `develop` | Intégration des features terminées   | Staging/Preview |

### Branches temporaires

| Préfixe    | Usage                                           | Base      | Merge vers         |
| ---------- | ----------------------------------------------- | --------- | ------------------ |
| `feature/` | Nouvelle fonctionnalité                         | `develop` | `develop`          |
| `fix/`     | Correction de bug (non-urgent)                  | `develop` | `develop`          |
| `hotfix/`  | Correction urgente en production                | `main`    | `main` + `develop` |
| `chore/`   | Maintenance, refactoring, dépendances, CI/CD    | `develop` | `develop`          |
| `docs/`    | Documentation uniquement                        | `develop` | `develop`          |
| `release/` | Préparation d'une release (freeze des features) | `develop` | `main` + `develop` |

### Nommage des branches

Format : `type/description-courte-en-kebab-case`

Exemples :

- `feature/auth-google-oauth`
- `feature/dashboard-analytics`
- `fix/prisma-connection-timeout`
- `hotfix/payment-webhook-crash`
- `chore/upgrade-next-17`
- `release/1.0.0`

---

## 2. Commits Conventionnels (Conventional Commits)

### Format

```
<type>(<scope>): <description>

[body optionnel]

[footer optionnel]
```

### Types autorisés

| Type       | Description                                         |
| ---------- | --------------------------------------------------- |
| `feat`     | Nouvelle fonctionnalité                             |
| `fix`      | Correction de bug                                   |
| `docs`     | Documentation uniquement                            |
| `style`    | Formatage, semicolons, pas de changement de logique |
| `refactor` | Refactoring sans ajout de feature ni fix            |
| `perf`     | Amélioration de performance                         |
| `test`     | Ajout ou modification de tests                      |
| `build`    | Changements du build system ou dépendances          |
| `ci`       | Configuration CI/CD                                 |
| `chore`    | Tâches de maintenance                               |
| `revert`   | Annulation d'un commit précédent                    |

### Scopes recommandés (adaptés à f2f-saas)

| Scope       | Couvre                                 |
| ----------- | -------------------------------------- |
| `auth`      | Authentification, sessions, NextAuth   |
| `db`        | Prisma, migrations, modèles            |
| `api`       | Routes API (`app/api/`)                |
| `ui`        | Composants UI, layouts, pages          |
| `billing`   | Paiements, abonnements, Stripe         |
| `dashboard` | Tableau de bord utilisateur            |
| `landing`   | Pages marketing / landing              |
| `config`    | Configuration (env, next.config, etc.) |
| `deps`      | Dépendances                            |
| `ci`        | Pipeline CI/CD                         |

### Exemples

```
feat(auth): ajouter connexion via Google OAuth

fix(db): corriger timeout sur requêtes Prisma en production

chore(deps): mettre à jour next vers 16.3.0

refactor(api): extraire la logique de validation dans un middleware

docs(readme): ajouter instructions de déploiement

feat(billing): intégrer Stripe Checkout pour les abonnements

BREAKING CHANGE: modifier le schéma User, migration requise
```

### Règles

- La description commence par un verbe à l'infinitif en français (ou impératif en anglais)
- Max 72 caractères pour la première ligne
- Le body explique le "pourquoi", pas le "quoi"
- Utiliser `BREAKING CHANGE:` dans le footer si c'est un changement cassant

---

## 3. Workflow de Travail

### Créer une feature

```bash
git checkout develop
git pull origin develop
git checkout -b feature/nom-de-la-feature
# ... développer ...
git add .
git commit -m "feat(scope): description"
git push -u origin feature/nom-de-la-feature
# Créer une Pull Request vers develop
```

### Créer un hotfix

```bash
git checkout main
git pull origin main
git checkout -b hotfix/description-du-bug
# ... corriger ...
git commit -m "fix(scope): description urgente"
git push -u origin hotfix/description-du-bug
# PR vers main ET develop
```

### Préparer une release

```bash
git checkout develop
git pull origin develop
git checkout -b release/1.x.x
# ... bump version, derniers ajustements ...
git commit -m "chore(release): préparer la version 1.x.x"
git push -u origin release/1.x.x
# PR vers main, puis tag, puis merge retour vers develop
```

---

## 4. Pull Requests

### Titre de la PR

Même format que les commits conventionnels :

```
feat(auth): ajouter connexion via Google OAuth
```

### Template de description

```markdown
## Résumé

<!-- Décrire ce que fait cette PR en 2-3 phrases -->

## Type de changement

- [ ] Nouvelle fonctionnalité (feature)
- [ ] Correction de bug (fix)
- [ ] Breaking change
- [ ] Refactoring
- [ ] Documentation
- [ ] Maintenance / CI

## Checklist

- [ ] Le code compile sans erreurs (`npm run build`)
- [ ] Les tests passent (`npm run test`)
- [ ] Le linter ne signale pas d'erreurs (`npm run lint`)
- [ ] La migration Prisma est incluse si nécessaire
- [ ] Les variables d'environnement sont documentées
- [ ] La PR est de taille raisonnable (< 400 lignes modifiées)

## Screenshots (si UI)

<!-- Ajouter des captures si pertinent -->

## Notes pour le reviewer

<!-- Contexte additionnel, points d'attention -->
```

### Règles de merge

- **Squash merge** pour les features et fixes → historique propre sur `develop`
- **Merge commit** pour les releases et hotfixes vers `main` → traçabilité
- Supprimer la branche source après merge
- Au moins 1 review approuvée avant merge (quand l'équipe grandit)

---

## 5. Tags et Versioning (SemVer)

Format : `vMAJOR.MINOR.PATCH`

| Changement       | Exemple             |
| ---------------- | ------------------- |
| Breaking change  | `v1.0.0` → `v2.0.0` |
| Nouvelle feature | `v1.0.0` → `v1.1.0` |
| Bug fix          | `v1.0.0` → `v1.0.1` |

```bash
git tag -a v1.0.0 -m "Release v1.0.0 - MVP"
git push origin v1.0.0
```

---

## 6. Fichiers protégés

Ne **jamais** commiter :

- `.env`, `.env.local`, `.env.production` (secrets)
- `prisma/dev.db` (base de dev locale)
- `node_modules/`
- `.next/`

---

## 7. Hooks Git recommandés (Husky + lint-staged)

### Pre-commit

- Linter ESLint sur les fichiers stagés
- Formatter Prettier
- Vérification TypeScript (`tsc --noEmit`)

### Commit-msg

- Validation du format Conventional Commits (commitlint)

### Pre-push

- `npm run build` (vérifier que ça compile)

---

## 8. Résumé visuel du workflow

```
feature/xxx ──── PR ────┐
feature/yyy ──── PR ────┤
fix/zzz     ──── PR ────┼──▶ develop ──── release/x.x.x ──── PR ──▶ main
chore/aaa   ──── PR ────┘                                            │
                                                                      ▼
                                                              Tag vX.X.X
                                                              Deploy Prod
```

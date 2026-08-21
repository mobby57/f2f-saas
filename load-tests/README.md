# Load Testing

## Prérequis

Installer [k6](https://k6.io/docs/get-started/installation/) :

```bash
# Windows (chocolatey)
choco install k6

# macOS
brew install k6

# Docker
docker pull grafana/k6
```

## Exécution

```bash
# Smoke test (1 utilisateur, vérification)
k6 run load-tests/api-load.js

# Load test personnalisé
k6 run --vus 50 --duration 60s load-tests/api-load.js

# Avec URL custom
k6 run -e BASE_URL=https://staging.f2f-manager.com load-tests/api-load.js
```

## Seuils (thresholds)

| Métrique | Seuil | Justification |
|----------|-------|---------------|
| `http_req_duration p95` | < 2000ms | UX acceptable pour dashboard |
| `errors rate` | < 5% | Fiabilité minimale |
| `login_duration p95` | < 3000ms | Includes bcrypt (cost 12) |
| `api_duration p95` | < 1000ms | Budget performance API |

## Scénarios

1. **Smoke** : 1 VU pendant 10s — vérifie que tout fonctionne
2. **Load** : Ramp 0→5→20→20→0 VUs sur 60s — simule une journée normale

## Quand exécuter

- Avant chaque release majeure
- Après modification de queries Prisma critiques
- Après ajout d'un nouvel index
- Sur l'environnement staging (jamais en prod)

## Résultats attendus (cibles an 1)

| Concurrence | Adhésions/s | Latence p95 |
|-------------|-------------|-------------|
| 10 VUs | > 5 | < 500ms |
| 25 VUs | > 3 | < 1000ms |
| 50 VUs | > 2 | < 2000ms |

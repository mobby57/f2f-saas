# SR — Audit & Action Tracker : Automation Engine + PWA

**Date :** 2026-07-09  
**Statut :** Draft  
**Scope :** `automation.service.ts`, `onboarding/automation.engine.ts`, PWA (Service Worker + IndexedDB), Cron Jobs  

---

## 1. Architecture actuelle

### 1.1 Vue d'ensemble

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                        AUTOMATION ENGINE                                     │
├────────────────────────┬────────────────────────┬───────────────────────────┤
│  Event Processor       │  Onboarding Automation │  Cron Jobs (9 routes)     │
│  automation.service.ts │  automation.engine.ts   │  /api/cron/*              │
├────────────────────────┼────────────────────────┼───────────────────────────┤
│  12 event types        │  10 step types          │  attrition (daily)        │
│  12 triggers           │  Payment event handler  │  daily-emails (19h)       │
│  4 action types        │  Email + SMS dispatch   │  mission-reminders (18h)  │
│  Deduplication (1min)  │  Batch 50 steps/run     │  weekly-report            │
│  Audit log (AuditLog)  │  Failure recovery seq   │  quality-alerts           │
│                        │                         │  onboarding/cron (10min)  │
│                        │                         │  certification            │
│                        │                         │  contract-billing         │
│                        │                         │  accompaniment-reminders  │
│                        │                         │  weekly-client-report     │
└────────────────────────┴────────────────────────┴───────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│                              PWA LAYER                                        │
├─────────────────────────────┬───────────────────────────────────────────────┤
│  Service Worker (sw.js)     │  IndexedDB (offline.ts)                        │
│  • Network-first strategy   │  • DB: "f2f-offline"                           │
│  • HTML page caching        │  • Store: "pending-adhesions"                  │
│  • /offline fallback page   │  • Background Sync API registration            │
│  • Cache: f2f-manager-v1    │  • usePendingSync() hook                       │
│                             │  • useOnlineStatus() (useSyncExternalStore)     │
├─────────────────────────────┴───────────────────────────────────────────────┤
│  UI: OfflineIndicator (fixed banner, role="status", aria-live="polite")      │
│  Offline page: /offline (SVG + capacités offline/online listées)              │
│  manifest.json: standalone, portrait, icons SVG                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 1.2 Event Types disponibles

| Event | Trigger configuré | Actions |
|-------|:-:|---------|
| `adhesion.created` | ✅ | notification → manager |
| `adhesion.validated` | ✅ | email welcome + notification → recruiter |
| `adhesion.rejected` | ✅ | notification → recruiter |
| `adhesion.cancelled` | ✅ | email attrition + notification → manager |
| `mission.started` | ✅ | notification → team |
| `mission.completed` | ✅ | notification → manager + admin |
| `team.capacity_warning` | ✅ | notification → manager |
| `team.capacity_reached` | ✅ | notification → manager + admin |
| `mission.capacity_warning` | ✅ | notification → manager |
| `mission.capacity_reached` | ✅ | notification → team |
| `quality.threshold_exceeded` | ✅ | email escalation + notification → admin (conditionnel >20%) |
| `invoice.generated` | ✅ | email notification → client |

### 1.3 Onboarding Step Types

| Step Type | Canal | Trigger |
|-----------|-------|---------|
| `CONFIRMATION_EMAIL` | EMAIL | Création adhésion |
| `WELCOME_KIT` | EMAIL | J+2 |
| `PRE_DEBIT_REMINDER_EMAIL` | EMAIL | J-3 avant prélèvement |
| `PRE_DEBIT_REMINDER_SMS` | SMS | J-2 avant prélèvement |
| `POST_DEBIT_THANKS` | EMAIL | Paiement réussi +1j |
| `FAILURE_EMAIL` | EMAIL | Paiement échoué +2h |
| `FAILURE_CALL` | PHONE | Paiement échoué +2j |
| `RECOVERY_SMS` | SMS | Paiement échoué +5j |
| `WELCOME_CALL` | PHONE | Tâche manuelle |
| `IMPACT_REPORT` | EMAIL | Paiement réussi +7j |

---

## 2. Audit — Points forts ✅

| # | Domaine | Détail |
|---|---------|--------|
| 1 | **Event-driven architecture** | Découplage propre event → trigger → action |
| 2 | **Deduplication** | Fenêtre 1 min, cleanup automatique >1000 entries |
| 3 | **Audit trail** | Chaque event loggé dans AuditLog (Prisma) avec détails JSON |
| 4 | **Conditional triggers** | Seuils configurables (quality threshold paramétrable par payload) |
| 5 | **Graceful degradation** | Fallback console.log si email/DB indisponible |
| 6 | **Batch processing** | Onboarding engine limite à 50 steps/run (anti-surcharge) |
| 7 | **Failure isolation** | Un step en erreur ne bloque pas les autres |
| 8 | **Cron security** | CRON_SECRET sur tous les endpoints cron |
| 9 | **Webhook verification** | Signature Stripe vérifiée (timing-safe) |
| 10 | **PWA offline-first** | IndexedDB queue + Background Sync pour adhésions terrain |
| 11 | **Online status reactive** | `useSyncExternalStore` pour détecter online/offline |
| 12 | **Network-first cache** | Pages HTML cachées, fallback offline propre |
| 13 | **Accessibility PWA** | `role="status"` + `aria-live="polite"` sur l'indicateur |
| 14 | **Tests couverts** | 4 tests automation.test + ~15 tests automation-engine.test |

---

## 3. Audit — Déficiences & Risques 🔴🟡

### 3.1 Automation Engine

| # | Sev | Problème | Impact | Fichier |
|---|-----|----------|--------|---------|
| A1 | 🔴 | **Triggers hardcodés en mémoire** — pas de persistence ni UI de gestion | Impossible de modifier les triggers sans redéployer | `automation.service.ts:39-269` |
| A2 | 🔴 | **Pas d'API REST pour l'automation** — aucune route `/api/automation/*` | Dashboard automation read-only, pas de CRUD triggers | Absent |
| A3 | 🔴 | **Dedup in-memory (Map)** — perdu au redémarrage, non partagé entre instances | Duplicate processing en multi-instance/serverless cold start | `automation.service.ts:271-291` |
| A4 | 🟡 | **Manager email hardcodé** — `manager@f2f-solutions.fr` dans emitAdhesionCancelled | Email jamais livré si le manager réel est différent | `automation.service.ts:556` |
| A5 | 🟡 | **Pas de retry sur actions échouées** — échec = logged mais jamais réessayé | Actions perdues (emails, webhooks) sans alarme ni récupération | `automation.service.ts:330-339` |
| A6 | 🟡 | **Webhook sans HMAC** — envoi sans signature pour valider l'authenticité côté récepteur | Spoofing possible par le récepteur | `automation.service.ts:414-446` |
| A7 | 🟡 | **Pas de rate limiting sur webhooks sortants** — fetch sans throttle | Flood potentiel du récepteur si beaucoup d'events | `automation.service.ts:430` |
| A8 | 🟡 | **Pas de metric/monitoring** — aucune exposition de compteurs (actions/min, erreurs) | Pas de détection proactive des pannes automation | — |
| A9 | 🟡 | **Trigger conditionnel unique** — seul quality.threshold a une condition | Pas de DSL pour conditions complexes (combinaisons, timing, cooldown) | — |
| A10 | 🟡 | **Dashboard automation statique** — données en dur dans le composant | Ne reflète pas l'état réel (logs, dernières exécutions, erreurs) | `page.tsx:12-86` |

### 3.2 Onboarding Automation Engine

| # | Sev | Problème | Impact | Fichier |
|---|-----|----------|--------|---------|
| B1 | 🔴 | **Pas de tenant isolation** — `processScheduledSteps` query sans filtre org | Un cron process toutes les orgs, pas d'isolation | `automation.engine.ts:29-33` |
| B2 | 🟡 | **Pas de max retries** — steps FAILED ne sont jamais réessayés | Steps perdus définitivement après 1 échec | `automation.engine.ts:52-61` |
| B3 | 🟡 | **Pas de dead letter queue** — erreurs loggées mais non trackées | Impossible de monitorer les échecs cumulés | — |
| B4 | 🟡 | **Email template hardcodé** — noms de template en strings, pas vérifiés | Changement de nom = runtime error silencieux | `automation.engine.ts:99-182` |
| B5 | 🟡 | **Pas de timeout par step** — si sendEmail hang, tout le batch est bloqué | Batch entier en timeout potentiel | `automation.engine.ts:39-61` |

### 3.3 PWA & Offline

| # | Sev | Problème | Impact | Fichier |
|---|-----|----------|--------|---------|
| C1 | 🔴 | **Background Sync non implémenté côté SW** — `sync-adhesions` est enregistré mais le SW n'écoute pas l'event `sync` | Les adhésions offline ne sont JAMAIS synchronisées automatiquement | `sw.js` (manque `sync` listener) |
| C2 | 🔴 | **Pas de sync manuelle** — aucun bouton/mécanisme pour forcer la sync des adhesions pending | L'utilisateur terrain n'a pas de recours | `offline.ts` |
| C3 | 🟡 | **SW ne cache pas les assets JS/CSS** — seuls `/offline` et `/manifest.json` précachés | Offline = page blanche sauf /offline | `sw.js:2` |
| C4 | 🟡 | **Pas de versioning automatique du cache** — `f2f-manager-v1` constant | Stale cache post-déploiement, pas de cache-busting | `sw.js:1` |
| C5 | 🟡 | **manifest.json incomplet** — pas d'icônes PNG (seulement SVG) | Certains devices Android ne supportent pas SVG | `manifest.json` |
| C6 | 🟡 | **Pas de notification push** — offline indicator seulement | L'utilisateur ne sait pas quand la sync est terminée (si en arrière-plan) | — |
| C7 | 🟡 | **IndexedDB pas chiffré** — les données donateurs en clair | Risque RGPD si device terrain perdu/volé | `offline.ts` |

### 3.4 Cron Jobs

| # | Sev | Problème | Impact | Fichier |
|---|-----|----------|--------|---------|
| D1 | 🟡 | **Pas de verrou d'exécution** — si le cron est appelé 2x en parallèle | Emails en double, alertes dupliquées | Tous les crons |
| D2 | 🟡 | **Pas de reporting centralisé des crons** — chacun loggue indépendamment | Impossible de voir la santé globale des automations | — |
| D3 | 🟡 | **quality-alerts sans CRON_SECRET check** — contrairement aux autres | Endpoint exposé publiquement sans auth | `quality-alerts/route.ts:28` |

---

## 4. Action Tracker

### Priorité 1 — Bloquants (Sprint actuel)

| # | Action | Effort | Réf |
|---|--------|--------|-----|
| **P1.1** | Implémenter le listener `sync` dans sw.js pour sync les adhésions pending | 2h | C1 |
| **P1.2** | Ajouter un bouton "Synchroniser maintenant" dans l'OfflineIndicator | 1h | C2 |
| **P1.3** | Ajouter `tenantWhere()` dans `processScheduledSteps` (isoler par org) | 2h | B1 |
| **P1.4** | Créer `/api/automation/triggers` (GET/POST/PATCH/DELETE) — CRUD triggers | 4h | A1, A2 |
| **P1.5** | Persister les triggers en DB (nouveau modèle `AutomationTrigger`) | 3h | A1 |
| **P1.6** | Migrer la dedup vers Redis/DB au lieu de Map in-memory | 2h | A3 |
| **P1.7** | Ajouter CRON_SECRET check sur `/api/cron/quality-alerts` | 15min | D3 |

### Priorité 2 — Améliorations importantes (Prochain sprint)

| # | Action | Effort | Réf |
|---|--------|--------|-----|
| **P2.1** | Retry mechanism (3 attempts, exponential backoff) pour actions failed | 3h | A5, B2 |
| **P2.2** | Résoudre dynamiquement l'email manager depuis Team/Org (pas hardcodé) | 1h | A4 |
| **P2.3** | Ajouter HMAC signature sur webhooks sortants | 2h | A6 |
| **P2.4** | Précacher les chunks JS/CSS critiques dans le SW (workbox ou custom) | 3h | C3 |
| **P2.5** | Dashboard automation dynamique — lire les derniers logs depuis AuditLog | 3h | A10 |
| **P2.6** | Dead letter queue — table `FailedAutomation` pour suivi des échecs | 2h | B3 |
| **P2.7** | Ajouter timeout par step dans OnboardingAutomation (AbortSignal 30s) | 1h | B5 |
| **P2.8** | Verrou d'exécution cron (DB-based lock ou idempotency key) | 2h | D1 |
| **P2.9** | Chiffrement IndexedDB (Web Crypto API + key derivation from user token) | 4h | C7 |

### Priorité 3 — Évolutions (Backlog)

| # | Action | Effort | Réf |
|---|--------|--------|-----|
| **P3.1** | Rate limiter les webhooks sortants (max 10/min/destination) | 2h | A7 |
| **P3.2** | Metrics endpoint `/api/automation/metrics` (actions/min, queue depth, failure rate) | 3h | A8 |
| **P3.3** | DSL conditionnel (JSON-based rules: AND/OR, comparators, cooldown) | 8h | A9 |
| **P3.4** | Push notifications (Web Push API) pour sync terminée + alertes temps réel | 6h | C6 |
| **P3.5** | Versioning auto du cache SW (hash des assets dans le nom de cache) | 2h | C4 |
| **P3.6** | Ajouter icônes PNG 192/512 en plus des SVG | 30min | C5 |
| **P3.7** | Template registry — vérification compile-time des noms de template | 3h | B4 |
| **P3.8** | Monitoring centralisé des crons (table `CronExecution` + dashboard) | 4h | D2 |
| **P3.9** | UI de gestion des triggers dans /dashboard/automation (forms + live preview) | 8h | A1, A2 |

---

## 5. Tests — Couverture actuelle & Gaps

### Tests existants (18 tests, 2 suites)

| Suite | Tests | Couvre |
|-------|------:|--------|
| `automation.test.ts` | 4 | processEvent basic, conditional, unknown events |
| `automation-engine.test.ts` | 14 | Event types complets, conditions, structure résultat |

### Tests manquants ⚠️

| Gap | Priorité |
|-----|----------|
| ❌ Test du retry mechanism (quand implémenté) | P2 |
| ❌ Test dedup avec timestamps proches | P1 |
| ❌ Test OnboardingAutomation.processScheduledSteps | P1 |
| ❌ Test OnboardingAutomation.handlePaymentEvent | P1 |
| ❌ Test sync IndexedDB → API (integration) | P1 |
| ❌ Test SW fetch handler (mock fetch) | P2 |
| ❌ Test capacity events (checkTeamCapacity, checkMissionCapacity) | P2 |
| ❌ Test sendWebhook avec signature HMAC | P2 |
| ❌ Test cron quality-alerts logic | P2 |
| ❌ Test cron daily-emails (integration) | P3 |

---

## 6. Métriques cibles post-actions

| Métrique | Actuel | Cible P1 | Cible P2 |
|----------|--------|----------|----------|
| Tests automation | 18 | 30 | 45 |
| Triggers configurables (UI) | 0 | 12 (en DB) | 12 + CRUD UI |
| Actions avec retry | 0% | 100% | 100% + DLQ |
| Sync offline → API | ❌ Non fonctionnel | ✅ Background Sync | ✅ + Push notif |
| SW assets précachés | 2 | 10+ | Workbox auto |
| Crons avec lock | 0/9 | 9/9 | 9/9 + monitoring |
| Uptime detection | Aucun | Basic (health check) | Metrics dashboard |

---

## 7. Recommandations architecturales

1. **Séparer le trigger store du processor** — créer un `TriggerRegistry` qui charge depuis la DB et expose une API de matching. Le processor ne devrait pas connaître la source des triggers.

2. **Queue-based processing** — pour la scalabilité, envisager une queue (BullMQ/Redis ou table `automation_queue`) plutôt que du processing synchrone dans l'event handler.

3. **Workbox pour le SW** — le SW custom est fragile. Workbox offre precaching, routing strategies, et background sync out-of-the-box avec TypeScript.

4. **Observabilité** — ajouter un pattern "outbox" pour les actions : écrire l'action à exécuter en DB, puis la consommer de manière idempotente. Cela résout retry + dedup + monitoring.

---

*Prochaine revue prévue : fin de sprint (P1 complété)*

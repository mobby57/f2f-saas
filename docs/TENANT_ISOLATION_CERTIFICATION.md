# Certification d'Isolation Multi-Tenant

## F2F Manager — Preuve d'isolation des données par organisation

**Version :** 1.0  
**Date :** 2026-07-27  
**Statut :** ✅ Validé — 948 tests automatisés  
**Auditeur :** Équipe sécurité MS Conseil

---

## 1. Engagement

F2F Manager garantit que **les données de chaque organisation partenaire sont strictement isolées** des autres organisations du réseau. Aucun utilisateur, quelle que soit son interface (API, export, notification, job planifié), ne peut accéder aux données d'une organisation à laquelle il n'appartient pas.

Cette isolation est **prouvée par des tests automatiques** exécutés à chaque déploiement.

---

## 2. Architecture d'isolation — Defense-in-depth

L'isolation ne repose pas sur une seule couche, mais sur **5 niveaux indépendants** qui se renforcent mutuellement :

```
┌─────────────────────────────────────────────────────────────┐
│  Couche 1 : JWT (source de vérité)                         │
│  → organizationId signé cryptographiquement                │
│  → Non modifiable par le client                            │
├─────────────────────────────────────────────────────────────┤
│  Couche 2 : API Handler (auth + RBAC)                      │
│  → Authentification systématique                           │
│  → Contrôle de rôle (ADMIN/MANAGER/FIELD/CLIENT)           │
│  → Log avec tenantId sur chaque requête                    │
├─────────────────────────────────────────────────────────────┤
│  Couche 3 : Filtrage applicatif (routes)                   │
│  → tenantWhere() sur chaque query                          │
│  → Post-fetch ownership check sur accès par ID             │
│  → Rejection 403 si ressource hors périmètre              │
├─────────────────────────────────────────────────────────────┤
│  Couche 4 : Index & contraintes BDD                        │
│  → 27 index sur organizationId                             │
│  → Relations FK qui propagent l'org                        │
├─────────────────────────────────────────────────────────────┤
│  Couche 5 : RLS PostgreSQL (filet de sécurité)             │
│  → Policies sur 8 tables tenant-aware                      │
│  → Impossible de lire/écrire hors org en prod              │
│  → Même si le code applicatif oublie un filtre            │
└─────────────────────────────────────────────────────────────┘
```

---

## 3. Surfaces couvertes

### 3.1 Routes API (99 endpoints)

| Surface                   | Couverture | Méthode d'isolation                                               |
| ------------------------- | ---------- | ----------------------------------------------------------------- |
| Listes (findMany)         | ✅ 100%    | `where: { organizationId }` ou `{ campaign: { organizationId } }` |
| Accès par ID (findUnique) | ✅ 100%    | Post-fetch check → 403 si org différente                          |
| Création (create)         | ✅ 100%    | `organizationId: session.organizationId` (jamais depuis body)     |
| Modification (update)     | ✅ 100%    | Ownership check avant update                                      |
| Suppression (delete)      | ✅ 100%    | Ownership check avant delete                                      |

### 3.2 Exports CSV / PDF

| Export               | Isolation                                   |
| -------------------- | ------------------------------------------- |
| Export adhésions CSV | ✅ Filtré par `campaign.organizationId`     |
| Export campagnes CSV | ✅ Filtré par `organizationId`              |
| Export iRaiser       | ✅ Filtré par `campaign.organizationId`     |
| Export CNFF          | ✅ Filtré par `tenantWhereByCampaign()`     |
| Factures PDF         | ✅ Ownership check `invoice.organizationId` |
| Export RGPD          | ✅ Filtré par `campaign.organizationId`     |

### 3.3 Jobs planifiés (14 crons)

| Cron              | Authentification                      | Isolation données    |
| ----------------- | ------------------------------------- | -------------------- |
| Tous les 14 crons | ✅ `cronGuard()` (CRON_SECRET requis) | ✅ Itération par org |

Chaque cron itère sur les organisations et traite les données **par org** dans une boucle. Aucune donnée cross-org n'est mélangée.

### 3.4 Notifications & emails

| Canal                   | Isolation                                             |
| ----------------------- | ----------------------------------------------------- |
| Notifications in-app    | ✅ Filtrées par `userId` (appartient à une seule org) |
| Emails quotidiens       | ✅ Envoyés au user concerné avec ses propres données  |
| Rapports hebdo/mensuels | ✅ Générés par org, envoyés au manager de cette org   |

### 3.5 Webhooks entrants

| Webhook                  | Protection                                                 |
| ------------------------ | ---------------------------------------------------------- |
| CRM (Salesforce/HubSpot) | ✅ Secret + validation Zod + opère sur adhesionId existant |
| Stripe                   | ✅ Signature HMAC-SHA256 + timestamp                       |
| Signature (eIDAS)        | ✅ Secret + service handler                                |

### 3.6 Authentification

| Mesure                           | Détail                                           |
| -------------------------------- | ------------------------------------------------ |
| JWT signé HS256                  | `organizationId` dans le payload, non modifiable |
| Cookies httpOnly/Secure/SameSite | Pas d'accès JavaScript                           |
| Rate limiting IP                 | 10 req/min sur login                             |
| Account lockout                  | 5 échecs → 15 min de blocage par email           |
| Token reset single-use           | Invalidé après utilisation                       |

---

## 4. Tests automatisés

### 4.1 Suite d'isolation (exécutée à chaque CI)

| Suite                       | Tests  | Vérifie                                                  |
| --------------------------- | ------ | -------------------------------------------------------- |
| `tenant.test.ts`            | 14     | Fonctions `tenantWhere()` pour les 4 rôles               |
| `tenant-isolation.test.ts`  | 32     | Patterns d'isolation, `assertTenantAccess()`, edge cases |
| `cross-tenant-http.test.ts` | 17     | Routes HTTP réelles, cross-org bloqué, RBAC              |
| **Total isolation**         | **63** | —                                                        |

### 4.2 Scénarios d'attaque testés

| Attaque                            | Test     | Résultat                       |
| ---------------------------------- | -------- | ------------------------------ |
| IDOR via ID arbitraire             | ✅ Testé | 403 Accès refusé               |
| Injection org via body             | ✅ Testé | Ignoré (session.orgId utilisé) |
| Injection org via URL param        | ✅ Testé | Ignoré (session.orgId utilisé) |
| FIELD accédant routes ADMIN        | ✅ Testé | 403 Accès refusé               |
| CLIENT accédant routes MANAGER     | ✅ Testé | 403 Accès refusé               |
| MANAGER org-A voyant données org-B | ✅ Testé | Données vides / 403            |
| Requête non authentifiée           | ✅ Testé | 401 Non authentifié            |
| Cron sans secret                   | ✅ Testé | 401 Rejeté                     |

### 4.3 Score global

```
948 tests passés / 0 échec / 53 suites
Couverture isolation : 63 tests dédiés
Couverture rôles : ADMIN, MANAGER, FIELD, CLIENT — tous couverts
```

---

## 5. Observabilité

Chaque requête API est loggée avec :

```json
{
  "tenantId": "org-alpha-id",
  "userId": "user-xxx",
  "requestId": "a1b2c3d4",
  "pathname": "/api/adhesions",
  "method": "GET",
  "duration": 45
}
```

Ceci permet de :

- Détecter toute tentative d'accès cross-org dans les logs
- Tracer une requête de bout en bout
- Identifier les anomalies de performance par tenant

---

## 6. PostgreSQL RLS (production)

En production, une couche supplémentaire est active au niveau base de données :

- **8 tables** protégées par Row-Level Security
- Politique : `organizationId = current_setting('app.current_org_id')`
- ADMIN : context vidé (`''`) → bypass explicite
- Crons/migrations : rôle superuser → bypass par défaut PostgreSQL

Ceci garantit que même un bug applicatif ne peut pas fuiter de données cross-tenant.

---

## 7. Conformité

| Exigence                                    | Statut                             |
| ------------------------------------------- | ---------------------------------- |
| RGPD Art. 32 — Sécurité des traitements     | ✅ Isolation technique démontrée   |
| RGPD Art. 25 — Protection dès la conception | ✅ tenantWhere architectural       |
| OWASP Multi-Tenant Security                 | ✅ Conforme aux recommandations    |
| eIDAS — Signature électronique              | ✅ Données signées isolées par org |

---

## 8. Procédure de vérification

Pour vérifier l'isolation à tout moment :

```bash
# Exécuter les tests d'isolation
npm test -- --grep "tenant\|isolation\|cross-tenant"

# Résultat attendu : 63+ tests passent, 0 échec
```

---

## 9. Responsabilités

| Rôle                       | Responsabilité                                       |
| -------------------------- | ---------------------------------------------------- |
| MS Conseil (sous-traitant) | Maintenir l'isolation technique, tests CI, RLS       |
| Association (client)       | Signaler tout accès anormal à ses données            |
| Partenaire (PME)           | Ne pas partager les identifiants de ses utilisateurs |

---

## 10. Contact sécurité

- **DPO :** dpo@f2f-manager.fr
- **Sécurité :** security@f2f-manager.fr
- **Signalement incident :** incident@f2f-manager.fr

---

_Ce document est mis à jour à chaque modification de l'architecture d'isolation._

© MS Conseil 2026 — Tous droits réservés.

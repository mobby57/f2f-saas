# Tickets — F2F Manager

## Backlog priorisé (par impact business)

---

### 🔴 P0 — BLOQUANTS (à faire AVANT de vendre)

#### TICKET-001 : Déploiement production
**Statut :** En cours (Render build)  
**Assigné :** Moro  
**Effort :** 30 min  
**Acceptance criteria :**
- [ ] URL Render accessible publiquement
- [ ] `GET /api/health` retourne `{"status":"healthy"}`
- [ ] Login `admin@f2f.com` / `admin` fonctionne
- [ ] Navigation dashboard sans erreur 500
- [ ] Variable `NEXT_PUBLIC_APP_URL` mise à jour avec la bonne URL

---

#### TICKET-002 : Données de démo réalistes (6 mois d'historique)
**Statut :** Script prêt (`scripts/seed-demo.ts`)  
**Assigné :** Moro  
**Effort :** 15 min  
**Acceptance criteria :**
- [ ] Exécuter `npx tsx scripts/seed-demo.ts` avec les vars Turso
- [ ] 3 PME avec certifications différentes
- [ ] 900+ adhésions sur 6 mois
- [ ] Contrat Greenpeace actif avec progression visible
- [ ] Comptes démo fonctionnels (moro@ms-conseil.fr / demo2026)

---

#### TICKET-003 : Parcours démo guidé Greenpeace (10 min)
**Statut :** À faire  
**Assigné :** Moro  
**Effort :** 1h  
**Description :** Préparer un scénario de démo pas-à-pas pour montrer à Greenpeace.  
**Acceptance criteria :**
- [ ] Document markdown avec le script de démo (10 min chrono)
- [ ] Captures d'écran des pages clés
- [ ] Parcours : Login admin → Orchestrateur → Contrat GP → Attribution → Qualité → Login ONG → Portail → Transparence
- [ ] Phrases clés à dire à chaque étape

---

### 🟠 P1 — IMPORTANTS (semaine suivante)

#### TICKET-004 : Fix ESLint (70 warnings/errors)
**Statut :** À faire  
**Effort :** 2h  
**Description :** Le pre-commit hook bloque à cause de 70 erreurs ESLint. Nettoyer pour que la CI soit propre.  
**Acceptance criteria :**
- [ ] `npm run lint` passe sans erreur
- [ ] Pre-commit hook ne bloque plus
- [ ] Pas de régression (749 tests passent toujours)

---

#### TICKET-005 : Page paramètres pricing (ADMIN)
**Statut :** Lien existe, page vide  
**Effort :** 2h  
**Description :** Créer la page `/dashboard/settings/pricing` pour configurer les tarifs depuis l'UI.  
**Acceptance criteria :**
- [ ] Configurer prix/adhésion (par contrat ou global)
- [ ] Configurer les 4 paliers de rétrocession (montants + seuils volume)
- [ ] Sauvegarde en base (nouvelle table ou champ JSON sur org)
- [ ] Le service `progressive-retrocession` lit ces valeurs au lieu des constantes

---

#### TICKET-006 : Page paramètres notifications (MANAGER)
**Statut :** Lien existe, page vide  
**Effort :** 1h  
**Description :** Créer `/dashboard/settings/notifications` pour que le Manager configure ses alertes.  
**Acceptance criteria :**
- [ ] Activer/désactiver chaque type de notification
- [ ] Choisir le canal (email, SMS, in-app)
- [ ] Configurer les seuils d'alerte qualité personnalisés

---

#### TICKET-007 : Page paramètres exports (CLIENT)
**Statut :** Lien existe, page vide  
**Effort :** 1.5h  
**Description :** Créer `/dashboard/settings/exports` pour que l'ONG configure ses exports auto.  
**Acceptance criteria :**
- [ ] Choisir le format (CSV, JSON, iRaiser)
- [ ] Configurer la fréquence (quotidien, hebdo, mensuel)
- [ ] Configurer un webhook URL (push vers leur CRM)
- [ ] Tester la connexion webhook

---

#### TICKET-008 : Contester un bonus/malus (MANAGER)
**Statut :** API existe, pas d'UI  
**Effort :** 1h  
**Description :** Bouton "Contester" sur la page factures du MANAGER.  
**Acceptance criteria :**
- [ ] Bouton visible sur chaque ajustement CALCULATED
- [ ] Modal avec champ "Motif de contestation"
- [ ] Appel `POST /api/quality-adjustments/[id]/contest`
- [ ] Statut passe à CONTESTED
- [ ] Notification envoyée à l'ADMIN

---

### 🟡 P2 — NICE TO HAVE (2 semaines)

#### TICKET-009 : Page paramètres intégrations CRM
**Statut :** Service existe, pas d'UI  
**Effort :** 3h  
**Description :** Interface pour configurer la connexion Salesforce/HubSpot.  
**Acceptance criteria :**
- [ ] Formulaire : provider, API URL, client ID/secret, token
- [ ] Test de connexion (bouton "Tester")
- [ ] Mapping des champs (interface visuelle)
- [ ] Activer/désactiver la sync
- [ ] Voir les derniers logs de sync

---

#### TICKET-010 : Page paramètres automation (ADMIN)
**Statut :** Lien existe, page vide  
**Effort :** 2h  
**Description :** Vue des crons avec statut (actif/inactif, dernier run, erreurs).  
**Acceptance criteria :**
- [ ] Liste des 15 crons avec fréquence
- [ ] Statut ON/OFF par cron
- [ ] Bouton "Exécuter maintenant" (déclenche le cron manuellement)
- [ ] Dernière exécution + résultat

---

#### TICKET-011 : Invitation collecteur par email (MANAGER)
**Statut :** À faire  
**Effort :** 2h  
**Description :** Le Manager peut inviter un collecteur par email (crée le compte auto).  
**Acceptance criteria :**
- [ ] Formulaire : nom, email, équipe
- [ ] Email envoyé avec lien de connexion temporaire
- [ ] Compte créé avec rôle FIELD + organization du manager
- [ ] Le nouveau collecteur peut se connecter immédiatement

---

#### TICKET-012 : Valider/Rejeter une adhésion (CLIENT ONG)
**Statut :** API existe, pas d'UI côté CLIENT  
**Effort :** 1.5h  
**Description :** L'ONG peut valider ou rejeter des adhésions depuis son portail.  
**Acceptance criteria :**
- [ ] Liste des adhésions PENDING dans le portail client
- [ ] Boutons "Valider" / "Rejeter" (avec motif pour rejet)
- [ ] Notification au MANAGER quand rejet
- [ ] Compteur mis à jour

---

#### TICKET-013 : Export PDF rapport mensuel (CLIENT)
**Statut :** Rapport généré en JSON, pas en PDF  
**Effort :** 3h  
**Description :** Bouton "Télécharger le rapport" qui génère un PDF mis en page.  
**Acceptance criteria :**
- [ ] PDF avec logo MS Conseil + logo ONG
- [ ] KPIs, graphiques (barres survie), benchmark
- [ ] Signature "Rapport généré par F2F Manager"
- [ ] Téléchargeable depuis `/dashboard/client/reports`

---

#### TICKET-014 : Monitoring Sentry opérationnel
**Statut :** Config existe, pas connecté  
**Effort :** 30 min  
**Description :** Activer Sentry pour recevoir les erreurs en production.  
**Acceptance criteria :**
- [ ] Créer projet sur sentry.io
- [ ] Ajouter `NEXT_PUBLIC_SENTRY_DSN` dans Render
- [ ] Vérifier qu'un test event arrive
- [ ] Alertes email sur erreurs 500

---

#### TICKET-015 : Backup automatique Turso
**Statut :** Non implémenté  
**Effort :** 1h  
**Description :** Configurer un backup quotidien de la DB.  
**Acceptance criteria :**
- [ ] Turso a un système de point-in-time recovery natif → vérifier activation
- [ ] OU GitHub Action qui fait un `turso db shell ... .dump` quotidien
- [ ] Procédure de restauration documentée et testée

---

### 🟢 P3 — ÉVOLUTIONS (mois suivant)

#### TICKET-016 : IA prédictive ML (XGBoost)
**Effort :** 2 semaines  
**Description :** Remplacer le scoring par règles par un vrai modèle ML.

---

#### TICKET-017 : App mobile React Native
**Effort :** 1 mois  
**Description :** App native pour les collecteurs terrain.

---

#### TICKET-018 : Multi-pays (multi-currency, i18n DE/ES)
**Effort :** 2 mois  
**Description :** Expansion internationale.

---

#### TICKET-019 : SDK partenaires + Marketplace modules
**Effort :** 1 mois  
**Description :** API + plugins payants pour les partenaires.

---

#### TICKET-020 : Benchmark public (page dédiée anonymisée)
**Effort :** 1 semaine  
**Description :** Page publique avec stats du marché F2F (valeur d'agrégateur).

---

## Résumé

| Priorité | Tickets | Effort total |
|----------|:-------:|:------------:|
| 🔴 P0 (bloquant) | 3 | ~2h |
| 🟠 P1 (important) | 5 | ~9h |
| 🟡 P2 (nice to have) | 7 | ~15h |
| 🟢 P3 (évolutions) | 5 | ~4 mois |
| **TOTAL** | **20** | — |

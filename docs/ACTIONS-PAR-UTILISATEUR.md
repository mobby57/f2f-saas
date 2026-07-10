# Actions détaillées par utilisateur — F2F Manager

## Ce que chaque rôle peut FAIRE concrètement dans la plateforme

---

## 🎛️ ADMIN (MS Conseil — Orchestrateur)

### Gestion réseau
| Action | Page | Comment |
|--------|------|---------|
| Créer un contrat ONG | `/dashboard/orchestrator/contracts/new` | Formulaire : client, volume, zones, tarifs, dates |
| Passer un contrat en signature | `/api/contracts/[id]/sign` | Envoi Yousign/DocuSign automatique |
| Attribuer manuellement à une PME | `/dashboard/orchestrator/contracts/[id]` | Bouton "Attribuer" + choix PME + volume |
| Lancer l'attribution auto | Automatique (ou `/api/contracts/[id]/auto-assign`) | Se déclenche quand contrat → SIGNED |
| Voir le matching intelligent | `/dashboard/orchestrator/contracts/[id]` | Section "Matching" avec scores des candidats |
| Approuver une candidature PME | `/dashboard/orchestrator/applications` | Clic → crée org + user + plan accompagnement |
| Refuser une candidature | `/dashboard/orchestrator/applications` | Clic + motif |
| Valider une étape d'accompagnement | `/api/partners/accompaniment/[id]` | PATCH avec stepId + status=DONE |
| Voir le réseau complet | `/dashboard/orchestrator/partners` | Carte de chaque PME + certification |
| Exclure un partenaire | Suspension auto si NC CRITICAL | Ou manuellement via API |

### Qualité & Conformité
| Action | Page | Comment |
|--------|------|---------|
| Voir les alertes qualité | `/dashboard/alerts` | Liste des alertes EWS + non-conformités |
| Configurer les seuils | `/dashboard/settings/quality-thresholds` | Sliders certification, bonus/malus, EWS |
| Voir le benchmark réseau | `/dashboard/benchmark` | Stats + insights marché + distribution certif |
| Voir la conformité RGPD | `/dashboard/rgpd` | Statut + KPIs + historique anonymisation |
| Voir le registre traitements | `/dashboard/rgpd/registre` | Article 30 auto-généré |
| Exporter les données d'un donateur | `GET /api/rgpd/export?email=xxx` | JSON complet (Article 15) |
| Effacer un donateur | `DELETE /api/rgpd/export?email=xxx&confirm=ERASE` | Anonymisation (Article 17) |
| Lancer une anonymisation | `POST /api/rgpd { action: "anonymize_now" }` | Ou attendre le cron mensuel |
| Voir la transparence projet | `/dashboard/transparency` | KPIs partagés + économie + partenaires |

### Facturation
| Action | Page | Comment |
|--------|------|---------|
| Générer une facture | `/dashboard/billing` | Bouton "Générer" (ou cron auto mensuel) |
| Télécharger un PDF Factur-X | `/dashboard/billing` → clic PDF | Format EN 16931 conforme |
| Voir le XML Factur-X | `GET /api/invoices/[id]/pdf?format=xml` | Pour transmission PDP |
| Voir les bonus/malus calculés | `/dashboard/billing` | Ajustements avec statut |

### Paramètres
| Action | Page | Comment |
|--------|------|---------|
| Configurer les tarifs | `/dashboard/settings/pricing` | Prix, rétrocession, paliers |
| Configurer l'automation | `/dashboard/settings/automation` | Crons, séquences, seuils |
| Configurer les intégrations | `/dashboard/settings/integrations` | CRM, signature, email, SMS |
| Gérer les utilisateurs | `/dashboard/settings/users` | Créer, modifier rôles |

---

## 🤝 MANAGER (PME Partenaire)

### Mon business
| Action | Page | Comment |
|--------|------|---------|
| Voir mes contrats actifs | `/dashboard/partner/contracts` | Progression, volume, rétrocession |
| Voir mes factures + bonus/malus | `/dashboard/partner/invoices` | Télécharger PDF, contester un malus |
| Voir ma certification | `/dashboard/certification` | Niveau, critères, date expiration |
| Voir mon score d'autonomie | `/dashboard/partner/autonomy` | 6 critères, progression vers indépendance |
| Voir le benchmark réseau | `/dashboard/benchmark` | Ma position vs le réseau (anonymisé) |
| Voir la transparence projet | `/dashboard/transparency` | KPIs partagés du contrat en cours |

### Terrain
| Action | Page | Comment |
|--------|------|---------|
| Créer une mission | `/dashboard/missions/new` | Date, lieu, équipe, capacité |
| Planifier la semaine | `/dashboard/planning` | Vue calendrier |
| Saisir une adhésion | `/dashboard/adhesions/new` | Formulaire terrain (ou via collecteur) |
| Voir les adhésions | `/dashboard/adhesions` | Liste filtrée par campagne/statut |
| Check-in sur une mission | `/dashboard/missions/[id]` | Bouton check-in (géoloc) |

### Équipe
| Action | Page | Comment |
|--------|------|---------|
| Voir mon équipe | `/dashboard/team` | Liste des collecteurs + stats |
| Ajouter un collecteur | `/dashboard/teams/[id]` | Ajouter un membre |
| Définir les objectifs | `/dashboard/settings/objectives` | Targets jour/semaine/mois par collecteur |
| Voir la performance | `/dashboard/performance` | Stats équipe + individuelles |

### Qualité
| Action | Page | Comment |
|--------|------|---------|
| Voir mon score qualité | `/dashboard/quality` | Survie M1/M3/M6, risque, tendance |
| Voir mes alertes | `/dashboard/alerts` | Non-conformités + EWS |
| Configurer mes notifications | `/dashboard/settings/notifications` | Seuils, rappels |
| Configurer le parcours donateur | `/dashboard/settings/onboarding-config` | Séquences email/SMS |

---

## ✍️ FIELD (Collecteur terrain)

### Quotidien
| Action | Page | Comment |
|--------|------|---------|
| Voir ma journée | `/dashboard/my-day` | Missions du jour, objectif, stats temps réel |
| Voir mes missions | `/dashboard/my-missions` | Toutes mes missions à venir |
| Faire un check-in | `/dashboard/missions/[id]` | Bouton "Je suis arrivé" (géoloc) |
| Faire un check-out | `/dashboard/missions/[id]` | Bouton "Je quitte" |
| Saisir une adhésion | `/dashboard/adhesions/new` | Formulaire complet (même offline) |
| Voir ma performance | `/dashboard/performance` | Adhésions du jour/semaine, score qualité |

### Offline
| Action | Comment |
|--------|---------|
| Saisir hors connexion | La PWA stocke en IndexedDB |
| Sync auto au retour | Service Worker synchronise |

---

## 🏛️ CLIENT (ONG — Association)

### Suivi
| Action | Page | Comment |
|--------|------|---------|
| Voir le tableau de bord | `/dashboard/client/portal` | KPIs temps réel, checkpoints qualité |
| Voir mes contrats | `/dashboard/client/contracts` | Progression, partenaires affectés + certif |
| Voir la transparence projet | `/dashboard/transparency` | Mêmes KPIs que MS Conseil (preuve) |
| Voir les indicateurs qualité | `/dashboard/client/kpi` | Survie détaillée, rétention, tendances |
| Voir les campagnes | `/dashboard/client/campaigns` | Progression par campagne |

### Données
| Action | Page | Comment |
|--------|------|---------|
| Télécharger un rapport | `/dashboard/client/reports` | PDF hebdomadaire auto-généré |
| Voir l'audit trail RGPD | `/dashboard/client/audit` | Qui a accédé à quoi, quand |
| Exporter les adhésions | Via le portail (CSV/JSON) | Bouton export |

### Configuration (autonomie)
| Action | Page | Comment |
|--------|------|---------|
| Personnaliser le portail | `/dashboard/client/branding` | Logo + couleurs (color picker) |
| Configurer les formulaires | `/dashboard/client/form-config` | Ajouter/retirer des champs par campagne |
| Configurer mes alertes | `/dashboard/settings/alerts` | Seuils qualité, fréquence rapports |
| Configurer mes exports | `/dashboard/settings/exports` | Format, fréquence, webhook CRM |

---

## 🤖 ACTIONS AUTOMATIQUES (aucune intervention humaine)

| Action | Déclencheur | Résultat |
|--------|-------------|----------|
| Attribution contrat → PME | Contrat passe à SIGNED | Scoring 6 critères + campagnes créées |
| Onboarding adaptatif | Adhésion créée | 3/5/8 touchpoints selon le risque |
| Alerte qualité | Cron quotidien | Notification si survie < seuils |
| Early Warning | Cron hebdomadaire | Détection 4 sem. avant décrochage |
| Bonus/Malus | Cron mensuel (5 du mois) | Calcul + notification + contestation 15j |
| Non-conformité | Cron quotidien | Détection auto + escalade SLA |
| Certification | Cron mensuel (1er) | Réévaluation + notification up/down |
| Facturation | Cron mensuel (1er) | Facture ONG + rétrocession PME |
| Reports | Cron mensuel (2) | Rapport réseau + par partenaire |
| Recovery donateur | Cron quotidien | Séquence 21j si échec prélèvement |
| Donor retention | Cron mar+ven | Scan risque + Engage & Retain auto |
| Anonymisation RGPD | Cron mensuel (15) | Données > 13 mois anonymisées |
| Accompagnement | Cron hebdomadaire | Rappels étapes aux PME |
| Volume contrat | Chaque adhésion | Incrémente le compteur automatiquement |
| Notification nouveau contrat | Contrat SIGNED | Broadcast à toutes les PME |

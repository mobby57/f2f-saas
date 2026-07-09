# Argumentaire de différenciation — MS Conseils vs Incumbents

## À destination de Greenpeace France | AO Collecte F2F 2027

---

## Le constat : pourquoi les agences traditionnelles échouent sur la qualité

Les acteurs historiques du F2F (ONG Conseil, Becombat, Collecteam, Médiaprism) fonctionnent tous sur le même modèle :

1. **Collecte terrain** → tablettes basiques ou papier
2. **Saisie en batch** → remontée J+1 à J+3
3. **Reporting Excel** → envoyé en fin de semaine ou fin de mois
4. **Mesure de l'attrition** → constatée après coup (M+3, M+6, M+12)
5. **Correction** → tardive, réactive, jamais prédictive

**Résultat :** l'attrition moyenne du secteur est de 35-40% à 12 mois. Greenpeace exige < 20%. L'écart est structurel, pas conjoncturel.

---

## Notre approche : la qualité par la technologie

### MS Conseils ≠ une agence de collecte classique

| | Agence traditionnelle | MS Conseils |
|---|---|---|
| **Modèle** | Prestataire terrain | Opérateur technologique du fundraising |
| **Outil principal** | Tablette + CRM générique | Plateforme propriétaire F2F Manager |
| **Mesure qualité** | Après coup (reporting mensuel) | En temps réel (scoring à la saisie) |
| **Prédiction attrition** | Aucune | Score 0-100 dès la signature |
| **Réaction** | Réactive (on constate, on ajuste) | Proactive (on bloque avant que ça arrive) |
| **Transparence** | Rapport PDF hebdo par email | Portail client live 24/7 |
| **Livraison données** | Batch J+2 à J+5 | Temps réel (webhook/API) |
| **Offline terrain** | Connexion requise | PWA offline-first (IndexedDB + sync) |
| **Validation IBAN** | Manuelle ou basique | Algorithmique (mod-97 + base SEPA) |
| **Conformité quotas** | Contrôle manuel en fin de semaine | Blocage automatique si seuil dépassé |

---

## Les 5 avantages décisifs pour Greenpeace

### 1. Scoring prédictif = moins d'attrition dès le départ

Notre Quality Engine attribue un score 0-100 à chaque adhésion **au moment de la saisie** :

- **Score < 40** → rejet automatique (le recruteur est alerté immédiatement)
- **Score 40-60** → validation obligatoire par le Team Leader
- **Score > 60** → validé, intégré au flux

**Facteurs analysés :** âge, montant, historique spot, heure de collecte, durée d'échange, cohérence IBAN/identité.

**Impact concret :** on filtre les adhésions à risque AVANT qu'elles n'entrent dans le fichier Greenpeace. Les concurrents ne mesurent l'attrition que 30 à 90 jours après.

### 2. Portail client temps réel = transparence totale

Greenpeace dispose d'un accès dédié avec :

- Dashboard live : PA du jour, scoring moyen, répartition géographique
- Courbes d'attrition glissantes (pré-attrition, M1, M3, M6, M12)
- Alertes automatiques si un seuil contractuel est approché
- Audit trail complet de chaque adhésion
- Export à la demande (CSV, API, webhook Salesforce)

**Pas besoin d'attendre un reporting hebdomadaire.** L'information est disponible en permanence.

### 3. Automation Engine = réactivité sans intervention humaine

Des règles configurables déclenchent des actions automatiques :

| Événement | Action automatique |
|---|---|
| Score moyen d'une équipe < 50 sur 3 jours | Alerte Team Leader + notification GP |
| Quota 18-25 ans > 30% (pré-seuil) | Alerte recruteur + blocage à 35% |
| Taux de rejet IBAN > 3% sur une semaine | Audit équipe déclenché |
| Pré-attrition > 12% sur 2 semaines | Comité qualité convoqué |

**Les concurrents découvrent ces problèmes dans leur reporting mensuel.** Nous les détectons en heures.

### 4. PWA offline-first = aucune donnée perdue sur le terrain

Le terrain, c'est des centres commerciaux en sous-sol, des zones rurales, des événements sans réseau. Notre application :

- Fonctionne **sans connexion internet** (Service Worker + IndexedDB)
- Synchronise automatiquement dès le retour du réseau
- Valide les IBAN en local (algorithme embarqué)
- Aucune perte de donnée, aucun "je n'ai pas pu enregistrer"

**Les solutions concurrentes nécessitent une connexion permanente** ou recourent au papier en backup (risques d'erreur, délais de saisie).

### 5. Onboarding donateur automatisé = rétention dès J+1

Notre module d'onboarding déclenche automatiquement :

| Délai | Action | Canal |
|---|---|---|
| J+0 | Email de bienvenue personnalisé | Brevo |
| J+2 | Appel de confirmation/bienvenue | Twilio |
| J+5 | SMS de remerciement + lien espace donateur | Twilio |
| J+14 | Email "votre impact" (première campagne en cours) | Brevo |
| J+30 | Vérification premier prélèvement réussi | Webhook Stripe |

**Ce parcours est le levier #1 pour réduire l'attrition M1.** Les agences traditionnelles font un appel de bienvenue... quand elles y pensent.

---

## Réponse aux objections prévisibles

### "Vous êtes nouveau, pas de track record"

**Notre réponse :**
- La plateforme est fonctionnelle et testée (138 tests automatisés, 0 erreur)
- Nous proposons une démo live pour le prouver
- Notre modèle économique nous pénalise si la qualité baisse (avoir de 5% si attrition > seuil)
- Nous offrons une garantie de volume plancher (90%)
- Les "anciens" du secteur ont du track record... mais aussi 35-40% d'attrition

### "Votre prix est plus élevé que les gros acteurs"

**Notre réponse :**
- Le coût réel d'un PA n'est pas son prix d'achat, c'est son **coût par PA retenu à 12 mois**
- Un PA à 180€ qui attrite à 35% coûte réellement 277€/PA retenu
- Un PA à 220€ qui attrite à 17% coûte réellement 265€/PA retenu
- **Nous sommes moins chers sur le KPI qui compte : le coût d'acquisition net**

| | Agence classique | MS Conseils |
|---|---|---|
| Prix/PA | 180€ | 220€ |
| Attrition M12 | 35% | 17% |
| PA retenus sur 100 | 65 | 83 |
| **Coût/PA retenu** | **277€** | **265€** |
| Économie sur 1 500 PA | — | **+18 000€** |

### "Vous ne couvrez pas tout le territoire national"

**Notre réponse :**
- Nous nous positionnons sur les canaux où nous excellons (sites privés Moselle/Meurthe-et-Moselle)
- Greenpeace peut retenir plusieurs prestataires par canal
- Mieux vaut un partenaire excellent sur un périmètre que médiocre partout
- Notre technologie est déployable nationalement pour la phase 2 (2028)

### "Capital social de 2€, comment vous faire confiance ?"

**Notre réponse :**
- Le capital social n'a aucune corrélation avec la capacité opérationnelle
- Notre modèle repose sur la facturation mensuelle au PA activé (pas d'investissement lourd)
- RC Pro à 5M€/sinistre = garantie financière réelle
- Engagement contractuel avec pénalités et garantie de volume

### "Pourquoi vos équipes terrain seraient meilleures que celles des gros ?"

**Notre réponse :**

Le problème structurel des grosses agences : **un patron gère 50 salariés, capte toute la marge, et les recruteurs terrain n'ont aucun intéressement à la qualité.** Résultat : turnover élevé, motivation faible, qualité moyenne.

Notre modèle inverse cette logique :

| | Agence classique (50 salariés, 1 patron) | Réseau MS Conseils |
|---|---|---|
| **Structure** | Hiérarchie verticale, marge captée en haut | Réseau de petites équipes autonomes |
| **Rétrocession terrain** | Le patron garde 40-60% de marge | 84-94% du prix rétrocédé au partenaire (grille progressive) |
| **Motivation** | Le recruteur est un salarié parmi 50 | Le recruteur travaille dans une petite structure où sa contribution est visible |
| **Intéressement qualité** | Aucun (payé au volume) | Bonus qualité cumulatifs (+45€/PA si rétention haute) |
| **Progression** | Aucune — le patron gagne pareil que tu fasses 100 ou 300 PA | Plus tu produis en qualité, plus ton taux unitaire monte |
| **Turnover** | 60-80%/an (moyenne secteur) | < 30% (structure à taille humaine, rémunération juste) |
| **Encadrement** | 1 TL pour 12-15 recruteurs | 1 TL pour 6-8 max (charte réseau) |

**Pourquoi ça marche pour Greenpeace :**
- Des recruteurs mieux encadrés → meilleure formation → meilleure qualité
- Des partenaires justement rémunérés → pas de pression à tricher sur les volumes
- Des structures à taille humaine → responsabilisation individuelle
- Un partage de valeur transparent → alignement d'intérêts à tous les niveaux

**En résumé :** on attire les meilleurs profils terrain parce qu'on offre un cadre plus juste. Et des recruteurs motivés et bien encadrés, c'est moins d'attrition pour Greenpeace.

---

## Ce que Greenpeace gagne en travaillant avec MS Conseils

1. **Moins d'attrition** → plus de donateurs actifs à 12 mois → plus de revenus nets
2. **Visibilité totale** → plus besoin de "faire confiance" au reporting prestataire
3. **Réactivité** → les problèmes sont détectés en heures, pas en semaines
4. **Innovation** → Greenpeace bénéficie d'une technologie que les gros acteurs n'ont pas
5. **Alignement d'intérêts** → notre marge dépend de la qualité, pas du volume

---

## Synthèse en une phrase

> **MS Conseils est le seul prestataire qui peut garantir à Greenpeace une visibilité temps réel sur la qualité de chaque adhésion collectée, avec un scoring prédictif qui filtre les risques d'attrition avant qu'ils n'entrent dans le fichier donateurs.**

Les autres livrent des PA et croisent les doigts. Nous livrons des PA qualifiés et nous le prouvons en continu.

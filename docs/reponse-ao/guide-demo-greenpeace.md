# Guide de démo F2F Manager — Visio Greenpeace

## Objectif : convaincre en 20 minutes que notre technologie change la donne

---

## Préparation avant la visio

### Données de démo à préparer

Avant la visio, paramétrer l'environnement de démo avec :

- **Organisation** : "Greenpeace France (Pilote)"
- **Campagne** : "Collecte F2F Moselle Q1 2027"
- **Équipe** : 2 Team Leaders + 8 recruteurs fictifs
- **Adhésions** : 50-100 adhésions de test avec des scores variés (high/medium/low)
- **Seuils** : configurer les seuils Greenpeace (pré-attrition 14%, M1 18%, quota 18-25 35%)

### Checklist technique

- [ ] Environnement de démo en ligne (pas localhost)
- [ ] Compte CLIENT prêt pour Greenpeace (portail lecture seule)
- [ ] Données réalistes (pas de "test test", "aaa@bbb.com")
- [ ] Connexion stable + backup 4G
- [ ] Partage d'écran testé
- [ ] Mode offline préparé (couper le wifi pour la démo terrain)

---

## Déroulé de la démo (20 min)

### Minute 0-2 : Accroche

> "Greenpeace exige une attrition < 20% à 12 mois. La moyenne du secteur est à 35-40%. L'écart, c'est un problème de mesure et de réactivité. Aujourd'hui je vais vous montrer comment on résout ça."

**Ne pas :** commencer par "voici notre entreprise, notre historique..."
**Faire :** aller droit au problème et à la solution.

---

### Minute 2-7 : Le portail Greenpeace (vue CLIENT)

Se connecter avec le compte CLIENT pour montrer ce que Greenpeace verrait :

#### Dashboard principal
- KPIs du jour : PA collectés, score qualité moyen, pré-attrition glissante
- Graphiques : évolution hebdo, répartition par canal, par tranche d'âge
- **Point clé :** "Tout ce que vous voyez ici est mis à jour en temps réel. Pas de reporting à attendre."

#### Qualité
- Montrer la courbe d'attrition avec les seuils Greenpeace en overlay
- Montrer une alerte : "Score moyen équipe B < 50 depuis 2 jours"
- **Point clé :** "Vous voyez un problème se former AVANT qu'il n'impacte vos KPIs contractuels."

#### Audit trail
- Montrer le détail d'une adhésion : score, facteurs, statut, historique
- **Point clé :** "Chaque adhésion est traçable, scorée, vérifiable. Transparence totale."

---

### Minute 7-12 : La vue terrain (vue MANAGER/FIELD)

Basculer sur le compte MANAGER :

#### Saisie d'une adhésion (simuler)
- Remplir un formulaire : prénom, nom, IBAN, montant, âge
- Montrer la validation IBAN en temps réel
- Montrer le score qui s'affiche : "72/100 — LOW RISK ✅"
- Changer l'âge à 19 ans + montant 10€ → score tombe à 38 → "REJECTED ❌"
- **Point clé :** "Le recruteur sait immédiatement si l'adhésion sera comptabilisée. Pas de mauvaise surprise."

#### Mode offline (la démo qui marque)
- **Couper le wifi** (ou simuler) devant les participants
- Saisir une adhésion → ça fonctionne normalement
- Rétablir la connexion → synchronisation automatique
- **Point clé :** "En centre commercial, en zone rurale, en sous-sol de gare — nos recruteurs ne sont jamais bloqués."

#### Contrôle des quotas
- Montrer le widget "Répartition 18-25 ans : 28% / 35% max"
- Expliquer le blocage automatique si le seuil est atteint
- **Point clé :** "Vous n'avez pas besoin de nous faire confiance sur les quotas. Le système les impose."

---

### Minute 12-16 : Quality Engine et prédiction

#### Scoring détaillé
- Montrer le détail d'un score : facteurs contributifs, poids, explication
- Montrer la distribution des scores sur la campagne (histogramme)
- **Point clé :** "On ne collecte pas au hasard. Chaque adhésion est qualifiée objectivement."

#### Prédiction d'attrition
- Montrer la prédiction à M1, M3, M6, M12 pour un lot d'adhésions
- Montrer les adhésions "à risque" identifiées pour recontact prioritaire
- **Point clé :** "On sait quelles adhésions risquent de partir. On agit avant."

#### Onboarding automatisé
- Montrer le funnel : email J+0, appel J+2, SMS J+5...
- Montrer les KPIs du funnel (taux d'ouverture, taux de confirmation)
- **Point clé :** "L'engagement du donateur commence à la seconde où il signe, pas quand on a le temps de l'appeler."

---

### Minute 16-18 : Reporting et intégration Salesforce

#### Export et intégration
- Montrer l'export CSV avec le mapping Salesforce
- Montrer la configuration webhook (URL + format + fréquence)
- **Point clé :** "Livraison quotidienne automatisée dans votre Salesforce. Zéro intervention manuelle."

#### Rapport hebdomadaire automatique
- Montrer un exemple de rapport généré automatiquement
- Contenu : volume, qualité, alertes, prévisionnel
- **Point clé :** "Vous recevez ça chaque lundi matin sans que personne n'appuie sur un bouton."

---

### Minute 18-20 : Synthèse et prochaines étapes

> "En résumé : vous avez une visibilité totale, en temps réel, sur la qualité de chaque adhésion collectée en votre nom. Les problèmes sont détectés en heures, pas en semaines. Et vos donateurs sont engagés dès la première seconde."

**Questions à poser à Greenpeace :**
- "Quel est votre mapping Salesforce actuel ? On peut configurer l'intégration en avance."
- "Souhaitez-vous un accès de test au portail pour explorer par vous-mêmes ?"
- "Y a-t-il des KPIs spécifiques que vous voudriez voir sur le dashboard ?"

---

## Messages clés à répéter

1. **"Temps réel, pas temps différé"** — notre différence fondamentale
2. **"Prédictif, pas réactif"** — on filtre les risques avant, pas après
3. **"Transparent, pas déclaratif"** — Greenpeace voit tout, tout le temps
4. **"Automatisé, pas artisanal"** — qualité systémique, pas dépendante d'individus

---

## Pièges à éviter

| ❌ Ne pas faire | ✅ Faire à la place |
|---|---|
| Montrer toutes les features | Se concentrer sur les 5 qui parlent à GPF |
| Parler technique (API, webhooks, Prisma) | Parler bénéfice métier (moins d'attrition, plus de visibilité) |
| S'excuser d'être nouveau | Assumer : "on est nouveau donc on est meilleur techniquement" |
| Comparer frontalement les concurrents | Montrer ce qu'on fait et laisser GPF comparer |
| Promettre des fonctionnalités futures | Montrer ce qui marche aujourd'hui |

---

## Après la démo

1. Envoyer un accès de test au portail CLIENT dans l'heure
2. Envoyer un récap écrit des points discutés sous 24h
3. Proposer un 2ème échange technique si GPF veut voir l'intégration Salesforce
4. Relancer sous 1 semaine si pas de retour

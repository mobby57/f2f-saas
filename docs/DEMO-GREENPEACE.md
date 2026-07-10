# Script de démo Greenpeace — 10 minutes chrono

## Objectif
Montrer à Greenpeace que la plateforme est live, fonctionnelle, et répond à TOUS leurs besoins.

---

## Avant la démo
- URL : `https://[VOTRE-URL-RENDER].onrender.com`
- Ouvrir 2 onglets (un admin, un ONG)
- S'assurer que la DB est seedée (897 adhésions visibles)

---

## Parcours (10 min)

### 1. La page publique (30 sec)
**URL :** `/partners`

**Dire :** "Voici notre réseau. Chaque partenaire est certifié objectivement par la data. Bronze, Silver, Gold — pas de déclaratif, que de la mesure."

---

### 2. Login Admin MS Conseil (30 sec)
**Login :** `moro@ms-conseil.fr` / `demo2026`
**URL :** `/dashboard/orchestrator`

**Dire :** "Voici mon cockpit d'orchestrateur. Je vois tout le réseau en temps réel : contrats, partenaires, qualité, alertes."

---

### 3. Le contrat Greenpeace (1 min)
**URL :** `/dashboard/orchestrator/contracts`
→ Cliquer sur CTR-2026-GP-001

**Dire :** "Voici votre contrat. 1200 adhésions cible, 3 partenaires affectés. Vous voyez la progression en temps réel : 897 réalisées, 75% de l'objectif. Chaque partenaire avec son volume et son score qualité."

**Montrer :** La section matching intelligent si du volume reste à attribuer.

---

### 4. Les partenaires certifiés (1 min)
**URL :** `/dashboard/orchestrator/partners`

**Dire :** "3 PME labellisées. Gold = 84/100 d'audit, 83% de survie M3. Bronze = en montée, accompagné. Si un partenaire décroche, je le détecte 4 semaines à l'avance grâce au Early Warning System."

---

### 5. Le Quality Engine (2 min)
**URL :** `/dashboard/quality`

**Dire :** "C'est notre différenciateur. On ne mesure pas juste la signature — on mesure la SURVIE. M1, M3, M6, M12. Le coût réel d'une adhésion dépend de sa qualité. Une adhésion à 70% de survie coûte en réalité 371€, pas 260€. Ça rend la mauvaise qualité visible et inacceptable."

**Point clé :** "Aucune autre agence en France ne fait ça."

---

### 6. La rétention donateur (1 min)
**URL :** `/api/retention?action=scan` (montrer le JSON)

**Dire :** "On ne se contente pas de mesurer l'attrition. On la COMBAT. Chaque donateur a un score de risque continu. Les CRITICAL reçoivent un appel immédiat. Les AT_RISK reçoivent un email d'impact + SMS. On propose un downgrade plutôt qu'une annulation — 30% acceptent."

---

### 7. Switch vers le portail ONG (2 min)
**Login :** `demo-ong@greenpeace.fr` / `demo2026`
**URL :** `/dashboard/client/portal`

**Dire :** "Voici VOTRE portail. Vous voyez exactement ce que nous voyons. Pas de filtre, pas d'embellissement."

**Montrer :**
- `/dashboard/client/contracts` → Progression + partenaires + certification
- `/dashboard/transparency` → "Les mêmes KPIs pour tout le monde. C'est ça la transparence."
- `/dashboard/client/branding` → "Vous pouvez mettre votre logo et vos couleurs."

---

### 8. La facturation (30 sec)
**Dire :** "Factures conformes Factur-X (obligatoire septembre 2026). PDF + XML embarqué. Vous êtes prêts pour la dématérialisation."

---

### 9. La conformité RGPD (30 sec)
**URL :** `/dashboard/rgpd` (login admin)

**Dire :** "Anonymisation automatique à 13 mois. Registre des traitements Article 30 auto-généré. Export donateur en un clic (Article 15). DPA signé avec chaque partenaire."

---

### 10. Le closing (1 min)

**Dire :**

> "Pour résumer :
> - Un interlocuteur unique (moi)
> - Des partenaires certifiés et interchangeables
> - Une qualité mesurée objectivement, pas déclarée
> - Une transparence totale — vous voyez tout en temps réel
> - Une prédiction de l'attrition AVANT qu'elle arrive
> - Conforme Factur-X et RGPD dès le jour 1
> 
> Ce que je vous propose : un pilote de 3 mois sur une zone.
> Vous verrez les résultats dans votre portail dès la première semaine.
> Si la qualité n'est pas au rendez-vous, vous le verrez avant moi."

---

## Objections anticipées

| Objection | Réponse |
|-----------|---------|
| "Vous êtes nouveau, pas d'historique" | "J'ai 10 ans d'expérience dans le secteur. Et la plateforme mesure tout — vous verrez les résultats dès la semaine 1, pas dans 6 mois." |
| "C'est cher (260€)" | "Le coût RÉEL d'une adhésion dépend de sa survie. À 70% de survie (marché), ça coûte 371€. Nous visons 80%+ = 325€ réel. Moins cher, meilleure qualité." |
| "On a déjà un prestataire" | "Justement. Comparez les taux de survie à M3. Si votre prestataire actuel ne vous les donne pas… pourquoi ?" |
| "RGPD ?" | "DPA conforme Article 28, anonymisation auto 13 mois, registre Article 30, export Article 15 en un clic. Plus conforme que 99% du marché." |
| "Et si un partenaire est mauvais ?" | "Le système le détecte 4 semaines avant via l'EWS. S'il ne corrige pas → non-conformité → escalade → suspension. Et un autre partenaire prend le relais sans interruption." |

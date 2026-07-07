# Registre des traitements — MS Conseils

**Article 30 du RGPD**
**Document interne — Ne pas publier**

Dernière mise à jour : juillet 2026

---

## Informations sur le responsable de traitement

| Champ | Valeur |
|-------|--------|
| Organisme | MS Conseils |
| SIREN | 939 086 773 |
| RCS | Metz |
| Adresse | 11 Rue du Pigeonnier, 57070 Metz |
| Représentant | Moro SIDIBE & Sarra BOUDJELLAL (co-gérants) |
| DPO | dpo@f2f-manager.fr |

---

## Traitement 1 — Gestion des adhésions (donateurs)

| Champ | Valeur |
|-------|--------|
| **Finalité** | Enregistrement, suivi et pilotage des adhésions collectées en face-à-face |
| **Base légale** | Exécution du contrat (mandat SEPA signé par le donateur) |
| **Catégories de personnes** | Donateurs (personnes physiques) |
| **Catégories de données** | Nom, prénom, email, téléphone, adresse, IBAN, montant mensuel, date de signature, statut de l'adhésion |
| **Destinataires** | Association créancière (responsable conjoint), personnel habilité de MS Conseils, entreprise partenaire (saisie terrain) |
| **Transferts hors UE** | Non |
| **Durée de conservation** | Durée du mandat + 5 ans (prescription) |
| **Mesures de sécurité** | Chiffrement TLS, RBAC, isolation multi-tenant, validation IBAN, accès restreint par rôle |

---

## Traitement 2 — Onboarding donateur (parcours post-signature)

| Champ | Valeur |
|-------|--------|
| **Finalité** | Accompagnement du donateur entre la signature et le 1er prélèvement réussi |
| **Base légale** | Exécution du contrat (optimisation du mandat signé) |
| **Catégories de personnes** | Donateurs |
| **Catégories de données** | Nom, prénom, email, téléphone, dates des étapes du parcours, résultat de l'appel, résultat du prélèvement |
| **Destinataires** | Brevo (emails), Twilio (SMS), personnel habilité MS Conseils |
| **Transferts hors UE** | SMS via Twilio (USA) — Clauses contractuelles types |
| **Durée de conservation** | 13 mois après la dernière interaction |
| **Mesures de sécurité** | Templates sans données sensibles dans le corps, logs d'envoi, accès restreint |

---

## Traitement 3 — Scoring qualité et prédiction d'attrition

| Champ | Valeur |
|-------|--------|
| **Finalité** | Évaluation objective de la qualité des adhésions, prédiction du risque d'annulation |
| **Base légale** | Intérêt légitime (amélioration de la qualité du service pour les associations) |
| **Catégories de personnes** | Donateurs (indirectement), recruteurs (agrégé) |
| **Catégories de données** | Données de survie de l'adhésion (jalons M+1, M+3, M+6, M+12), score calculé, niveau de risque |
| **Destinataires** | Personnel habilité MS Conseils, associations (agrégé), partenaires (leur propre périmètre) |
| **Transferts hors UE** | Non |
| **Durée de conservation** | Durée du contrat + 3 ans (statistiques) |
| **Mesures de sécurité** | Scores agrégés (pas individuels pour les associations), pas de décision automatisée impactant le donateur |

---

## Traitement 4 — Gestion des utilisateurs (recruteurs, managers, clients)

| Champ | Valeur |
|-------|--------|
| **Finalité** | Authentification, autorisation, pilotage de l'activité terrain |
| **Base légale** | Exécution du contrat (accès à la plateforme SaaS) |
| **Catégories de personnes** | Utilisateurs de la plateforme (salariés des partenaires, employés des associations) |
| **Catégories de données** | Nom, prénom, email professionnel, rôle, organisation, équipe, mot de passe hashé |
| **Destinataires** | Personnel habilité MS Conseils, administrateurs de l'organisation |
| **Transferts hors UE** | Non |
| **Durée de conservation** | Durée du contrat + 1 an |
| **Mesures de sécurité** | bcrypt cost 12, JWT 8h, RBAC, rate limiting |

---

## Traitement 5 — Géolocalisation terrain (check-ins)

| Champ | Valeur |
|-------|--------|
| **Finalité** | Pointage des présences terrain, vérification des zones de mission |
| **Base légale** | Consentement (géolocalisation activée volontairement par le recruteur) |
| **Catégories de personnes** | Recruteurs terrain (utilisateurs FIELD) |
| **Catégories de données** | Latitude, longitude, horodatage check-in/out, mission associée |
| **Destinataires** | Manager de l'organisation, personnel habilité MS Conseils (support) |
| **Transferts hors UE** | Non |
| **Durée de conservation** | 12 mois |
| **Mesures de sécurité** | Données accessibles uniquement au manager de l'organisation, pas de tracking continu |

---

## Traitement 6 — Facturation

| Champ | Valeur |
|-------|--------|
| **Finalité** | Génération et suivi des factures entre MS Conseils et les partenaires/associations |
| **Base légale** | Obligation légale (conservation des factures) + Exécution du contrat |
| **Catégories de personnes** | Représentants légaux des organisations partenaires/clientes |
| **Catégories de données** | Raison sociale, adresse, SIRET, montants, nombre d'adhésions, dates |
| **Destinataires** | Personnel comptable MS Conseils, expert-comptable |
| **Transferts hors UE** | Non |
| **Durée de conservation** | 10 ans (obligation fiscale) |
| **Mesures de sécurité** | Accès restreint aux rôles ADMIN/MANAGER, PDF signés numériquement |

---

## Traitement 7 — Logs et sécurité

| Champ | Valeur |
|-------|--------|
| **Finalité** | Sécurité de la plateforme, détection d'intrusion, audit |
| **Base légale** | Intérêt légitime (sécurité des systèmes d'information) |
| **Catégories de personnes** | Tous les utilisateurs |
| **Catégories de données** | Adresse IP (anonymisée), horodatage, actions effectuées, user-agent |
| **Destinataires** | Personnel technique habilité de MS Conseils |
| **Transferts hors UE** | Non |
| **Durée de conservation** | 12 mois |
| **Mesures de sécurité** | Stockage sécurisé, accès restreint, pas de corrélation avec l'identité sauf enquête de sécurité |

---

## Sous-traitants

| Sous-traitant | Finalité | Localisation | DPA signé | Données concernées |
|---------------|----------|-------------|-----------|-------------------|
| Brevo (Sendinblue) | Emails transactionnels | France (UE) | Oui | Email, prénom du donateur |
| Twilio | SMS | USA + UE | Oui (CCT) | Téléphone du donateur |
| Vercel (ou hébergeur) | Hébergement | UE | Oui | Toutes les données applicatives |
| Stripe | Webhooks paiement | Irlande (UE) | Oui | ID adhésion, résultat du paiement |

---

## Mesures de sécurité transversales

| Mesure | Implémentation |
|--------|---------------|
| Chiffrement en transit | TLS 1.3 sur toutes les communications |
| Hashage mots de passe | bcrypt cost 12 |
| Isolation des données | Multi-tenant avec `tenantWhere()` systématique |
| Contrôle d'accès | RBAC 4 niveaux (ADMIN, MANAGER, FIELD, CLIENT) |
| Protection applicative | Rate limiting (4 presets), validation Zod, headers sécurité |
| Cookies | httpOnly, Secure, SameSite=Strict |
| Journalisation | Logs structurés JSON, accès audités |
| Sauvegardes | Quotidiennes, chiffrées, rétention 30 jours |
| Tests de sécurité | 138 tests automatisés, headers de sécurité vérifiés |

---

## Historique des modifications

| Date | Modification | Auteur |
|------|-------------|--------|
| Juillet 2026 | Création initiale du registre | MS Conseils |

---

*Ce document est tenu à la disposition de la CNIL en cas de contrôle (article 30 RGPD).*

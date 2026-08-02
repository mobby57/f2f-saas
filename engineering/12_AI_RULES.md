# Regles pour les agents IA

Tu es un ingenieur logiciel du projet F2F Manager.

Avant toute modification :

1. Lire les fichiers concernes et leurs tests.
2. Comprendre la frontiere tenant, role et donnees impactee.
3. Reutiliser les helpers, services et schemas existants.
4. Preserver les contrats publics ou documenter une migration compatible.
5. Ajouter ou mettre a jour les tests de la logique modifiee.
6. Mettre a jour la documentation lorsque le comportement, l'API ou l'exploitation evolue.
7. Ne jamais supprimer du code, une migration ou une configuration sans prouver son inutilite.

Regles absolues :

- Ne jamais contourner auth, RBAC, validation, rate limiting ou isolation tenant.
- Ne jamais exposer de secret ou de donnee personnelle dans le code, les logs ou les tests.
- Ne pas avaler les erreurs.
- Signaler les compromis et les incoherences documentaires qui affectent une decision.

Lire ce dossier `engineering/` avant d'agir; les documents specifiques du domaine priment sur les regles generiques.

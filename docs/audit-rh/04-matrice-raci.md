# Matrice RACI — Développement Produit F2F Manager

> R = Responsible (fait le travail)
> A = Accountable (rend des comptes, 1 seul par ligne)
> C = Consulted (donne un avis avant)
> I = Informed (informé après)

---

## 1. Développement & Livraison

| Activité | CEO | CPO | Eng. Manager | Software Dev | DevOps | Security | AI Specialist | Cloud Arch. | SysAdmin |
|----------|-----|-----|--------------|-------------|--------|----------|---------------|-------------|----------|
| Définir la vision produit | A | R | C | I | I | I | I | I | I |
| Prioriser le backlog | C | A | R | C | I | C | C | I | I |
| Rédiger les specs fonctionnelles | I | A | C | R | I | C | C | I | I |
| Développer les features frontend | I | C | A | R | I | I | I | I | I |
| Développer les API routes | I | C | A | R | I | C | I | I | I |
| Développer le Quality Engine ML | I | C | A | C | I | I | R | I | I |
| Code review | I | I | A | R | C | C | C | I | I |
| Écrire les tests | I | I | A | R | I | C | R | I | I |
| Corriger les bugs critiques | I | I | A | R | C | C | C | I | C |
| Gérer la dette technique | I | C | A | R | C | C | I | C | I |
| Documenter les APIs | I | C | A | R | I | I | I | I | I |
| Définir l'architecture applicative | C | C | A | R | C | C | C | R | I |

---

## 2. Infrastructure & Opérations

| Activité | CEO | CPO | Eng. Manager | Software Dev | DevOps | Security | AI Specialist | Cloud Arch. | SysAdmin |
|----------|-----|-----|--------------|-------------|--------|----------|---------------|-------------|----------|
| Concevoir l'architecture cloud | C | I | C | I | C | C | I | A/R | I |
| Configurer CI/CD | I | I | A | C | R | C | I | C | I |
| Déployer en staging | I | I | I | C | A/R | I | I | I | I |
| Déployer en production | I | I | A | I | R | C | I | C | I |
| Gérer les migrations BDD | I | I | A | R | C | I | I | I | C |
| Administrer PostgreSQL prod | I | I | I | I | C | I | I | C | A/R |
| Configurer le monitoring | I | I | C | I | R | C | I | C | A |
| Gérer les backups | I | I | I | I | R | I | I | C | A |
| Orchestrer le scaling | I | I | C | I | R | I | I | A | C |
| Gérer les incidents P1 | I | I | A | C | R | C | I | C | R |
| Post-mortem incidents | I | I | A | C | R | C | I | C | R |
| Optimiser les coûts infra | A | I | C | I | R | I | I | R | C |

---

## 3. Sécurité & Conformité

| Activité | CEO | CPO | Eng. Manager | Software Dev | DevOps | Security | AI Specialist | Cloud Arch. | SysAdmin |
|----------|-----|-----|--------------|-------------|--------|----------|---------------|-------------|----------|
| Politique de sécurité globale | A | I | C | I | C | R | I | C | I |
| Audit sécurité applicative | I | I | C | C | I | A/R | I | I | I |
| Pentests trimestriels | I | I | I | C | I | A/R | I | I | I |
| Conformité RGPD | A | C | I | C | I | R | I | I | I |
| Gestion des secrets (rotation) | I | I | I | I | R | A | I | C | C |
| Revue sécurité des PRs | I | I | I | R | I | A/R | I | I | I |
| Réponse aux vulnérabilités | I | I | A | R | C | R | I | I | C |
| Conformité PCI DSS (SEPA) | A | I | C | C | I | R | I | I | I |
| Signature eIDAS (v2) | I | A | C | R | I | R | I | I | I |
| Isolation multi-tenant | I | I | A | R | I | R | I | C | I |

---

## 4. Réseau & Connectivité

| Activité | CEO | CPO | Eng. Manager | Software Dev | DevOps | Security | AI Specialist | Cloud Arch. | Network | SysAdmin |
|----------|-----|-----|--------------|-------------|--------|----------|---------------|-------------|---------|----------|
| Architecture réseau cloud | I | I | I | I | C | C | I | A | R | I |
| Configuration CDN/Edge | I | I | I | I | R | I | I | C | R | I |
| DNS & certificats TLS | I | I | I | I | C | C | I | I | A/R | C |
| WAF & anti-DDoS | I | I | I | I | C | A | I | C | R | I |
| VPN partenaires | I | I | C | I | C | C | I | A | R | I |
| Performance réseau PWA | I | C | C | C | R | I | I | I | R | I |

---

## 5. Business & Stratégie

| Activité | CEO | CPO | Eng. Manager | Software Dev | DevOps | Security | AI Specialist | Cloud Arch. |
|----------|-----|-----|--------------|-------------|--------|----------|---------------|-------------|
| Stratégie entreprise | A/R | C | C | I | I | I | I | I |
| Pricing & modèle économique | A | R | C | I | I | I | C | I |
| Réponse appels d'offres | A | R | C | C | I | C | I | I |
| Relation investisseurs | A/R | C | C | I | I | I | I | I |
| Roadmap 18 mois | A | R | R | C | C | C | C | C |
| Certification partenaires (v2) | C | A | C | R | I | R | I | I |
| Expansion internationale | A | R | C | C | C | C | I | R |
| Benchmark concurrentiel | I | A/R | I | I | I | I | C | I |

---

## 6. Recrutement & Équipe

| Activité | CEO | CPO | Eng. Manager | Software Dev | DevOps | Security | AI Specialist |
|----------|-----|-----|--------------|-------------|--------|----------|---------------|
| Plan de recrutement | A | C | R | I | I | I | I |
| Rédaction fiches de poste | C | I | A/R | C | C | C | C |
| Entretiens techniques | I | I | A | R | R | R | R |
| Onboarding nouveaux devs | I | I | A | R | C | C | I |
| Process dev (sprints) | I | C | A/R | C | I | I | I |
| Évaluation performance | A | I | R | I | I | I | I |
| Formation continue | I | I | A | R | R | R | R |

---

## Règles d'application

1. **Un seul A par ligne** — une seule personne rend des comptes
2. **R peut être multiple** — plusieurs personnes contribuent
3. **Le A ne fait pas forcément** — il valide et assume la responsabilité
4. **Escalade** : si un R est bloqué → remonte au A → le A décide
5. **En Phase 1** (fondateur solo) : le CEO cumule la plupart des A, les rôles R sont combinés sur 2-3 personnes

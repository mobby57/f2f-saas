# ADR-001 : Next.js App Router comme framework

**Date** : Juin 2024  
**Statut** : Acceptée

## Contexte

F2F Manager est un SaaS B2B multi-tenant avec des besoins de :
- SSR pour le SEO de la landing page
- SPA pour le dashboard interactif
- API REST pour les intégrations CRM et mobile
- Déploiement simple (Vercel ou Docker)

## Décision

Utiliser **Next.js (App Router)** comme framework unique pour le frontend et l'API.

## Alternatives écartées

| Alternative | Raison du rejet |
|------------|-----------------|
| Express + React SPA séparé | Double déploiement, double build, complexité CI/CD |
| Remix | Moins mature, écosystème plus petit, moins de hosting options |
| SvelteKit | Équipe formée React, recrutement plus difficile |
| NestJS + Next.js | Over-engineering pour le volume v1, couplage complexe |

## Conséquences

**Positif :**
- Monorepo naturel (API + UI dans un seul projet)
- Server Components réduisent le JS client
- Écosystème React massif (librairies, recrutement)
- Deploy Vercel en 1 clic ou Docker

**Négatif :**
- Vendor lock-in partiel (conventions Next.js)
- Server Actions encore jeunes (contournés par fetch client pour les forms)
- Turbopack pas encore 100% stable en dev

**Mitigation :**
- La logique métier est dans `src/lib/` (portable, pas couplée à Next)
- Les tests Vitest sont indépendants du framework

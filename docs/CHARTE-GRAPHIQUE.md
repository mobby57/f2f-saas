# Charte Graphique — F2F Manager

## Plateforme de pilotage terrain pour la collecte face-à-face

---

## 1. Philosophie visuelle

F2F Manager est un **outil de travail terrain**. Il est utilisé par :
- Des recruteurs sur tablette en plein soleil, en centre commercial, en mouvement
- Des managers sur ordinateur au bureau
- Des clients ONG qui veulent des KPIs clairs sans effort

**Principes directeurs :**
1. **Lisibilité d'abord** — contraste élevé, tailles de texte généreuses, pas de fioritures
2. **Professionnalisme** — sobre, crédible, inspire confiance (une ONG doit sentir que c'est sérieux)
3. **Efficacité** — l'info importante est immédiatement visible, pas noyée dans du bruit
4. **Cohérence** — une seule palette, un seul système, partout

---

## 2. Palette de couleurs

### Couleurs principales

| Nom | Hex | Usage |
|-----|-----|-------|
| **Navy** | `#1e293b` | Sidebar, éléments de navigation, texte très important |
| **Blanc** | `#ffffff` | Fond principal des pages |
| **Gris fond** | `#f8fafc` | Fond de page (derrière les cartes) |
| **Gris carte** | `#ffffff` | Fond des cartes (blanc pur) |

### Couleurs de texte

| Nom | Hex | Usage |
|-----|-----|-------|
| **Noir principal** | `#0f172a` | Titres, valeurs KPI, données importantes |
| **Gris foncé** | `#334155` | Texte courant, paragraphes |
| **Gris moyen** | `#64748b` | Labels, texte secondaire |
| **Gris clair** | `#94a3b8` | Texte tertiaire, timestamps, hints |

### Couleur d'action (CTA)

| Nom | Hex | Usage |
|-----|-----|-------|
| **Bleu action** | `#2563eb` | Boutons primaires, liens actifs |
| **Bleu hover** | `#1d4ed8` | Hover des boutons |
| **Bleu light** | `#eff6ff` | Background boutons secondaires, highlights |

### Couleurs sémantiques (statuts)

| Statut | Fond | Texte | Bordure | Usage |
|--------|------|-------|---------|-------|
| **Succès** | `#f0fdf4` | `#166534` | `#bbf7d0` | Validé, actif, OK |
| **Attention** | `#fffbeb` | `#92400e` | `#fde68a` | En attente, warning |
| **Erreur** | `#fef2f2` | `#991b1b` | `#fecaca` | Rejeté, annulé, critique |
| **Info** | `#eff6ff` | `#1e40af` | `#bfdbfe` | Neutre, informatif |

### Ce qu'on n'utilise PAS
- ❌ Fond noir/sombre (sauf sidebar)
- ❌ Texte blanc sur fond coloré (sauf boutons)
- ❌ Dégradés
- ❌ Transparences (`rgba`, `bg-white/[0.03]`)
- ❌ Couleurs vives saturées en fond (vert fluo, bleu électrique en aplat)

---

## 3. Typographie

| Élément | Font | Taille | Poids | Couleur |
|---------|------|--------|-------|---------|
| **H1 (titre page)** | Geist Sans | 24px (1.5rem) | Bold (700) | `#0f172a` |
| **H2 (section)** | Geist Sans | 18px (1.125rem) | Semibold (600) | `#1e293b` |
| **H3 (sous-section)** | Geist Sans | 14px (0.875rem) | Semibold (600) | `#334155` |
| **Body** | Geist Sans | 14px (0.875rem) | Normal (400) | `#334155` |
| **Label** | Geist Sans | 12px (0.75rem) | Medium (500) | `#64748b` |
| **KPI value** | Geist Sans | 28px (1.75rem) | Bold (700) | `#0f172a` |
| **Code/IBAN** | Geist Mono | 14px | Normal (400) | `#334155` |

---

## 4. Composants

### Cartes (KPI, info)

```
Fond : #ffffff
Bordure : 1px solid #e2e8f0
Border-radius : 12px
Padding : 20px
Ombre : 0 1px 3px rgba(0,0,0,0.04)
```

### Bouton primaire

```
Fond : #2563eb
Texte : #ffffff
Border-radius : 8px
Padding : 10px 20px
Font : 14px semibold
Hover : #1d4ed8
```

### Bouton secondaire

```
Fond : #ffffff
Texte : #334155
Bordure : 1px solid #e2e8f0
Border-radius : 8px
Padding : 10px 20px
Hover : fond #f8fafc
```

### Bouton danger

```
Fond : #dc2626
Texte : #ffffff
Border-radius : 8px
Hover : #b91c1c
```

### Input / Select

```
Fond : #ffffff
Bordure : 1px solid #d1d5db
Border-radius : 8px
Padding : 10px 14px
Texte : #0f172a
Placeholder : #9ca3af
Focus : bordure #2563eb + shadow 0 0 0 3px rgba(37,99,235,0.1)
```

### Badge / Pill (statut)

```
Border-radius : 9999px (full)
Padding : 4px 12px
Font : 12px medium
Fond + texte selon statut sémantique (voir palette ci-dessus)
```

### Sidebar

```
Fond : #1e293b
Texte nav : #cbd5e1
Texte nav hover : #ffffff
Fond nav hover : rgba(255,255,255,0.08)
Fond nav actif : rgba(255,255,255,0.12)
Largeur : 256px
```

### Table / Liste

```
Header : fond #f8fafc, texte #64748b, font 12px medium uppercase
Row : fond #ffffff, bordure bottom 1px #f1f5f9
Row hover : fond #f8fafc
Texte : 14px, couleur #334155
```

---

## 5. Espacements

| Élément | Valeur |
|---------|--------|
| Gap entre cartes | 16px |
| Padding page (desktop) | 32px |
| Padding page (mobile) | 16px |
| Gap dans une carte | 12px |
| Margin entre sections | 24px |

---

## 6. Responsive / Mobile

- Sidebar : cachée sur mobile, remplacée par un header burger
- Grille KPI : 2 colonnes sur mobile, 4 sur desktop
- Boutons : largeur 100% sur mobile
- Touch targets : minimum 44x44px
- Taille texte : jamais en dessous de 12px

---

## 7. Icônes

Utiliser des émojis pour la V1 (pas de librairie d'icônes externe).
Quand l'app sera plus mature : migrer vers Lucide Icons (open source, cohérent).

---

## 8. Logo

**F2F Manager** — texte uniquement (pas d'icône pour l'instant)
- "F2F" en navy bold, "Manager" en bleu action
- Alternativement : "F2F" + icône 📊 en emoji

---

# Fretboarder

Application web interactive pour visualiser accords, gammes, harmonies et plus sur manche de guitare, ukulélé, basse et harmonica.

## Stack

**Vue 3** (Composition API, `<script setup>`) · **Vite 5** · **@tombatossals/chords-db** · CSS vanilla

## Fonctionnalités

### Instruments
- **Guitare** (6 cordes, 22 frettes) — 3283 positions d'accords
- **Ukulélé** (4 cordes) — positions d'accords
- **Basse** (4 cordes) — visualisation notes/gammes (pas de banque d'accords)
- **Harmonica diatonique** (Richter 10 trous) — souffler/tirer
- **Harmonica chromatique** (Solo 12 trous) — souffler/tirer + slide

### Manche (guitare/ukulélé/basse)
- Espacement réaliste des cases (progression mathématique)
- Scroll horizontal, 12 frettes visibles sur 22
- Auto-scroll vers la position de l'accord sélectionné
- Modes d'affichage : **Plein manche**, **Position** (bloc de frettes), **CAGED** (superposition de formes)
- Notes à vide (O), cordes muettes (X), barres de mesure
- Couleurs : fondamentale rouge, autres notes bleues, intervalles par code couleur

### Accordéon thématique (ChordPanel)
- **Sélection** : tonalité, catégorie d'accord, suffixe, voicing
- **Grille harmonique** : harmonisation diatonique, substitution d'accords, cadences
- **Affichage** : mode (Plein/Position/CAGED), thème (Dark/Wood/Metal), filtre d'intervalles
- **Outils** : cercle des quintes, gammes et modes, instrument

### Accords
- **4 catégories** : simples (maj, min, sus2/4, dim, aug, 5), 7e, enrichis (9, 11, 13...), diatoniques
- Navigation entre **plusieurs voicings** pour chaque accord
- **Board (favoris)** : sauvegarde dans localStorage, transposition ±6 demi-tons

### Harmonie
- **Harmonisation diatonique** : I ii iii IV V vi vii° (triades/tétrades)
- **Fonctions harmoniques** : Tonique / Sous-dominante / Dominante
- **Substitutions** : Parallèle, Relatif mineur/majeur, Substitution tritonique
- **Cadences** : 30+ motifs dans 16 genres (rock, blues, jazz, classique...)

### Gammes et modes
- **28 gammes/modes** en 5 catégories : modes (7), mineures (4), pentatoniques (4), exotiques (9), jazz (4)
- Cercle des quintes interactif avec degrés, fonctionnalités armure
- Noms de notes enharmoniquement corrects selon l'armure (Bb en Fa majeur, pas A#)

### Thèmes
- **Dark** (défaut, #14141e)
- **Wood** (tons boisées)
- **Metal** (tons acier)

### Responsive
- Adaptation mobile (< 768px) : polices réduites, panneaux compacts, fretboard redimensionné avec scroll

## Commandes

| Commande | Action |
|---|---|
| `npm run dev` | Lance le serveur de développement |
| `npm run build` | Compile pour la production |
| `npm run preview` | Prévisualise le build de production |

## Structure

```
src/
├── lib/
│   ├── music.js                 # Théorie musicale (notes, intervalles, gammes, cadences)
│   └── harmonica.js             # Patterns harmonica (Richter/Solo)
├── composables/
│   ├── useChordData.js          # Chargement DB, catégorisation, requêtes positions
│   └── useFretboardGeometry.js  # Géométrie du manche (frettes, cordes)
├── components/
│   ├── Fretboard.vue            # Grille du manche (guitare/ukulélé/basse)
│   ├── FretboardNote.vue        # Cercle de note
│   ├── HarmonicaView.vue        # Visualisation harmonica chromatique/diatonique
│   ├── MiniFretboard.vue        # Mini manche SVG (4 ou 6 cordes)
│   ├── ChordPanel.vue           # Panneau de contrôle en accordéon
│   ├── HarmonizationView.vue    # Harmonisation diatonique, substitutions, cadences
│   └── CircleOfFifths.vue       # Cercle des quintes SVG
├── App.vue                      # Point d'entrée, état global
└── styles/main.css              # Reset, thèmes, responsive
```

## Licence

MIT

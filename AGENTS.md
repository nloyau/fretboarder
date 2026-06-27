# Fretboarder

## Commands

| Command | Action |
|---|---|
| `npm run dev` | Start dev server |
| `npm run build` | Production build |
| `npm run preview` | Preview production build |

No test/lint/typecheck scripts configured yet.

## Stack

- **Vue 3** (Composition API, `<script setup>`) + **Vite 5**
- **@tombatossals/chords-db** v0.5.1 (JSON chord database, ~3283 guitar positions)
- CSS (no preprocessor), no state library (composables only)

## Data quirk

`@tombatossals/chords-db/lib/guitar.json` uses `Csharp`/`Fsharp` as chord keys (not `C#`/`F#`):
```js
const KEY_MAP = { 'C#': 'Csharp', 'F#': 'Fsharp' }
```
This is handled in `src/composables/useChordData.js`.

## Architecture

```
src/
├── lib/music.js              # Music theory (notes, intervals, diatonic logic)
├── composables/
│   ├── useChordData.js       # Loads guitar.json, categorizes suffixes, queries positions
│   └── useFretboardGeometry.js  # Fret spacing (progressive formula), string Y coords
├── components/
│   ├── Fretboard.vue         # CSS Grid fretboard, 22 frets (12 visible), horizontal scroll
│   ├── FretboardNote.vue     # Note circle (root-highlighted, open, muted variants)
│   └── ChordPanel.vue        # Category tabs, key selector, suffix buttons, voicing nav
├── App.vue                   # State owner (refs), wires components
└── styles/main.css           # Global reset, scrollbar, dark theme
```

## Chord categories (hardcoded in useChordData.js)

- `simple`: major, minor, sus2, sus4, dim, aug, 5
- `seventh`: 7, maj7, m7, dim7, m7b5, aug7, mMaj7
- `extended`: 9, maj9, m9, 11, m11, 13, maj13, add9, madd9, 6, 69, 7b9, 7#9, aug9, 9b5, mmaj7, mmaj9, maj7#5, maj7b5
- `diatonic`: computed from selected key (I ii iii IV V vi vii°)

## Fretboard rendering

- Positions use absolute positioning inside a scrollable container
- Fret widths follow a realistic progression: `f(x) = (3n-1)/(2n-2) - x/(n-1)`
- 22 frets total, viewport shows ~12, auto-scrolls to chord `baseFret` on selection
- Note colors: root = red (#ef4444), others = blue (#3b82f6), open = green border, muted = gray X

## Position data format (from chords-db)

```json
{
  "frets": [-1, 3, 2, 0, 1, 0],   // -1=muted, 0=open, 1+=fret
  "fingers": [0, 3, 2, 0, 1, 0],  // 0=no finger
  "baseFret": 1,                    // starting fret
  "barres": [],                     // barre fret numbers
  "midi": [48, 52, 55, 60, 64]     // MIDI note numbers
}
```
Actual fret position = `baseFret + frets[i] - 1` (for frets[i] > 0).
Standard tuning (string 6→1): E2 A2 D3 G3 B3 E4.

## Versioning

Format: `<major>.<minor>.<feature>.<bugfix>` (4 niveaux).
- **major** : rupture d'API ou refonte majeure
- **minor** : nouvelle fonctionnalité importante
- **feature** : ajout ou amélioration mineure
- **bugfix** : correction de bug

Incrémenter systématiquement à chaque commit. Le tag git correspond à `v<version>`.

## Conventions

- No comments in code
- `<script setup>` with defineProps/defineEmits
- Scoped styles in components
- File names: PascalCase for `.vue`, camelCase for `.js`
- Dark theme only (#14141e background)

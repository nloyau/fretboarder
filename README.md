# Fretboarder

Visualisation interactive des accords de guitare sur un manche freté.

## Stack

**Vue 3** (Composition API) · **Vite 5** · **@tombatossals/chords-db** (3283 positions)

## Fonctionnalités

- **Manche 22 frettes** avec scroll horizontal (12 frettes visibles)
- **Espacement réaliste** des cases (progression mathématique)
- **4 catégories d'accords** :
  | Catégorie | Exemples |
  |---|---|
  | Accords simples | major, minor, sus2, sus4, dim, aug, 5 |
  | Accords 7e | 7, maj7, m7, dim7, m7b5, aug7, mMaj7 |
  | Accords enrichis | 9, maj9, m9, 11, 13, add9, 6, 69, 7b9, 7#9... |
  | Variante gammes | Accords diatoniques I ii iii IV V vi vii° |
- **Sélecteur de tonalité** (12 notes)
- **Navigation entre voicings** (plusieurs positions par accord)
- **Couleurs différenciées** : fondamentale en rouge, autres notes en bleu
- **Notes à vide** (O) et **cordes muettes** (X)
- **Auto-scroll** vers la position de l'accord sélectionné
- **Barres de mesure** visibles

## Commandes

| Commande | Action |
|---|---|
| `npm run dev` | Lance le serveur de développement (http://localhost:5173) |
| `npm run build` | Compile pour la production |
| `npm run preview` | Prévisualise le build de production |

## Données

Les positions d'accords proviennent de [@tombatossals/chords-db](https://github.com/tombatossals/chords-db) (3283 positions pour guitare en accordage standard).

## Structure

```
src/
├── lib/music.js                    # Théorie musicale
├── composables/
│   ├── useChordData.js             # Chargement et requêtes des accords
│   └── useFretboardGeometry.js     # Géométrie du manche
├── components/
│   ├── Fretboard.vue               # Grille du manche
│   ├── FretboardNote.vue           # Cercle de note
│   └── ChordPanel.vue              # Panneau de contrôle
├── App.vue                         # Point d'entrée
└── styles/main.css                 # Styles globaux
```

## Licence

MIT

export const NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
export const NOTES_FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']

const KEY_SIG = {
  'Cb': -7, 'Gb': -6, 'Db': -5, 'Ab': -4, 'Eb': -3, 'Bb': -2, 'F': -1,
  'C': 0,
  'G': 1, 'D': 2, 'A': 3, 'E': 4, 'B': 5, 'F#': 6, 'C#': 7,
}

const MODE_PARENT = { dorian: -2, phrygian: -4, lydian: -5, mixolydian: -7, aeolian: -9, locrian: -11 }

const DB_NAME = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B']

export function diatonicChordKey(pitchClass) {
  return DB_NAME[pitchClass] || NOTES[pitchClass]
}

export function diatonicNoteName(pitchClass, key, scaleType = 'major') {
  let keyIdx = NOTES.indexOf(key)
  const keyIsFlat = keyIdx < 0
  if (keyIsFlat) keyIdx = NOTES_FLAT.indexOf(key)
  if (keyIdx < 0) return NOTES[pitchClass]
  let parentIdx = keyIdx
  if (['natural-minor', 'aeolian', 'harmonic-minor', 'melodic-minor'].includes(scaleType)) {
    parentIdx = (keyIdx + 3) % 12
  } else if (MODE_PARENT[scaleType] !== undefined) {
    parentIdx = (keyIdx + MODE_PARENT[scaleType] + 12) % 12
  }
  if (keyIsFlat && KEY_SIG[NOTES_FLAT[parentIdx]] !== undefined) {
    return NOTES_FLAT[pitchClass]
  }
  const sig = KEY_SIG[NOTES[parentIdx]] ?? KEY_SIG[NOTES_FLAT[parentIdx]] ?? 0
  return sig < 0 ? NOTES_FLAT[pitchClass] : NOTES[pitchClass]
}

export const STANDARD_TUNING = [4, 9, 2, 7, 11, 4]

export const ROMAN_NUMERALS = ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°']

export const DIATONIC_INTERVALS = [0, 2, 4, 5, 7, 9, 11]

export const INTERVAL_NAMES = ['R', 'm2', 'M2', 'm3', 'M3', 'P4', 'd5', 'P5', 'm6', 'M6', 'm7', 'M7']

export const INSTRUMENTS = {
  guitar: { label: 'Guitare', strings: 6, tuning: [4, 9, 2, 7, 11, 4] },
  ukulele: { label: 'Ukulélé', strings: 4, tuning: [7, 0, 4, 9] },
  bass: { label: 'Basse', strings: 4, tuning: [4, 9, 2, 7] },
  diatonic: { label: 'Hrm. Diat.', holes: 10, type: 'harmonica' },
  'chromatic-12': { label: 'Hrm. Chrom.', holes: 12, type: 'harmonica' },
}

export const INTERVAL_COLORS = [
  '#ef4444', '#f87171', '#b91c1c', '#93c5fd', '#1d4ed8', '#fb923c',
  '#a78bfa', '#7e22ce', '#fbcfe8', '#db2777', '#86efac', '#16a34a',
]

export const DEGREE_COLORS = [
  '#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6', '#6366f1', '#a855f7',
]

export const SCALE_CATEGORIES = {
  classical: { label: 'Classiques' },
  pentatonic: { label: 'Pentatoniques' },
  modes: { label: 'Modes' },
  jazz: { label: 'Jazz' },
  world: { label: 'Musiques du monde' },
}

export const SCALES = {
  major: { label: 'Majeure', intervals: [0, 2, 4, 5, 7, 9, 11], category: 'classical' },
  'natural-minor': { label: 'Mineure naturelle', intervals: [0, 2, 3, 5, 7, 8, 10], category: 'classical' },
  'harmonic-minor': { label: 'Mineure harmonique', intervals: [0, 2, 3, 5, 7, 8, 11], category: 'classical' },
  'melodic-minor': { label: 'Mineure mélodique', intervals: [0, 2, 3, 5, 7, 9, 11], category: 'classical' },
  'major-pentatonic': { label: 'Pentatonique majeure', intervals: [0, 2, 4, 7, 9], category: 'pentatonic' },
  'minor-pentatonic': { label: 'Pentatonique mineure', intervals: [0, 3, 5, 7, 10], category: 'pentatonic' },
  blues: { label: 'Blues', intervals: [0, 3, 5, 6, 7, 10], category: 'pentatonic' },
  ionian: { label: 'Ionien', intervals: [0, 2, 4, 5, 7, 9, 11], category: 'modes' },
  dorian: { label: 'Dorien', intervals: [0, 2, 3, 5, 7, 9, 10], category: 'modes' },
  phrygian: { label: 'Phrygien', intervals: [0, 1, 3, 5, 7, 8, 10], category: 'modes' },
  lydian: { label: 'Lydien', intervals: [0, 2, 4, 6, 7, 9, 11], category: 'modes' },
  mixolydian: { label: 'Mixolydien', intervals: [0, 2, 4, 5, 7, 9, 10], category: 'modes' },
  aeolian: { label: 'Éolien', intervals: [0, 2, 3, 5, 7, 8, 10], category: 'modes' },
  locrian: { label: 'Locrien', intervals: [0, 1, 3, 5, 6, 8, 10], category: 'modes' },
  chromatic: { label: 'Chromatique', intervals: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], category: 'jazz' },
  'whole-tone': { label: 'Tons entiers', intervals: [0, 2, 4, 6, 8, 10], category: 'jazz' },
  diminished: { label: 'Diminuée (octatonique)', intervals: [0, 1, 3, 4, 6, 7, 9, 10], category: 'jazz' },
  augmented: { label: 'Augmentée', intervals: [0, 3, 4, 7, 8, 11], category: 'jazz' },
  'lydian-dominant': { label: 'Lydienne dominante', intervals: [0, 2, 4, 6, 7, 9, 10], category: 'jazz' },
  altered: { label: 'Altérée (Super Locrien)', intervals: [0, 1, 3, 4, 6, 8, 10], category: 'jazz' },
  bebop: { label: 'Bebop', intervals: [0, 2, 4, 5, 7, 8, 9, 11], category: 'jazz' },
  'phrygian-dominant': { label: 'Phrygienne dominante', intervals: [0, 1, 4, 5, 7, 8, 10], category: 'world' },
  'double-harmonic': { label: 'Double harmonique', intervals: [0, 1, 4, 5, 7, 8, 11], category: 'world' },
  'hungarian-minor': { label: 'Hongroise mineure', intervals: [0, 2, 3, 6, 7, 8, 11], category: 'world' },
  hirajoshi: { label: 'Hirajoshi', intervals: [0, 2, 3, 7, 8], category: 'world' },
  'in-sen': { label: 'In Sen', intervals: [0, 1, 5, 7, 10], category: 'world' },
}

export const MODE_INTERVALS = Object.fromEntries(
  Object.entries(SCALES).map(([k, v]) => [k, v.intervals])
)

export const MODE_LABELS = Object.fromEntries(
  Object.entries(SCALES).map(([k, v]) => [k, v.label])
)

export const CADENCE_GENRES = {
  classical: { label: 'Classique' },
  pop: { label: 'Pop' },
  rock: { label: 'Rock' },
  blues: { label: 'Blues' },
  jazz: { label: 'Jazz' },
  funk: { label: 'Funk' },
  soul: { label: 'Soul' },
  gospel: { label: 'Gospel' },
  country: { label: 'Country' },
  folk: { label: 'Folk' },
  reggae: { label: 'Reggae' },
  metal: { label: 'Métal' },
  flamenco: { label: 'Flamenco' },
  latin: { label: 'Latine' },
  edm: { label: 'EDM / Dance' },
  cinema: { label: 'Cinéma' },
}

export const CADENCE_PATTERNS = {
  // ── Classique ──
  perfect: {
    label: 'Parfaite', roman: 'V → I',
    chords: [{ degree: 5, suffix: 'major' }, { degree: 1, suffix: 'major' }],
    genres: ['classical'],
    importance: 5, complexity: 1,
  },
  imperfect: {
    label: 'Imparfaite', roman: 'I → V',
    chords: [{ degree: 1, suffix: 'major' }, { degree: 5, suffix: 'major' }],
    genres: ['classical'],
    importance: 3, complexity: 1,
  },
  plagal: {
    label: 'Plagale', roman: 'IV → I',
    chords: [{ degree: 4, suffix: 'major' }, { degree: 1, suffix: 'major' }],
    genres: ['classical', 'gospel'],
    importance: 5, complexity: 1,
  },
  interrupted: {
    label: 'Rompue', roman: 'V → vi',
    chords: [{ degree: 5, suffix: 'major' }, { degree: 6, suffix: 'minor' }],
    genres: ['classical', 'pop'],
    importance: 4, complexity: 1,
  },
  half: {
    label: 'Demi-cadence', roman: 'IV → V',
    chords: [{ degree: 4, suffix: 'major' }, { degree: 5, suffix: 'major' }],
    genres: ['classical'],
    importance: 3, complexity: 1,
  },

  // ── Pop ──
  axis: {
    label: 'Axis', roman: 'I-V-vi-IV',
    chords: [
      { degree: 1, suffix: 'major' }, { degree: 5, suffix: 'major' },
      { degree: 6, suffix: 'minor' }, { degree: 4, suffix: 'major' },
    ],
    genres: ['pop', 'edm', 'country', 'reggae', 'cinema'],
    importance: 5, complexity: 1,
  },
  'pop-ballad': {
    label: 'Ballade pop', roman: 'I-vi-IV-V',
    chords: [
      { degree: 1, suffix: 'major' }, { degree: 6, suffix: 'minor' },
      { degree: 4, suffix: 'major' }, { degree: 5, suffix: 'major' },
    ],
    genres: ['pop', 'soul'],
    importance: 5, complexity: 1,
  },
  'pop-rock': {
    label: 'Pop-rock', roman: 'vi-IV-I-V',
    chords: [
      { degree: 6, suffix: 'minor' }, { degree: 4, suffix: 'major' },
      { degree: 1, suffix: 'major' }, { degree: 5, suffix: 'major' },
    ],
    genres: ['pop', 'rock', 'folk', 'edm'],
    importance: 5, complexity: 1,
  },
  'simple-pop': {
    label: 'Pop simple', roman: 'I-IV-V',
    chords: [{ degree: 1, suffix: 'major' }, { degree: 4, suffix: 'major' }, { degree: 5, suffix: 'major' }],
    genres: ['pop', 'rock', 'country', 'folk', 'reggae'],
    importance: 4, complexity: 1,
  },

  // ── Rock ──
  'rock-bvii': {
    label: 'Rock bVII', roman: 'I-bVII-IV',
    chords: [
      { degree: 1, suffix: 'major' },
      { degree: 7, offset: -1, suffix: 'major' },
      { degree: 4, suffix: 'major' },
    ],
    genres: ['rock'],
    importance: 4, complexity: 2,
  },
  'rock-I-V-IV': {
    label: 'Rock I-V-IV', roman: 'I-V-IV',
    chords: [{ degree: 1, suffix: 'major' }, { degree: 5, suffix: 'major' }, { degree: 4, suffix: 'major' }],
    genres: ['rock', 'folk'],
    importance: 3, complexity: 1,
  },

  // ── Blues ──
  'blues-12': {
    label: 'Blues 12 mesures', roman: 'I-I-I-I / IV-IV-I-I / V-IV-I-V',
    chords: [
      { degree: 1, suffix: '7' }, { degree: 1, suffix: '7' },
      { degree: 1, suffix: '7' }, { degree: 1, suffix: '7' },
      { degree: 4, suffix: '7' }, { degree: 4, suffix: '7' },
      { degree: 1, suffix: '7' }, { degree: 1, suffix: '7' },
      { degree: 5, suffix: '7' }, { degree: 4, suffix: '7' },
      { degree: 1, suffix: '7' }, { degree: 5, suffix: '7' },
    ],
    genres: ['blues'],
    importance: 5, complexity: 3,
  },

  // ── Jazz ──
  'ii-V-I': {
    label: 'ii-V-I', roman: 'ii-V-I',
    chords: [
      { degree: 2, suffix: 'm7' }, { degree: 5, suffix: '7' }, { degree: 1, suffix: 'maj7' },
    ],
    genres: ['jazz', 'gospel', 'latin'],
    importance: 5, complexity: 2,
  },
  'iii-VI-ii-V': {
    label: 'iii-VI-ii-V', roman: 'iii-VI-ii-V',
    chords: [
      { degree: 3, suffix: 'm7' }, { degree: 6, suffix: '7' },
      { degree: 2, suffix: 'm7' }, { degree: 5, suffix: '7' },
    ],
    genres: ['jazz'],
    importance: 4, complexity: 3,
  },
  'I-VI-ii-V': {
    label: 'I-VI-ii-V', roman: 'I-VI-ii-V',
    chords: [
      { degree: 1, suffix: 'maj7' }, { degree: 6, suffix: '7' },
      { degree: 2, suffix: 'm7' }, { degree: 5, suffix: '7' },
    ],
    genres: ['jazz'],
    importance: 4, complexity: 3,
  },
  turnaround: {
    label: 'Turnaround', roman: 'I-vi-ii-V',
    chords: [
      { degree: 1, suffix: 'maj7' }, { degree: 6, suffix: 'm7' },
      { degree: 2, suffix: 'm7' }, { degree: 5, suffix: '7' },
    ],
    genres: ['jazz', 'latin'],
    importance: 5, complexity: 2,
  },
  backdoor: {
    label: 'Backdoor', roman: 'IVmaj7-bVII7-Imaj7',
    chords: [
      { degree: 4, suffix: 'maj7' },
      { degree: 7, offset: -1, suffix: '7' },
      { degree: 1, suffix: 'maj7' },
    ],
    genres: ['jazz'],
    importance: 3, complexity: 4,
  },

  // ── Funk ──
  'funk-I7-IV7': {
    label: 'Funk I7-IV7', roman: 'I7-IV7',
    chords: [{ degree: 1, suffix: '7' }, { degree: 4, suffix: '7' }],
    genres: ['funk'],
    importance: 4, complexity: 1,
  },
  'funk-ii-V': {
    label: 'Funk ii-V', roman: 'ii-V',
    chords: [{ degree: 2, suffix: 'm7' }, { degree: 5, suffix: '7' }],
    genres: ['funk', 'jazz'],
    importance: 3, complexity: 1,
  },
  'funk-Im7-IV7': {
    label: 'Funk Im7-IV7', roman: 'Im7-IV7',
    chords: [{ degree: 1, suffix: 'm7' }, { degree: 4, suffix: '7' }],
    genres: ['funk'],
    importance: 3, complexity: 1,
  },

  // ── Soul ──
  'soul-IV-I-V': {
    label: 'Soul IV-I-V', roman: 'IV-I-V',
    chords: [{ degree: 4, suffix: 'major' }, { degree: 1, suffix: 'major' }, { degree: 5, suffix: 'major' }],
    genres: ['soul'],
    importance: 3, complexity: 1,
  },
  'soul-I-IV-ii-V': {
    label: 'Soul I-IV-ii-V', roman: 'I-IV-ii-V',
    chords: [
      { degree: 1, suffix: 'major' }, { degree: 4, suffix: 'major' },
      { degree: 2, suffix: 'minor' }, { degree: 5, suffix: 'major' },
    ],
    genres: ['soul'],
    importance: 3, complexity: 2,
  },

  // ── Gospel ──
  'gospel-IV-iv-I': {
    label: 'Gospel IV-iv-I', roman: 'IV-iv-I',
    chords: [
      { degree: 4, suffix: 'major' },
      { degree: 4, offset: -1, suffix: 'minor' },
      { degree: 1, suffix: 'major' },
    ],
    genres: ['gospel'],
    importance: 4, complexity: 2,
  },
  'gospel-extended': {
    label: 'Gospel étendue', roman: 'I-III7-vi-II7-V7-I',
    chords: [
      { degree: 1, suffix: 'major' }, { degree: 3, suffix: '7' },
      { degree: 6, suffix: 'minor' }, { degree: 2, suffix: '7' },
      { degree: 5, suffix: '7' }, { degree: 1, suffix: 'major' },
    ],
    genres: ['gospel'],
    importance: 3, complexity: 4,
  },

  // ── Country / Folk ──
  'country-I-IV-I-V': {
    label: 'Country I-IV-I-V', roman: 'I-IV-I-V',
    chords: [
      { degree: 1, suffix: 'major' }, { degree: 4, suffix: 'major' },
      { degree: 1, suffix: 'major' }, { degree: 5, suffix: 'major' },
    ],
    genres: ['country'],
    importance: 3, complexity: 1,
  },

  // ── Metal ──
  'metal-i-bVI-bVII': {
    label: 'Metal i-bVI-bVII', roman: 'i-bVI-bVII',
    chords: [
      { degree: 1, suffix: 'minor' },
      { degree: 6, offset: -1, suffix: 'major' },
      { degree: 7, offset: -1, suffix: 'major' },
    ],
    genres: ['metal', 'cinema'],
    importance: 5, complexity: 2,
  },
  'metal-i-bII': {
    label: 'Metal i-bII', roman: 'i-bII',
    chords: [
      { degree: 1, suffix: 'minor' },
      { degree: 2, offset: -1, suffix: 'major' },
    ],
    genres: ['metal'],
    importance: 3, complexity: 2,
  },

  // ── Flamenco ──
  andalusian: {
    label: 'Andalouse', roman: 'i-bVII-bVI-V',
    chords: [
      { degree: 1, suffix: 'minor' },
      { degree: 7, offset: -1, suffix: 'major' },
      { degree: 6, offset: -1, suffix: 'major' },
      { degree: 5, suffix: 'major' },
    ],
    genres: ['flamenco', 'metal'],
    importance: 5, complexity: 2,
  },

  // ── Latin ──
  bossa: {
    label: 'Bossa Nova', roman: 'Imaj7-VI7-ii7-V7',
    chords: [
      { degree: 1, suffix: 'maj7' }, { degree: 6, suffix: '7' },
      { degree: 2, suffix: 'm7' }, { degree: 5, suffix: '7' },
    ],
    genres: ['latin'],
    importance: 4, complexity: 3,
  },

  // ── EDM / Dance ──
  'edm-I-IV-vi-V': {
    label: 'EDM I-IV-vi-V', roman: 'I-IV-vi-V',
    chords: [
      { degree: 1, suffix: 'major' }, { degree: 4, suffix: 'major' },
      { degree: 6, suffix: 'minor' }, { degree: 5, suffix: 'major' },
    ],
    genres: ['edm'],
    importance: 3, complexity: 1,
  },

  // ── Cinéma / Épique ──
  'cinema-i-bVII-bVI': {
    label: 'Cinéma i-bVII-bVI', roman: 'i-bVII-bVI',
    chords: [
      { degree: 1, suffix: 'minor' },
      { degree: 7, offset: -1, suffix: 'major' },
      { degree: 6, offset: -1, suffix: 'major' },
    ],
    genres: ['cinema'],
    importance: 3, complexity: 2,
  },
}

export function getCadenceChord(key, degree, suffix, offset = 0) {
  const rootIndex = NOTES.indexOf(key)
  const diaInterval = DIATONIC_INTERVALS[degree - 1]
  const noteIndex = (rootIndex + diaInterval + offset + 12) % 12
  return { key: NOTES[noteIndex], suffix }
}

export const SCALE_TYPES = {
  major: {
    name: 'Majeure',
    intervals: [0, 2, 4, 5, 7, 9, 11],
    qualities: ['major', 'minor', 'minor', 'major', 'major', 'minor', 'dim'],
    sevenths: ['maj7', 'm7', 'm7', 'maj7', '7', 'm7', 'm7b5'],
    roman: ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°'],
    functions: ['Tonique', 'Sous-dominante', 'Tonique', 'Sous-dominante', 'Dominante', 'Tonique', 'Dominante'],
  },
  'natural-minor': {
    name: 'Mineure naturelle',
    intervals: [0, 2, 3, 5, 7, 8, 10],
    qualities: ['minor', 'dim', 'major', 'minor', 'minor', 'major', 'major'],
    sevenths: ['m7', 'm7b5', 'maj7', 'm7', 'm7', 'maj7', '7'],
    roman: ['i', 'ii°', 'III', 'iv', 'v', 'VI', 'VII'],
    functions: ['Tonique', 'Sous-dominante', 'Tonique', 'Sous-dominante', 'Dominante', 'Sous-dominante', 'Dominante'],
  },
  'harmonic-minor': {
    name: 'Mineure harmonique',
    intervals: [0, 2, 3, 5, 7, 8, 11],
    qualities: ['minor', 'dim', 'aug', 'minor', 'major', 'major', 'dim'],
    sevenths: ['mmaj7', 'm7b5', 'maj7#5', 'm7', '7', 'maj7', 'dim7'],
    roman: ['i', 'ii°', 'III+', 'iv', 'V', 'VI', 'vii°'],
    functions: ['Tonique', 'Sous-dominante', 'Tonique', 'Sous-dominante', 'Dominante', 'Sous-dominante', 'Dominante'],
  },
  'melodic-minor': {
    name: 'Mineure mélodique',
    intervals: [0, 2, 3, 5, 7, 9, 11],
    qualities: ['minor', 'minor', 'aug', 'major', 'major', 'dim', 'dim'],
    sevenths: ['mmaj7', 'm7', 'maj7#5', '7', '7', 'm7b5', 'm7b5'],
    roman: ['i', 'ii', 'III+', 'IV', 'V', 'vi°', 'vii°'],
    functions: ['Tonique', 'Sous-dominante', 'Tonique', 'Sous-dominante', 'Dominante', 'Sous-dominante', 'Dominante'],
  },
  ionian: {
    name: 'Ionien',
    intervals: [0, 2, 4, 5, 7, 9, 11],
    qualities: ['major', 'minor', 'minor', 'major', 'major', 'minor', 'dim'],
    sevenths: ['maj7', 'm7', 'm7', 'maj7', '7', 'm7', 'm7b5'],
    roman: ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°'],
    functions: ['Tonique', 'Sous-dominante', 'Tonique', 'Sous-dominante', 'Dominante', 'Tonique', 'Dominante'],
  },
  dorian: {
    name: 'Dorien',
    intervals: [0, 2, 3, 5, 7, 9, 10],
    qualities: ['minor', 'minor', 'major', 'major', 'minor', 'dim', 'major'],
    sevenths: ['m7', 'm7', 'maj7', '7', 'm7', 'm7b5', 'maj7'],
    roman: ['i', 'ii', 'III', 'IV', 'v', 'vi°', 'VII'],
    functions: ['Tonique', 'Sous-dominante', 'Tonique', 'Sous-dominante', 'Dominante', 'Sous-dominante', 'Tonique'],
  },
  phrygian: {
    name: 'Phrygien',
    intervals: [0, 1, 3, 5, 7, 8, 10],
    qualities: ['minor', 'major', 'major', 'minor', 'dim', 'major', 'minor'],
    sevenths: ['m7', 'maj7', '7', 'm7', 'm7b5', 'maj7', 'm7'],
    roman: ['i', 'II', 'III', 'iv', 'v°', 'VI', 'vii'],
    functions: ['Tonique', 'Sous-dominante', 'Tonique', 'Sous-dominante', 'Dominante', 'Sous-dominante', 'Tonique'],
  },
  lydian: {
    name: 'Lydien',
    intervals: [0, 2, 4, 6, 7, 9, 11],
    qualities: ['major', 'major', 'minor', 'dim', 'major', 'minor', 'minor'],
    sevenths: ['maj7', '7', 'm7', 'm7b5', 'maj7', 'm7', 'm7'],
    roman: ['I', 'II', 'iii', 'iv°', 'V', 'vi', 'vii'],
    functions: ['Tonique', 'Sous-dominante', 'Tonique', 'Sous-dominante', 'Dominante', 'Tonique', 'Sous-dominante'],
  },
  mixolydian: {
    name: 'Mixolydien',
    intervals: [0, 2, 4, 5, 7, 9, 10],
    qualities: ['major', 'minor', 'dim', 'major', 'minor', 'minor', 'major'],
    sevenths: ['7', 'm7', 'm7b5', 'maj7', 'm7', 'm7', 'maj7'],
    roman: ['I', 'ii', 'iii°', 'IV', 'v', 'vi', 'VII'],
    functions: ['Tonique', 'Sous-dominante', 'Tonique', 'Sous-dominante', 'Dominante', 'Tonique', 'Sous-dominante'],
  },
  aeolian: {
    name: 'Éolien',
    intervals: [0, 2, 3, 5, 7, 8, 10],
    qualities: ['minor', 'dim', 'major', 'minor', 'minor', 'major', 'major'],
    sevenths: ['m7', 'm7b5', 'maj7', 'm7', 'm7', 'maj7', '7'],
    roman: ['i', 'ii°', 'III', 'iv', 'v', 'VI', 'VII'],
    functions: ['Tonique', 'Sous-dominante', 'Tonique', 'Sous-dominante', 'Dominante', 'Sous-dominante', 'Dominante'],
  },
  locrian: {
    name: 'Locrien',
    intervals: [0, 1, 3, 5, 6, 8, 10],
    qualities: ['dim', 'major', 'minor', 'minor', 'major', 'major', 'minor'],
    sevenths: ['m7b5', 'maj7', 'm7', 'm7', 'maj7', '7', 'm7'],
    roman: ['i°', 'II', 'iii', 'iv', 'V', 'VI', 'vii'],
    functions: ['Tonique', 'Sous-dominante', 'Tonique', 'Sous-dominante', 'Dominante', 'Sous-dominante', 'Tonique'],
  },
}

export const CHORD_PATTERNS = {
  major: [0, 4, 7],
  minor: [0, 3, 7],
  dim: [0, 3, 6],
  aug: [0, 4, 8],
  sus2: [0, 2, 7],
  sus4: [0, 5, 7],
  '5': [0, 7],
  sus: [0, 5, 7],
  '7': [0, 4, 7, 10],
  maj7: [0, 4, 7, 11],
  m7: [0, 3, 7, 10],
  dim7: [0, 3, 6, 9],
  m7b5: [0, 3, 6, 10],
  aug7: [0, 4, 8, 10],
  mMaj7: [0, 3, 7, 11],
  '6': [0, 4, 7, 9],
  m6: [0, 3, 7, 9],
  '69': [0, 4, 7, 9, 2],
  '9': [0, 4, 7, 10, 2],
  maj9: [0, 4, 7, 11, 2],
  m9: [0, 3, 7, 10, 2],
  '11': [0, 4, 7, 10, 2, 5],
  m11: [0, 3, 7, 10, 2, 5],
  '13': [0, 4, 7, 10, 2, 5, 9],
  maj13: [0, 4, 7, 11, 2, 5, 9],
  add9: [0, 4, 7, 2],
  madd9: [0, 3, 7, 2],
  '7b5': [0, 4, 6, 10],
  '7#9': [0, 4, 7, 10, 3],
  '7b9': [0, 4, 7, 10, 1],
  aug9: [0, 4, 8, 10, 2],
  '9b5': [0, 4, 6, 10, 2],
  mmaj7: [0, 3, 7, 11],
  mmaj9: [0, 3, 7, 11, 2],
  'maj7#5': [0, 4, 8, 11],
  'maj7b5': [0, 4, 6, 11],
}

export const STRING_SETS = [
  { id: 'all', label: 'Toutes', strings: [0, 1, 2, 3, 4, 5] },
  { id: 'top3', label: '1-2-3', strings: [0, 1, 2] },
  { id: 'top4', label: '1-2-3-4', strings: [0, 1, 2, 3] },
  { id: 'mid4', label: '2-3-4-5', strings: [1, 2, 3, 4] },
  { id: 'bot4', label: '3-4-5-6', strings: [2, 3, 4, 5] },
  { id: 'bot3', label: '4-5-6', strings: [3, 4, 5] },
  { id: 'top2', label: '1-2', strings: [0, 1] },
  { id: 'bot2', label: '5-6', strings: [4, 5] },
]

export function getNoteName(stringIndex, fret, tuning = STANDARD_TUNING) {
  return NOTES[(tuning[stringIndex] + fret) % 12]
}

export function getNoteIndex(stringIndex, fret, tuning = STANDARD_TUNING) {
  return (tuning[stringIndex] + fret) % 12
}

export function getIntervalLabel(noteIndex, rootIndex, chordSuffix) {
  const interval = (noteIndex - rootIndex + 12) % 12
  if (interval === 6) {
    if (chordSuffix && /dim|°|b5|m7b5/.test(chordSuffix)) return 'b5'
    return '#4'
  }
  return INTERVAL_NAMES[interval]
}

export function getIntervalColor(interval) {
  return INTERVAL_COLORS[interval] || '#6b7280'
}

export function getChordIntervals(suffix) {
  return CHORD_PATTERNS[suffix] || [0, 4, 7]
}

export function filterIntervalsByMode(intervals, mode) {
  if (mode === 'all') return [...intervals]
  const keep = { triad: new Set([0]), tetrad: new Set([0]) }
  for (const i of intervals) {
    if ([3, 4].includes(i)) { keep.triad.add(i); keep.tetrad.add(i) }
    if ([6, 7, 8].includes(i)) { keep.triad.add(i); keep.tetrad.add(i) }
    if ([10, 11].includes(i)) { keep.tetrad.add(i) }
  }
  return [...keep[mode]].sort()
}

export const CAGED_INTERVAL_PATTERNS = {
  C: [-1, 0, 7, 4, 0, 4],
  A: [0, 7, 0, 4, 7, 0],
  G: [0, 7, 0, 0, 7, 0],
  E: [0, 7, 7, 4, 4, 0],
  D: [-1, -1, 0, 7, 0, 7],
}

export const CAGED_SHAPES = ['C', 'A', 'G', 'E', 'D']

const CAGED_ROOT_PATTERNS = {
  C: [1, 4],
  A: [2, 4],
  G: [0, 2, 5],
  E: [0, 3, 5],
  D: [1, 3],
}

export function detectCAGEDShape(position, rootIndex) {
  if (!position) return null
  const { frets, baseFret } = position
  const rootDisplay = []

  for (let dbIdx = 0; dbIdx < 6; dbIdx++) {
    const fret = frets[dbIdx]
    if (fret < 0) continue
    const noteIdx = fret === 0
      ? getNoteIndex(dbIdx, 0)
      : getNoteIndex(dbIdx, baseFret + fret - 1)
    if (noteIdx === rootIndex) {
      rootDisplay.push(5 - dbIdx)
    }
  }

  rootDisplay.sort((a, b) => a - b)
  const key = rootDisplay.join(',')

  const patternMap = {
    '1,4': 'C',
    '2,4': 'A',
    '0,2,5': 'G',
    '0,3,5': 'E',
    '1,3': 'D',
  }

  return patternMap[key] || null
}

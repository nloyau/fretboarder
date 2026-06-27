export const NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']

export const STANDARD_TUNING = [4, 9, 2, 7, 11, 4]

export const ROMAN_NUMERALS = ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°']

export const DIATONIC_INTERVALS = [0, 2, 4, 5, 7, 9, 11]

export const INTERVAL_NAMES = ['R', 'm2', 'M2', 'm3', 'M3', 'P4', 'd5', 'P5', 'm6', 'M6', 'm7', 'M7']

export const INTERVAL_COLORS = [
  '#ef4444', '#f87171', '#b91c1c', '#93c5fd', '#1d4ed8', '#fb923c',
  '#a78bfa', '#7e22ce', '#fbcfe8', '#db2777', '#86efac', '#16a34a',
]

export const DEGREE_COLORS = [
  '#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6', '#6366f1', '#a855f7',
]

export const MODE_INTERVALS = {
  ionian: [0, 2, 4, 5, 7, 9, 11],
  dorian: [0, 2, 3, 5, 7, 9, 10],
  phrygian: [0, 1, 3, 5, 7, 8, 10],
  lydian: [0, 2, 4, 6, 7, 9, 11],
  mixolydian: [0, 2, 4, 5, 7, 9, 10],
  aeolian: [0, 2, 3, 5, 7, 8, 10],
  locrian: [0, 1, 3, 5, 6, 8, 10],
}

export const MODE_LABELS = {
  ionian: 'Ionien',
  dorian: 'Dorien',
  phrygian: 'Phrygien',
  lydian: 'Lydien',
  mixolydian: 'Mixolydien',
  aeolian: 'Éolien',
  locrian: 'Locrien',
}

export const CADENCE_PATTERNS = {
  'ii-V-I': {
    label: 'ii-V-I',
    chords: [
      { degree: 2, suffix: 'm7' },
      { degree: 5, suffix: '7' },
      { degree: 1, suffix: 'maj7' },
    ],
  },
  'I-IV-V': {
    label: 'I-IV-V',
    chords: [
      { degree: 1, suffix: 'major' },
      { degree: 4, suffix: 'major' },
      { degree: 5, suffix: 'major' },
    ],
  },
  'I-V-vi-IV': {
    label: 'I-V-vi-IV',
    chords: [
      { degree: 1, suffix: 'major' },
      { degree: 5, suffix: 'major' },
      { degree: 6, suffix: 'minor' },
      { degree: 4, suffix: 'major' },
    ],
  },
  'vi-IV-I-V': {
    label: 'vi-IV-I-V',
    chords: [
      { degree: 6, suffix: 'minor' },
      { degree: 4, suffix: 'major' },
      { degree: 1, suffix: 'major' },
      { degree: 5, suffix: 'major' },
    ],
  },
  'I-vi-IV-V': {
    label: 'I-vi-IV-V (50s)',
    chords: [
      { degree: 1, suffix: 'major' },
      { degree: 6, suffix: 'minor' },
      { degree: 4, suffix: 'major' },
      { degree: 5, suffix: 'major' },
    ],
  },
}

export function getCadenceChord(key, degree, suffix) {
  const rootIndex = NOTES.indexOf(key)
  const noteIndex = (rootIndex + DIATONIC_INTERVALS[degree - 1]) % 12
  return { key: NOTES[noteIndex], suffix }
}

export const SCALE_TYPES = {
  major: {
    name: 'Majeure',
    intervals: [0, 2, 4, 5, 7, 9, 11],
    qualities: ['major', 'minor', 'minor', 'major', 'major', 'minor', 'dim'],
    roman: ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°'],
  },
  'natural-minor': {
    name: 'Mineure naturelle',
    intervals: [0, 2, 3, 5, 7, 8, 10],
    qualities: ['minor', 'dim', 'major', 'minor', 'minor', 'major', 'major'],
    roman: ['i', 'ii°', 'III', 'iv', 'v', 'VI', 'VII'],
  },
  'harmonic-minor': {
    name: 'Mineure harmonique',
    intervals: [0, 2, 3, 5, 7, 8, 11],
    qualities: ['minor', 'dim', 'aug', 'minor', 'major', 'major', 'dim'],
    roman: ['i', 'ii°', 'III+', 'iv', 'V', 'VI', 'vii°'],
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

export function getNoteName(stringIndex, fret) {
  return NOTES[(STANDARD_TUNING[stringIndex] + fret) % 12]
}

export function getNoteIndex(stringIndex, fret) {
  return (STANDARD_TUNING[stringIndex] + fret) % 12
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

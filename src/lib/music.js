export const NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']

export const STANDARD_TUNING = [4, 9, 2, 7, 11, 4]

export const DIATONIC_QUALITIES = ['major', 'minor', 'minor', 'major', 'major', 'minor', 'dim']

export const DIATONIC_INTERVALS = [0, 2, 4, 5, 7, 9, 11]

export const ROMAN_NUMERALS = ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°']

export const INTERVAL_NAMES = ['R', 'm2', 'M2', 'm3', 'M3', 'P4', 'd5', 'P5', 'm6', 'M6', 'm7', 'M7']

export function getNoteName(stringIndex, fret) {
  return NOTES[(STANDARD_TUNING[stringIndex] + fret) % 12]
}

export function getNoteIndex(stringIndex, fret) {
  return (STANDARD_TUNING[stringIndex] + fret) % 12
}

export function getIntervalLabel(noteIndex, rootIndex) {
  return INTERVAL_NAMES[(noteIndex - rootIndex + 12) % 12]
}

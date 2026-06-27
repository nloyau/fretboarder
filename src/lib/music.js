export const NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']

export const STANDARD_TUNING = [4, 9, 2, 7, 11, 4]

export const DIATONIC_QUALITIES = ['major', 'minor', 'minor', 'major', 'major', 'minor', 'dim']

export const DIATONIC_INTERVALS = [0, 2, 4, 5, 7, 9, 11]

export const ROMAN_NUMERALS = ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°']

export function getNoteName(stringIndex, fret) {
  return NOTES[(STANDARD_TUNING[stringIndex] + fret) % 12]
}

export function getNoteIndex(stringIndex, fret) {
  return (STANDARD_TUNING[stringIndex] + fret) % 12
}

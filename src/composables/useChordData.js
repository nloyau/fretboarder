import guitarData from '@tombatossals/chords-db/lib/guitar.json'
import ukuleleData from '@tombatossals/chords-db/lib/ukulele.json'
import { NOTES, NOTES_FLAT, SCALE_TYPES, ROMAN_NUMERALS, diatonicChordKey } from '../lib/music'

const KEY_MAP = {
  'C#': 'Csharp',
  'F#': 'Fsharp',
  'D#': 'Eb',
  'G#': 'Ab',
  'A#': 'Bb',
}

function mapKey(key) {
  return KEY_MAP[key] || key
}

function dbForInstrument(instrument) {
  if (instrument === 'guitar') return guitarData
  if (instrument === 'ukulele') return ukuleleData
  return null
}

const categories = {
  simple: ['major', 'minor', 'sus2', 'sus4', 'dim', 'aug', '5'],
  seventh: ['7', 'maj7', 'm7', 'dim7', 'm7b5', 'aug7', 'mMaj7'],
  extended: ['9', 'maj9', 'm9', '11', 'm11', '13', 'maj13', 'add9', 'madd9', '6', '69', '7b9', '7#9', 'aug9', '9b5', 'mmaj7', 'mmaj9', 'maj7#5', 'maj7b5'],
}

export function useChordData() {
  function getPositions(key, suffix, instrument = 'guitar') {
    const data = dbForInstrument(instrument)
    if (!data) return []
    const chordKey = mapKey(key)
    const chords = data.chords[chordKey]
    if (!chords) return []
    const chord = chords.find(c => c.suffix === suffix)
    return chord ? chord.positions : []
  }

  function hasChord(key, suffix, instrument = 'guitar') {
    const data = dbForInstrument(instrument)
    if (!data) return false
    const chordKey = mapKey(key)
    const chords = data.chords[chordKey]
    if (!chords) return false
    return chords.some(c => c.suffix === suffix)
  }

  function getSuffixesByCategory(category, key, instrument = 'guitar') {
    if (category === 'diatonic') return []
    const data = dbForInstrument(instrument)
    const suffixes = categories[category] || []
    if (!data) return suffixes
    if (!key) return suffixes
    return suffixes.filter(s => {
      const chordKey = mapKey(key)
      const chords = data.chords[chordKey]
      return chords && chords.some(c => c.suffix === s)
    })
  }

  function getDiatonicChords(key, scaleType, useSevenths = false, instrument = 'guitar') {
    const type = SCALE_TYPES[scaleType] || SCALE_TYPES.major
    let rootIndex = NOTES.indexOf(key)
    if (rootIndex < 0) rootIndex = NOTES_FLAT.indexOf(key)
    if (rootIndex < 0) return []
    return type.intervals.map((interval, i) => {
      const noteIndex = (rootIndex + interval) % 12
      const note = diatonicChordKey(noteIndex)
      const suffix = useSevenths && type.sevenths ? type.sevenths[i] : type.qualities[i]
      return {
        key: note,
        suffix,
        roman: type.roman[i],
        function: type.functions ? type.functions[i] : '',
        hasPositions: hasChord(note, suffix, instrument),
      }
    })
  }

  function getKeys(instrument = 'guitar') {
    const data = dbForInstrument(instrument)
    return data ? data.keys : ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B']
  }

  function getAllSuffixes(instrument = 'guitar') {
    const data = dbForInstrument(instrument)
    return data ? data.suffixes : []
  }

  return {
    categories,
    getPositions,
    hasChord,
    getSuffixesByCategory,
    getDiatonicChords,
    getKeys,
    getAllSuffixes,
  }
}

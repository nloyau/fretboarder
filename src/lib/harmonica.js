import { NOTES } from './music'

export const DIATONIC_TYPES = {
  'diatonic': {
    label: 'Diatonique 10 trous',
    holes: 10,
    blow: [0, 4, 7, 12, 16, 19, 24, 28, 31, 36],
    draw: [2, 7, 11, 14, 17, 21, 23, 26, 29, 33],
  },
}

export const CHROMATIC_TYPES = {
  'chromatic-12': {
    label: 'Chromatique 12 trous',
    holes: 12,
    blowPattern: [0, 4, 7, 12],
    drawPattern: [2, 5, 9, 11],
  },
  'chromatic-16': {
    label: 'Chromatique 16 trous',
    holes: 16,
    blowPattern: [0, 4, 7, 12],
    drawPattern: [2, 5, 9, 11],
  },
}

export function getDiatonicNotes(key, type = 'diatonic') {
  const cfg = DIATONIC_TYPES[type]
  if (!cfg) return []
  const root = NOTES.indexOf(key)
  if (root < 0) return []

  return cfg.blow.map((interval, i) => {
    const blowIdx = (root + interval) % 12
    const drawIdx = (root + cfg.draw[i]) % 12
    return {
      hole: i + 1,
      blow: NOTES[blowIdx],
      draw: NOTES[drawIdx],
      blowIsRoot: blowIdx === root,
      drawIsRoot: drawIdx === root,
      blowOctave: Math.floor((root + interval) / 12),
      drawOctave: Math.floor((root + cfg.draw[i]) / 12),
    }
  })
}

export function getChromaticNotes(key, type = 'chromatic-12') {
  const cfg = CHROMATIC_TYPES[type]
  if (!cfg) return []
  const root = NOTES.indexOf(key)
  if (root < 0) return []
  const { blowPattern, drawPattern } = cfg
  const holes = []

  for (let i = 0; i < cfg.holes; i++) {
    const pi = i % 4
    const oct = Math.floor(i / 4) * 12
    const blowIdx = (root + blowPattern[pi] + oct) % 12
    const drawIdx = (root + drawPattern[pi] + oct) % 12
    const blowSlideIdx = (blowIdx + 1) % 12
    const drawSlideIdx = (drawIdx + 1) % 12
    holes.push({
      hole: i + 1,
      blow: NOTES[blowIdx],
      draw: NOTES[drawIdx],
      blowSlide: NOTES[blowSlideIdx],
      drawSlide: NOTES[drawSlideIdx],
      blowIsRoot: blowIdx === root,
      drawIsRoot: drawIdx === root,
      blowSlideIsRoot: blowSlideIdx === root,
      drawSlideIsRoot: drawSlideIdx === root,
    })
  }
  return holes
}


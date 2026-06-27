export function useFretboardGeometry(nbFrets = 22) {
  const STRING_COUNT = 6
  const STRING_SPACING = 32
  const BASE_FRET_WIDTH = 55
  const TOP_PADDING = 24
  const BOTTOM_PADDING = 24

  function computeFretPositions() {
    const positions = [0]
    const n = nbFrets
    for (let i = 0; i < n; i++) {
      const ratio = (3 * n - 1) / (2 * n - 2) - i / (n - 1)
      const width = BASE_FRET_WIDTH * Math.max(0.45, ratio)
      positions.push(positions[i] + width)
    }
    return positions
  }

  function getStringY(stringIndex) {
    return TOP_PADDING + stringIndex * STRING_SPACING
  }

  function getNoteX(fretPositions, actualFret) {
    if (actualFret <= 0) return -4
    return (fretPositions[actualFret - 1] + fretPositions[actualFret]) / 2
  }

  function getTotalWidth(fretPositions) {
    return fretPositions[nbFrets] + BASE_FRET_WIDTH
  }

  function getTotalHeight() {
    return TOP_PADDING + (STRING_COUNT - 1) * STRING_SPACING + BOTTOM_PADDING
  }

  return {
    computeFretPositions,
    getStringY,
    getNoteX,
    getTotalWidth,
    getTotalHeight,
    STRING_COUNT,
    STRING_SPACING,
    BASE_FRET_WIDTH,
    TOP_PADDING,
  }
}

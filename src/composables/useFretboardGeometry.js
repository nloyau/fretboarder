export function useFretboardGeometry(nbFrets = 22) {
  const STRING_SPACING = 46
  const TOP_PADDING = 30
  const BOTTOM_PADDING = 28

  function computeFretPositions(baseFretWidth = 76) {
    const positions = [0]
    const n = nbFrets
    for (let i = 0; i < n; i++) {
      const ratio = (3 * n - 1) / (2 * n - 2) - i / (n - 1)
      const width = baseFretWidth * Math.max(0.45, ratio)
      positions.push(positions[i] + width)
    }
    return positions
  }

  function getStringY(stringIndex) {
    return TOP_PADDING + stringIndex * STRING_SPACING
  }

  function getNoteX(fretPositions, actualFret) {
    if (actualFret <= 0) return 0
    return (fretPositions[actualFret - 1] + fretPositions[actualFret]) / 2
  }

  function getTotalWidth(fretPositions, baseFretWidth = 76) {
    return fretPositions[nbFrets] + baseFretWidth
  }

  function getTotalHeight(stringCount) {
    return TOP_PADDING + (stringCount - 1) * STRING_SPACING + BOTTOM_PADDING
  }

  return {
    computeFretPositions,
    getStringY,
    getNoteX,
    getTotalWidth,
    getTotalHeight,
    STRING_SPACING,
    TOP_PADDING,
  }
}

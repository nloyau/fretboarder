<script setup>
import { ref, computed, watch, nextTick, onMounted, onUnmounted } from 'vue'
import FretboardNote from './FretboardNote.vue'
import {
  INSTRUMENTS,
  getNoteIndex,
  getIntervalLabel,
  getIntervalColor,
  getChordIntervals,
  filterIntervalsByMode,
  detectCAGEDShape,
  CAGED_INTERVAL_PATTERNS,
  MODE_INTERVALS,
  NOTES,
  ROMAN_NUMERALS,
  DEGREE_COLORS,
} from '../lib/music'
import { useChordData } from '../composables/useChordData'
import { useFretboardGeometry } from '../composables/useFretboardGeometry'

const { getDiatonicChords } = useChordData()

const props = defineProps({
  chordKey: { type: String, default: '' },
  chordSuffix: { type: String, default: '' },
  position: { type: Object, default: null },
  displayMode: { type: String, default: 'note' },
  viewMode: { type: String, default: 'position' },
  intervalFilter: { type: String, default: 'all' },
  stringSet: { type: Array, default: () => [0, 1, 2, 3, 4, 5] },
  cagedEnabled: { type: Boolean, default: false },
  scaleMode: { type: String, default: '' },
  instrument: { type: String, default: 'guitar' },
  fretboardScale: { type: Number, default: 1 },
})

const NB_FRETS = 22
const VISIBLE_FRETS = 15

const strCount = computed(() => INSTRUMENTS[props.instrument]?.strings || 6)
const tuning = computed(() => INSTRUMENTS[props.instrument]?.tuning || [4, 9, 2, 7, 11, 4])

const REF_BW = 76
const refPositions = computed(() => computeFretPositions(REF_BW))
const containerRef = ref(null)
const containerWidth = ref(typeof document !== 'undefined' ? document.body.clientWidth - 48 : 800)
let resizeObserver = null
function updateContainerWidth() {
  const el = containerRef.value?.parentElement?.parentElement
  if (el) {
    const w = el.clientWidth
    if (w > 0) containerWidth.value = w
  }
}
const baseFretWidth = computed(() => {
  const raw = containerWidth.value >= refPositions.value[4] + 60 + 24
    ? REF_BW
    : Math.round(REF_BW * Math.max(0.35, (containerWidth.value - 24) / (refPositions.value[4] + 60)))
  return Math.round(raw * props.fretboardScale)
})

const {
  computeFretPositions,
  getStringY,
  getNoteX,
  getTotalWidth,
  getTotalHeight,
} = useFretboardGeometry(NB_FRETS)

const fretPositions = computed(() => computeFretPositions(baseFretWidth.value))

const totalWidth = computed(() => fretPositions.value[NB_FRETS] + baseFretWidth.value)
const totalHeight = computed(() => getTotalHeight(strCount.value) * props.fretboardScale)
const scaledGetStringY = (idx) => getStringY(idx) * props.fretboardScale
const viewportWidth = computed(() => Math.min(
  fretPositions.value[VISIBLE_FRETS] + 60,
  Math.max(containerWidth.value - 24, fretPositions.value[4] + 60)
))

onMounted(() => {
  updateContainerWidth()
  const target = containerRef.value?.parentElement?.parentElement
  if (target && !resizeObserver) {
    resizeObserver = new ResizeObserver(updateContainerWidth)
    resizeObserver.observe(target)
  }
})
onUnmounted(() => {
  if (resizeObserver) {
    resizeObserver.disconnect()
    resizeObserver = null
  }
})

const effectiveStringSet = computed(() => props.stringSet.filter(s => s < strCount.value))

const rootIndex = computed(() => props.chordKey ? NOTES.indexOf(props.chordKey) : -1)

const cagedShape = computed(() => {
  if (!props.cagedEnabled || !props.position) return null
  return detectCAGEDShape(props.position, rootIndex.value)
})

const cagedGhostNotes = computed(() => {
  if (!props.cagedEnabled || !props.position || !cagedShape.value) return []
  const pattern = CAGED_INTERVAL_PATTERNS[cagedShape.value]
  if (!pattern) return []
  const { frets, baseFret } = props.position
  const ghosts = []

  for (let dbIdx = 0; dbIdx < 6; dbIdx++) {
    if (frets[dbIdx] !== -1) continue
    const targetInterval = pattern[dbIdx]
    if (targetInterval < 0) continue

    const targetNoteIdx = (rootIndex.value + targetInterval) % 12
    const openIdx = getNoteIndex(dbIdx, 0, tuning.value)
    let fret = (targetNoteIdx - openIdx + 12) % 12
    while (fret < baseFret) fret += 12
    if (fret > NB_FRETS) continue

    const displayIdx = 5 - dbIdx
    const y = scaledGetStringY(displayIdx)
    const x = fret === 0 ? 0 : getNoteX(fretPositions.value, fret)

    ghosts.push({
      x, y,
      label: NOTES[targetNoteIdx],
      isRoot: targetInterval === 0,
    })
  }
  return ghosts
})

const allowedIntervals = computed(() => {
  const all = getChordIntervals(props.chordSuffix)
  return filterIntervalsByMode(all, props.intervalFilter)
})

const positionNotes = computed(() => {
  if (!props.position) return []
  const items = []
  const pos = props.position
  const sc = strCount.value

  for (let i = 0; i < sc; i++) {
    const fret = pos.frets[i]
    const displayIdx = sc - 1 - i
    const y = scaledGetStringY(displayIdx)

    if (fret === -1) {
      items.push({
        x: -24, y: scaledGetStringY(displayIdx),
        label: 'X', isRoot: false, type: 'muted', interval: -1, degree: -1,
      })
    } else if (fret === 0) {
      const noteIdx = getNoteIndex(i, 0, tuning.value)
      const interval = (noteIdx - rootIndex.value + 12) % 12
      if (props.intervalFilter !== 'all' && !allowedIntervals.value.includes(interval)) continue
      const label = props.displayMode === 'function'
        ? getIntervalLabel(noteIdx, rootIndex.value, props.chordSuffix)
        : NOTES[noteIdx]
      items.push({
        x: 0, y: y - 22, label,
        isRoot: noteIdx === rootIndex.value, type: 'open', interval, degree: -1,
      })
    } else {
      const actualFret = pos.baseFret + fret - 1
      const x = getNoteX(fretPositions.value, actualFret)
      const noteIdx = getNoteIndex(i, actualFret, tuning.value)
      const interval = (noteIdx - rootIndex.value + 12) % 12
      if (props.intervalFilter !== 'all' && !allowedIntervals.value.includes(interval)) continue
      const label = props.displayMode === 'function'
        ? getIntervalLabel(noteIdx, rootIndex.value, props.chordSuffix)
        : NOTES[noteIdx]
      items.push({
        x, y, label,
        isRoot: noteIdx === rootIndex.value, type: 'fretted', interval, degree: -1,
      })
    }
  }
  return items
})

const fullNotes = computed(() => {
  if (props.viewMode !== 'full' || !props.chordKey) return []
  const intervals = props.scaleMode
    ? MODE_INTERVALS[props.scaleMode] || MODE_INTERVALS.ionian
    : props.chordSuffix
      ? filterIntervalsByMode(getChordIntervals(props.chordSuffix), props.intervalFilter)
      : []
  if (!intervals.length) return []
  const items = []

  const sc = strCount.value
  for (let dbIdx = 0; dbIdx < sc; dbIdx++) {
    const displayIdx = sc - 1 - dbIdx
    if (!effectiveStringSet.value.includes(displayIdx)) continue
    const y = scaledGetStringY(displayIdx)

    for (let f = 0; f <= NB_FRETS; f++) {
      const noteIdx = getNoteIndex(dbIdx, f, tuning.value)
      const interval = (noteIdx - rootIndex.value + 12) % 12
      if (!intervals.includes(interval)) continue

      const label = props.displayMode === 'function' && !props.scaleMode
        ? getIntervalLabel(noteIdx, rootIndex.value, props.chordSuffix)
        : NOTES[noteIdx]
      const x = f === 0 ? 0 : (fretPositions.value[f - 1] + fretPositions.value[f]) / 2
      items.push({
        x, y, label,
        isRoot: interval === 0, type: f === 0 ? 'open' : 'fretted',
        interval, degree: -1,
      })
    }
  }
  return items
})

const harmonizationNotes = computed(() => {
  if (props.viewMode !== 'harmonization' || !props.chordKey) return []
  const chords = getDiatonicChords(props.chordKey, 'major', false, props.instrument)
  const map = new Map()

  for (let d = 0; d < 7; d++) {
    const chord = chords[d]
    if (!chord.hasPositions) continue
    const intervals = filterIntervalsByMode(getChordIntervals(chord.suffix), props.intervalFilter)
    const degreeRootIdx = NOTES.indexOf(chord.key)

    const sc = strCount.value
    for (let dbIdx = 0; dbIdx < sc; dbIdx++) {
      const displayIdx = sc - 1 - dbIdx
      if (!effectiveStringSet.value.includes(displayIdx)) continue

      for (let f = 0; f <= NB_FRETS; f++) {
        const noteIdx = getNoteIndex(dbIdx, f, tuning.value)
        const interval = (noteIdx - degreeRootIdx + 12) % 12
        if (!intervals.includes(interval)) continue

        const key = `${displayIdx}-${f}`
        if (!map.has(key)) {
          map.set(key, { displayIdx, f, noteIdx, degrees: [] })
        }
        map.get(key).degrees.push(d)
      }
    }
  }

  const items = []
  for (const { displayIdx, f, noteIdx, degrees } of map.values()) {
    degrees.sort((a, b) => {
      const order = [0, 4, 3, 1, 5, 2, 6]
      return order.indexOf(a) - order.indexOf(b)
    })
    const deg = degrees[0]
    const y = scaledGetStringY(displayIdx)
    const x = f === 0 ? 0 : (fretPositions.value[f - 1] + fretPositions.value[f]) / 2
    const label = props.displayMode === 'note' ? NOTES[noteIdx] : ROMAN_NUMERALS[deg]
    items.push({
      x, y, label,
      isRoot: false, type: f === 0 ? 'open' : 'fretted',
      interval: -1, degree: deg,
    })
  }
  return items
})

const displayNotes = computed(() => {
  if (props.viewMode === 'full') return fullNotes.value
  if (props.viewMode === 'harmonization') return harmonizationNotes.value
  return positionNotes.value
})

const noteColor = (note) => {
  if (note.type === 'muted') return ''
  if (note.degree >= 0) return DEGREE_COLORS[note.degree]
  if (props.displayMode === 'function' && !props.scaleMode && note.interval >= 0) {
    return getIntervalColor(note.interval)
  }
  return ''
}

const hasBarres = computed(() => props.position?.barres?.length > 0)
const barreFret = computed(() => {
  if (!props.position || !props.position.barres.length) return 0
  return props.position.barres[0] + props.position.baseFret - 1
})

watch(() => props.position, () => {
  nextTick(() => {
    if (props.position && containerRef.value && props.viewMode === 'position') {
      const targetFret = Math.max(0, props.position.baseFret - 2)
      const targetX = fretPositions.value[targetFret]
      containerRef.value.scrollLeft = Math.max(0, targetX - 30)
    }
  })
}, { deep: true })
</script>

<template>
  <div class="fretboard-wrapper">
    <div
      class="fretboard-viewport"
      ref="containerRef"
      :style="{ maxWidth: viewportWidth + 'px' }"
    >
      <div v-if="!displayNotes.length" class="fretboard-empty">
        Sélectionne un accord pour commencer
      </div>
      <div
        v-else
        class="fretboard"
        :style="{
          width: totalWidth + 'px',
          height: totalHeight + 'px',
          '--fret-note-size': (36 * fretboardScale) + 'px',
          '--fret-note-font': (12 * fretboardScale) + 'px',
          '--fret-note-open-size': (30 * fretboardScale) + 'px',
          '--fret-note-open-font': (10 * fretboardScale) + 'px',
          '--fret-note-muted-font': (14 * fretboardScale) + 'px',
        }"
      >
        <div class="fretboard__nut"></div>

        <div
          v-for="f in NB_FRETS"
          :key="'fl-' + f"
          class="fretboard__fret-line"
          :style="{ left: fretPositions[f] + 'px' }"
        ></div>

        <div
          v-for="s in strCount"
          :key="'sl-' + s"
          class="fretboard__string"
          :style="{ top: scaledGetStringY(s - 1) + 'px' }"
        ></div>

        <div
          v-for="f in NB_FRETS"
          :key="'fn-' + f"
          class="fretboard__fret-number"
          :style="{ left: fretPositions[f] + 'px' }"
        >{{ f }}</div>

        <div
          v-for="(note, i) in displayNotes"
          :key="i"
          class="fret-note-wrapper"
          :style="{ left: note.x + 'px', top: note.y + 'px' }"
        >
          <FretboardNote
            :x="0"
            :y="0"
            :label="note.label"
            :is-root="note.isRoot"
            :type="note.type"
            :custom-color="noteColor(note)"
          />
        </div>

        <div
          v-for="(note, i) in cagedGhostNotes"
          :key="'ghost-' + i"
          class="fret-note-wrapper"
          :style="{ left: note.x + 'px', top: note.y + 'px' }"
        >
          <FretboardNote
            :x="0"
            :y="0"
            :label="note.label"
            :is-root="note.isRoot"
            type="ghost"
          />
        </div>

        <div
          v-if="hasBarres && viewMode === 'position'"
          class="fretboard__barre"
          :style="{ left: (fretPositions[barreFret - 1] + fretPositions[barreFret]) / 2 + 'px' }"
        ></div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.fretboard-wrapper {
  display: flex;
  justify-content: center;
}

.fretboard-viewport {
  overflow-x: auto;
  overflow-y: hidden;
  border-radius: 10px;
  background: var(--fretboard-bg, #1e1e2a);
  border: 1px solid var(--border-color, #333);
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.3);
}

.fretboard-empty {
  padding: 80px 60px;
  text-align: center;
  color: var(--text-secondary, #666);
  font-size: 16px;
}

.fretboard {
  position: relative;
  flex-shrink: 0;
}

.fretboard__nut {
  position: absolute;
  top: 0;
  left: 0;
  width: 10px;
  height: 100%;
  background: var(--nut, #8b8b8b);
  z-index: 2;
  border-radius: 2px 0 0 2px;
}

.fretboard__fret-line {
  position: absolute;
  top: 0;
  width: 3px;
  height: 100%;
  background: var(--fret-line, #3a3a4a);
  z-index: 1;
}

.fretboard__string {
  position: absolute;
  left: 0;
  width: 100%;
  height: 2.5px;
  background: var(--string-line, #555568);
  z-index: 1;
}

.fretboard__fret-number {
  position: absolute;
  bottom: 8px;
  font-size: 11px;
  color: var(--text-secondary, #666);
  transform: translateX(-50%);
  font-family: monospace;
  user-select: none;
}

.fret-note-wrapper {
  position: absolute;
  z-index: 10;
  pointer-events: none;
}

.fretboard__barre {
  position: absolute;
  top: 50%;
  width: 6px;
  height: 220px;
  background: var(--barre-bg, rgba(59, 130, 246, 0.2));
  border-radius: 3px;
  transform: translate(-50%, -50%);
  z-index: 0;
}
</style>

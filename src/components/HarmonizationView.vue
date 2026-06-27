<script setup>
import { ref, computed, reactive } from 'vue'
import { useChordData } from '../composables/useChordData'
import {
  INSTRUMENTS,
  NOTES,
  SCALE_TYPES,
  DEGREE_COLORS,
  getNoteIndex,
  getIntervalLabel,
  getChordIntervals,
  filterIntervalsByMode,
} from '../lib/music'

const { getPositions, getDiatonicChords } = useChordData()

const props = defineProps({
  selectedKey: { type: String, default: 'C' },
  scaleType: { type: String, default: 'major' },
  displayMode: { type: String, default: 'note' },
  intervalFilter: { type: String, default: 'all' },
  stringSet: { type: Array, default: () => [0, 1, 2, 3, 4, 5] },
  instrument: { type: String, default: 'guitar' },
})

const voicingIndex = reactive({})
const localSevenths = ref(props.intervalFilter === 'tetrad' || props.intervalFilter === 'all')

const useSevenths = computed(() => localSevenths.value)

const diatonicChords = computed(() => {
  return getDiatonicChords(props.selectedKey, props.scaleType, useSevenths.value, props.instrument)
})

const degreeData = computed(() => {
  return diatonicChords.value.map((chord, i) => {
    const positions = chord.hasPositions ? getPositions(chord.key, chord.suffix, props.instrument) : []
    const idx = voicingIndex[i] || 0
    const position = positions[idx] || positions[0] || null
    const total = positions.length

    const allowedIntervals = filterIntervalsByMode(
      getChordIntervals(chord.suffix),
      props.intervalFilter
    )

    const rootIdx = NOTES.indexOf(chord.key)
    return { chord, position, total, idx, allowedIntervals, rootIdx, degreeIndex: i }
  })
})

const sSize = 10
const fWidth = 14
const padL = 14
const padT = 8
const fretCount = 5
const noteR = 4.5
const svgW = padL + fretCount * fWidth + fWidth / 2 + 4
const miniStrCount = () => INSTRUMENTS[props.instrument]?.strings || 6
const svgH = computed(() => padT + (miniStrCount() - 1) * sSize + padT)

function miniNotes(degree) {
  if (!degree.position) return []
  const notes = []
  const pos = degree.position
  const startFret = Math.max(0, pos.baseFret - 1)
  const strCount = INSTRUMENTS[props.instrument]?.strings || 6

  const tuning = INSTRUMENTS[props.instrument]?.tuning || [4, 9, 2, 7, 11, 4]
  for (let dbIdx = 0; dbIdx < strCount; dbIdx++) {
    const displayIdx = strCount - 1 - dbIdx
    if (!props.stringSet.filter(s => s < strCount).includes(displayIdx)) continue
    const fret = pos.frets[dbIdx]
    const cy = padT + displayIdx * sSize

    if (fret === -1) {
      notes.push({ x: padL - 8, y: cy, type: 'muted' })
    } else if (fret === 0) {
      const noteIdx = getNoteIndex(dbIdx, 0, tuning)
      const interval = (noteIdx - degree.rootIdx + 12) % 12
      const hide = props.intervalFilter !== 'all' && !degree.allowedIntervals.includes(interval)
      notes.push({ x: padL - 6, y: cy, type: 'open', hide })
    } else {
      const actualFret = pos.baseFret + fret - 1
      if (actualFret >= startFret && actualFret < startFret + fretCount) {
        const x = padL + (actualFret - startFret) * fWidth + fWidth / 2
        const noteIdx = getNoteIndex(dbIdx, actualFret, tuning)
        const interval = (noteIdx - degree.rootIdx + 12) % 12
        const hide = props.intervalFilter !== 'all' && !degree.allowedIntervals.includes(interval)
        notes.push({ x, y: cy, type: 'fretted', hide })
      }
    }
  }
  return notes
}

function chordLabel(chord) {
  if (!chord) return ''
  return `${chord.key}${chord.suffix === 'major' ? '' : ' ' + chord.suffix}`
}

function prevVoicing(i) {
  const curr = voicingIndex[i] || 0
  if (curr > 0) voicingIndex[i] = curr - 1
}

function nextVoicing(i) {
  const curr = voicingIndex[i] || 0
  voicingIndex[i] = curr + 1
}
</script>

<template>
  <div class="harmonization">
    <div class="harmonization__header">
      <button
        class="harmonization__type-btn"
        :class="{ 'harmonization__type-btn--active': !localSevenths }"
        @click="localSevenths = false"
      >Triades</button>
      <button
        class="harmonization__type-btn"
        :class="{ 'harmonization__type-btn--active': localSevenths }"
        @click="localSevenths = true"
      >Tétrades (7<sup>e</sup>)</button>
    </div>
    <div
      v-for="(deg, i) in degreeData"
      :key="i"
      class="harmonization__card"
      :class="{ 'harmonization__card--empty': !deg.chord.hasPositions }"
    >
      <div class="harmonization__card-header">
        <span
          class="harmonization__degree-dot"
          :style="{ background: DEGREE_COLORS[i] }"
        ></span>
        <span class="harmonization__degree-roman">{{ deg.chord.roman }}</span>
        <span class="harmonization__degree-name">{{ chordLabel(deg.chord) }}</span>
        <span
          v-if="displayMode === 'function' && deg.chord.function"
          class="harmonization__function-badge"
        >{{ deg.chord.function }}</span>
      </div>

      <div v-if="deg.position" class="harmonization__mini">
        <svg :width="svgW" :height="svgH" class="harmonization__svg">
          <line
            v-for="f in (fretCount + 1)"
            :key="'f' + f"
            :x1="padL + (f - 1) * fWidth"
            y1="0"
            :x2="padL + (f - 1) * fWidth"
            :y2="svgH"
            stroke="var(--fret-line, #3a3a4a)"
            stroke-width="1.5"
          />
          <line
            v-for="s in miniStrCount()"
            :key="'s' + s"
            x1="0"
            :y1="padT + (s - 1) * sSize"
            :x2="svgW"
            :y2="padT + (s - 1) * sSize"
            stroke="var(--string-line, #555568)"
            stroke-width="1"
          />
          <rect
            x="8"
            y="0"
            width="5"
            :height="svgH"
            fill="var(--nut, #8b8b8b)"
            rx="1"
          />
          <circle
            v-for="(note, ni) in miniNotes(deg)"
            :key="ni"
            v-show="!note.hide"
            :cx="note.x"
            :cy="note.y"
            :r="note.type === 'fretted' ? noteR : noteR - 0.5"
            :fill="note.type === 'muted' ? 'none' : DEGREE_COLORS[i]"
            :stroke="note.type === 'open' ? DEGREE_COLORS[i] : 'none'"
            :stroke-width="note.type === 'open' ? 1.5 : 0"
          />
          <text
            v-for="(note, ni) in miniNotes(deg)"
            :key="'t' + ni"
            v-show="note.hide === false && (note.type === 'muted' || (note.type === 'open' && !note.hide))"
            :x="note.x"
            :y="note.y + 0.5"
            text-anchor="middle"
            dominant-baseline="central"
            :fill="note.type === 'muted' ? 'var(--note-muted, #6b7280)' : DEGREE_COLORS[i]"
            font-size="7"
            font-weight="700"
          >{{ note.type === 'muted' ? 'X' : '' }}</text>
        </svg>

        <div class="harmonization__mini-controls">
          <button
            class="harmonization__nav-btn"
            :disabled="deg.idx <= 0"
            @click="prevVoicing(i)"
          >◀</button>
          <span class="harmonization__nav-count">{{ deg.total > 0 ? deg.idx + 1 : 0 }}/{{ deg.total }}</span>
          <button
            class="harmonization__nav-btn"
            :disabled="deg.idx >= deg.total - 1"
            @click="nextVoicing(i)"
          >▶</button>
        </div>
      </div>

      <div v-else class="harmonization__not-found">
        Aucune position
      </div>
    </div>
  </div>
</template>

<style scoped>
.harmonization {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  justify-content: center;
}

.harmonization__card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 10px 12px 8px;
  border-radius: 8px;
  background: var(--bg-tertiary, #1e1e2a);
  border: 1px solid var(--border-color, #333);
  min-width: 120px;
}

.harmonization__card--empty {
  opacity: 0.4;
}

.harmonization__card-header {
  display: flex;
  align-items: center;
  gap: 5px;
}

.harmonization__degree-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
}

.harmonization__degree-roman {
  font-size: 13px;
  font-weight: 700;
  color: var(--text-primary, #ccc);
}

.harmonization__degree-name {
  font-size: 10px;
  color: var(--text-secondary, #888);
}

.harmonization__mini {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.harmonization__svg {
  display: block;
  flex-shrink: 0;
}

.harmonization__mini-controls {
  display: flex;
  align-items: center;
  gap: 6px;
}

.harmonization__nav-btn {
  padding: 2px 6px;
  border: 1px solid var(--border-color, #444);
  border-radius: 3px;
  background: transparent;
  color: var(--text-secondary, #888);
  cursor: pointer;
  font-size: 9px;
  line-height: 1;
}

.harmonization__header {
  display: flex;
  justify-content: center;
  gap: 8px;
  margin-bottom: 16px;
}

.harmonization__type-btn {
  padding: 6px 16px;
  border: 1px solid var(--border-color, #444);
  border-radius: 6px;
  background: transparent;
  color: var(--text-secondary, #888);
  cursor: pointer;
  font-size: 12px;
  font-weight: 600;
  transition: background 0.15s, color 0.15s, border-color 0.15s;
}

.harmonization__type-btn:hover {
  background: var(--bg-hover, #2a2a3e);
  color: var(--text-primary, #ccc);
}

.harmonization__type-btn--active {
  background: var(--note-other, #3b82f6);
  color: #fff;
  border-color: var(--note-other, #3b82f6);
}

.harmonization__nav-btn:hover:not(:disabled) {
  background: var(--bg-hover, #2a2a3e);
  color: var(--text-primary, #ccc);
}

.harmonization__nav-btn:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

.harmonization__nav-count {
  font-size: 10px;
  color: var(--text-secondary, #666);
  font-family: monospace;
  min-width: 32px;
  text-align: center;
}

.harmonization__function-badge {
  font-size: 9px;
  padding: 2px 6px;
  border-radius: 4px;
  background: rgba(255, 255, 255, 0.08);
  color: var(--text-secondary, #aaa);
  font-weight: 500;
  letter-spacing: 0.3px;
}

.harmonization__not-found {
  font-size: 11px;
  color: var(--text-secondary, #555);
  padding: 20px 10px;
}

@media (max-width: 768px) {
  .harmonization {
    padding: 12px;
  }

  .harmonization__card {
    min-width: 100%;
  }

  .harmonization__mini svg {
    max-width: 100%;
    height: auto;
  }

  .harmonization__type-btn {
    padding: 4px 12px;
    font-size: 11px;
  }
}
</style>

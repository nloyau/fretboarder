<script setup>
import { computed } from 'vue'
import { useChordData } from '../composables/useChordData'
import { INSTRUMENTS, NOTES, getNoteIndex } from '../lib/music'

const { getPositions } = useChordData()

const props = defineProps({
  chordKey: { type: String, default: 'C' },
  chordSuffix: { type: String, default: 'major' },
  instrument: { type: String, default: 'guitar' },
})

const stringCount = computed(() => INSTRUMENTS[props.instrument]?.strings || 6)

const sSize = 10
const fWidth = 14
const padL = 14
const padT = 8
const fretCount = 5
const noteR = 4.5
const svgW = padL + fretCount * fWidth + fWidth / 2 + 4
const svgH = padT + (stringCount.value - 1) * sSize + padT * 2

const position = computed(() => {
  const positions = getPositions(props.chordKey, props.chordSuffix, props.instrument)
  return positions[0] || null
})

const rootIdx = computed(() => NOTES.indexOf(props.chordKey))

const notes = computed(() => {
  if (!position.value) return []
  const pos = position.value
  const startFret = Math.max(0, pos.baseFret - 1)
  const result = []
  const strCount = stringCount.value

  for (let dbIdx = 0; dbIdx < strCount; dbIdx++) {
    const displayIdx = strCount - 1 - dbIdx
    const fret = pos.frets[dbIdx]
    const cy = padT + displayIdx * sSize

    if (fret === -1) {
      result.push({ x: padL - 8, y: cy, type: 'muted' })
    } else if (fret === 0) {
      result.push({ x: padL - 6, y: cy, type: 'open' })
    } else {
      const actualFret = pos.baseFret + fret - 1
      if (actualFret >= startFret && actualFret < startFret + fretCount) {
        const x = padL + (actualFret - startFret) * fWidth + fWidth / 2
        result.push({ x, y: cy, type: 'fretted' })
      }
    }
  }
  return result
})
</script>

<template>
  <div v-if="position" class="mini">
    <svg :width="svgW" :height="svgH" class="mini__svg">
      <line
        v-for="f in (fretCount + 1)" :key="'f' + f"
        :x1="padL + (f - 1) * fWidth" y1="0"
        :x2="padL + (f - 1) * fWidth" :y2="svgH"
        stroke="var(--fret-line, #3a3a4a)" stroke-width="1.5"
      />
      <line
        v-for="s in stringCount" :key="'s' + s"
        x1="0" :y1="padT + (s - 1) * sSize"
        :x2="svgW" :y2="padT + (s - 1) * sSize"
        stroke="var(--string-line, #555568)" stroke-width="1"
      />
      <rect x="8" y="0" width="5" :height="svgH"
        fill="var(--nut, #8b8b8b)" rx="1"
      />
      <circle
        v-for="(note, ni) in notes" :key="ni"
        :cx="note.x" :cy="note.y"
        :r="note.type === 'fretted' ? noteR : noteR - 0.5"
        :fill="note.type === 'muted' ? 'none' : '#3b82f6'"
        :stroke="note.type === 'open' ? '#3b82f6' : 'none'"
        :stroke-width="note.type === 'open' ? 1.5 : 0"
      />
      <text
        v-for="(note, ni) in notes" :key="'t' + ni"
        v-show="note.type === 'muted' || note.type === 'open'"
        :x="note.x" :y="note.y + 0.5"
        text-anchor="middle" dominant-baseline="central"
        :fill="note.type === 'muted' ? 'var(--note-muted, #6b7280)' : '#3b82f6'"
        font-size="7" font-weight="700"
      >{{ note.type === 'muted' ? 'X' : '' }}</text>
    </svg>
    <div class="mini__info">
      <span class="mini__base" v-if="position.baseFret > 1">Fret {{ position.baseFret }}</span>
      <span class="mini__count">{{ getPositions(props.chordKey, props.chordSuffix, props.instrument).length }} pos.</span>
    </div>
  </div>
  <div v-else class="mini mini--empty">
    Aucune position
  </div>
</template>

<style scoped>
.mini {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}

.mini--empty {
  font-size: 10px;
  color: var(--text-secondary, #555);
  padding: 10px 0;
}

.mini__svg {
  display: block;
  flex-shrink: 0;
}

.mini__info {
  display: flex;
  gap: 8px;
  font-size: 9px;
  color: var(--text-secondary, #666);
}
</style>

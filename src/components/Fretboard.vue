<script setup>
import { ref, computed, watch, nextTick } from 'vue'
import FretboardNote from './FretboardNote.vue'
import { getNoteIndex, getIntervalLabel, NOTES } from '../lib/music'
import { useFretboardGeometry } from '../composables/useFretboardGeometry'

const props = defineProps({
  chordKey: { type: String, default: '' },
  position: { type: Object, default: null },
  displayMode: { type: String, default: 'note' },
})

const NB_FRETS = 22
const VISIBLE_FRETS = 12

const {
  computeFretPositions,
  getStringY,
  getNoteX,
  getTotalWidth,
  getTotalHeight,
  STRING_COUNT,
} = useFretboardGeometry(NB_FRETS)

const containerRef = ref(null)
const fretPositions = computed(() => computeFretPositions())

const totalWidth = computed(() => fretPositions.value[NB_FRETS])
const viewportWidth = computed(() => fretPositions.value[VISIBLE_FRETS] + 60)

const notes = computed(() => {
  if (!props.position) return []
  const rootIndex = props.chordKey ? NOTES.indexOf(props.chordKey) : -1
  const items = []
  const pos = props.position

  for (let i = 0; i < STRING_COUNT; i++) {
    const fret = pos.frets[i]
    const displayIdx = STRING_COUNT - 1 - i
    const y = getStringY(displayIdx)

    if (fret === -1) {
      items.push({
        x: -24,
        y: getStringY(displayIdx),
        label: 'X',
        isRoot: false,
        type: 'muted',
      })
    } else if (fret === 0) {
      const noteIdx = getNoteIndex(i, 0)
      const label = props.displayMode === 'function'
        ? getIntervalLabel(noteIdx, rootIndex)
        : NOTES[noteIdx]
      items.push({
        x: 0,
        y: y - 22,
        label,
        isRoot: noteIdx === rootIndex,
        type: 'open',
      })
    } else {
      const actualFret = pos.baseFret + fret - 1
      const x = getNoteX(fretPositions.value, actualFret)
      const noteIdx = getNoteIndex(i, actualFret)
      const label = props.displayMode === 'function'
        ? getIntervalLabel(noteIdx, rootIndex)
        : NOTES[noteIdx]
      items.push({
        x,
        y,
        label,
        isRoot: noteIdx === rootIndex,
        type: 'fretted',
      })
    }
  }
  return items
})

const hasBarres = computed(() => props.position?.barres?.length > 0)
const barreFret = computed(() => {
  if (!props.position || !props.position.barres.length) return 0
  return props.position.barres[0] + props.position.baseFret - 1
})

watch(() => props.position, () => {
  nextTick(() => {
    if (props.position && containerRef.value) {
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
      <div v-if="!position" class="fretboard-empty">
        Sélectionne un accord pour commencer
      </div>
      <div
        v-else
        class="fretboard"
        :style="{ width: totalWidth + 'px', height: getTotalHeight() + 'px' }"
      >
        <div class="fretboard__nut"></div>

        <div
          v-for="f in NB_FRETS"
          :key="'fl-' + f"
          class="fretboard__fret-line"
          :class="{ 'fretboard__fret-line--start': f === 1 && position.baseFret <= 1 }"
          :style="{ left: fretPositions[f] + 'px' }"
        ></div>

        <div
          v-for="s in STRING_COUNT"
          :key="'sl-' + s"
          class="fretboard__string"
          :style="{ top: getStringY(s - 1) + 'px' }"
        ></div>

        <div
          v-for="f in NB_FRETS"
          :key="'fn-' + f"
          class="fretboard__fret-number"
          :style="{ left: fretPositions[f] + 'px' }"
        >{{ f }}</div>

        <div
          v-for="(note, i) in notes"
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
          />
        </div>

        <div
          v-if="hasBarres"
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
  width: 8px;
  height: 100%;
  background: var(--nut, #8b8b8b);
  z-index: 2;
  border-radius: 2px 0 0 2px;
}

.fretboard__fret-line {
  position: absolute;
  top: 0;
  width: 2px;
  height: 100%;
  background: var(--fret-line, #3a3a4a);
  z-index: 1;
}

.fretboard__string {
  position: absolute;
  left: 0;
  width: 100%;
  height: 1.5px;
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
  width: 4px;
  height: 220px;
  background: var(--barre-bg, rgba(59, 130, 246, 0.2));
  border-radius: 2px;
  transform: translate(-50%, -50%);
  z-index: 0;
}
</style>

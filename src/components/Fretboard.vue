<script setup>
import { ref, computed, watch, nextTick } from 'vue'
import FretboardNote from './FretboardNote.vue'
import { getNoteIndex, NOTES } from '../lib/music'
import { useFretboardGeometry } from '../composables/useFretboardGeometry'

const props = defineProps({
  chordKey: { type: String, default: '' },
  position: { type: Object, default: null },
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
  TOP_PADDING,
} = useFretboardGeometry(NB_FRETS)

const containerRef = ref(null)
const fretPositions = computed(() => computeFretPositions())

const totalWidth = computed(() => fretPositions.value[NB_FRETS])
const viewportWidth = computed(() => fretPositions.value[VISIBLE_FRETS] + 30)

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
      items.push({ x: -20, y: 6, label: 'X', isRoot: false, type: 'muted' })
    } else if (fret === 0) {
      const noteIdx = getNoteIndex(i, 0)
      items.push({
        x: 0,
        y: y - 17,
        label: NOTES[noteIdx],
        isRoot: noteIdx === rootIndex,
        type: 'open',
      })
    } else {
      const actualFret = pos.baseFret + fret - 1
      const x = getNoteX(fretPositions.value, actualFret)
      const noteIdx = getNoteIndex(i, actualFret)
      items.push({
        x,
        y,
        label: NOTES[noteIdx],
        isRoot: noteIdx === rootIndex,
        type: 'fretted',
      })
    }
  }
  return items
})

const hasBarres = computed(() => props.position?.barres?.length > 0)
const barreFret = computed(() => hasBarres.value ? props.position.barres[0] + props.position.baseFret - 1 : 0)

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
        >{{ f + (position && position.baseFret > 1 ? position.baseFret - 1 : 0) }}</div>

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
          :style="{ left: (fretPositions[barreFret - 1] + fretPositions[barreFret]) / 2 - 1.5 + 'px' }"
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
  border-radius: 8px;
  background: #1e1e2a;
  border: 1px solid #333;
}

.fretboard-empty {
  padding: 60px 40px;
  text-align: center;
  color: #666;
  font-size: 14px;
}

.fretboard {
  position: relative;
  flex-shrink: 0;
}

.fretboard__nut {
  position: absolute;
  top: 0;
  left: 0;
  width: 6px;
  height: 100%;
  background: #8b8b8b;
  z-index: 2;
  border-radius: 1px 0 0 1px;
}

.fretboard__fret-line {
  position: absolute;
  top: 0;
  width: 1.5px;
  height: 100%;
  background: #3a3a4a;
  z-index: 1;
}

.fretboard__string {
  position: absolute;
  left: 0;
  width: 100%;
  height: 1.5px;
  background: #555568;
  z-index: 1;
}

.fretboard__fret-number {
  position: absolute;
  bottom: 6px;
  font-size: 10px;
  color: #666;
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
  width: 3px;
  height: 140px;
  background: rgba(59, 130, 246, 0.25);
  border-radius: 2px;
  transform: translate(-50%, -50%);
  z-index: 0;
}
</style>

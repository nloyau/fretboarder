<script setup>
import { computed } from 'vue'
import { INSTRUMENTS, NOTES, getChordIntervals, getIntervalLabel } from '../lib/music'
import { getDiatonicNotes, getChromaticNotes } from '../lib/harmonica'

const props = defineProps({
  instrument: { type: String, default: 'diatonic' },
  chordKey: { type: String, default: 'C' },
  chordSuffix: { type: String, default: '' },
  intervalFilter: { type: String, default: 'all' },
  displayMode: { type: String, default: 'note' },
  scaleMode: { type: String, default: '' },
})

const isDiatonic = computed(() => props.instrument === 'diatonic')

const holes = computed(() => {
  if (isDiatonic.value) {
    return getDiatonicNotes(props.chordKey, props.instrument)
  }
  return getChromaticNotes(props.chordKey, props.instrument)
})

const chordPitchClasses = computed(() => {
  if (!props.chordSuffix) return null
  const intervals = getChordIntervals(props.chordSuffix)
  if (!intervals.length) return null
  const rootIdx = NOTES.indexOf(props.chordKey)
  if (rootIdx < 0) return null
  return intervals.map(iv => (rootIdx + iv) % 12)
})

function noteClass(noteName) {
  if (!chordPitchClasses.value) return ''
  const idx = NOTES.indexOf(noteName)
  if (idx < 0) return ''
  if (idx === NOTES.indexOf(props.chordKey)) return 'harmonica__note--root'
  if (chordPitchClasses.value.includes(idx)) return 'harmonica__note--in'
  return 'harmonica__note--out'
}

function noteLabel(noteName) {
  if (props.displayMode === 'note') return noteName
  if (!chordPitchClasses.value) return noteName
  const idx = NOTES.indexOf(noteName)
  const rootIdx = NOTES.indexOf(props.chordKey)
  return getIntervalLabel(idx, rootIdx, props.chordSuffix)
}
</script>

<template>
  <div class="harmonica">
    <div class="harmonica__header">
      {{ isDiatonic ? 'Harmonica diatonique' : 'Harmonica chromatique' }}
      en {{ props.chordKey }}
      <span v-if="props.chordSuffix" class="harmonica__chord-info">
        — {{ props.chordKey }}{{ props.chordSuffix === 'major' ? '' : ' ' + props.chordSuffix }}
      </span>
    </div>

    <div class="harmonica__body">
      <div class="harmonica__slot">
        <div class="harmonica__col-header harmonica__col-header--blow">↓ Blow</div>
        <div
          v-for="h in holes"
          :key="'blow-' + h.hole"
          class="harmonica__cell harmonica__cell--blow"
          :class="noteClass(h.blow)"
        ><span class="harmonica__note-label">{{ noteLabel(h.blow) }}</span></div>
      </div>

      <div class="harmonica__slot">
        <div class="harmonica__col-header harmonica__col-header--draw">↑ Draw</div>
        <div
          v-for="h in holes"
          :key="'draw-' + h.hole"
          class="harmonica__cell harmonica__cell--draw"
          :class="noteClass(h.draw)"
        ><span class="harmonica__note-label">{{ noteLabel(h.draw) }}</span></div>
      </div>

      <template v-if="!isDiatonic">
        <div class="harmonica__slot">
          <div class="harmonica__col-header harmonica__col-header--slide">↓ Slide+</div>
          <div
            v-for="h in holes"
            :key="'bs-' + h.hole"
            class="harmonica__cell harmonica__cell--slide"
            :class="noteClass(h.blowSlide)"
          ><span class="harmonica__note-label">{{ noteLabel(h.blowSlide) }}</span></div>
        </div>

        <div class="harmonica__slot">
          <div class="harmonica__col-header harmonica__col-header--slide">↑ Slide+</div>
          <div
            v-for="h in holes"
            :key="'ds-' + h.hole"
            class="harmonica__cell harmonica__cell--slide"
            :class="noteClass(h.drawSlide)"
          ><span class="harmonica__note-label">{{ noteLabel(h.drawSlide) }}</span></div>
        </div>
      </template>
    </div>

    <div class="harmonica__holes-row">
      <div
        v-for="h in holes"
        :key="'hole-' + h.hole"
        class="harmonica__hole-number"
      >{{ h.hole }}</div>
    </div>

    <div class="harmonica__legend">
      <span class="harmonica__legend-swatch harmonica__legend--root"></span> Fondamentale
      <span class="harmonica__legend-swatch harmonica__legend--in"></span> Note de l'accord
      <span class="harmonica__legend-swatch harmonica__legend--out"></span> Hors accord
    </div>
  </div>
</template>

<style scoped>
.harmonica {
  background: var(--bg-secondary, #1a1a28);
  border: 1px solid var(--border-color, #333);
  border-radius: 12px;
  padding: 20px;
  max-width: 100%;
  overflow-x: auto;
}

.harmonica__header {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary, #d0d0d0);
  margin-bottom: 16px;
  text-align: center;
}

.harmonica__chord-info {
  color: var(--text-secondary, #888);
  font-weight: 400;
}

.harmonica__body {
  display: flex;
  gap: 0;
  justify-content: center;
}

.harmonica__slot {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.harmonica__col-header {
  font-size: 10px;
  color: var(--text-secondary, #666);
  margin-bottom: 4px;
  white-space: nowrap;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 2px;
  font-weight: 600;
}

.harmonica__col-header--blow { color: #ef4444; }
.harmonica__col-header--draw { color: #3b82f6; }
.harmonica__col-header--slide { color: #a78bfa; }

.harmonica__cell {
  width: 44px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--border-color, #333);
  border-radius: 4px;
  margin: 2px;
  font-size: 12px;
  font-weight: 600;
  transition: background 0.15s, color 0.15s;
}

.harmonica__cell--blow {
  background: rgba(239, 68, 68, 0.08);
}

.harmonica__cell--draw {
  background: rgba(59, 130, 246, 0.08);
}

.harmonica__cell--slide {
  background: rgba(167, 139, 250, 0.06);
}

.harmonica__note--in {
  background: var(--note-other, #3b82f6) !important;
  color: #fff !important;
}

.harmonica__note--root {
  background: var(--note-root, #ef4444) !important;
  color: #fff !important;
  box-shadow: 0 0 8px rgba(239, 68, 68, 0.5);
}

.harmonica__note--out {
  opacity: 0.35;
}

.harmonica__note-label {
  line-height: 1;
}

.harmonica__holes-row {
  display: flex;
  justify-content: center;
  gap: 0;
  margin: 10px 0 6px;
}

.harmonica__hole-number {
  width: 44px;
  margin: 0 2px;
  text-align: center;
  font-size: 11px;
  color: var(--text-secondary, #666);
  font-family: monospace;
}

.harmonica__legend {
  display: flex;
  justify-content: center;
  gap: 16px;
  font-size: 11px;
  color: var(--text-secondary, #888);
}

.harmonica__legend-swatch {
  display: inline-block;
  width: 12px;
  height: 12px;
  border-radius: 3px;
  vertical-align: middle;
  margin-right: 4px;
}

.harmonica__legend--root { background: #ef4444; }
.harmonica__legend--in { background: #3b82f6; }
.harmonica__legend--out { background: transparent; border: 1px solid #555; }
</style>

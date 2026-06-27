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

    <div class="harmonica__board">
      <div class="harmonica__row">
        <div class="harmonica__row-label harmonica__row-label--num"></div>
        <div
          v-for="h in holes"
          :key="'n' + h.hole"
          class="harmonica__num-cell"
        >{{ h.hole }}</div>
      </div>

      <div class="harmonica__row">
        <div class="harmonica__row-label harmonica__row-label--blow" title="Blow">↓</div>
        <div
          v-for="h in holes"
          :key="'b' + h.hole"
          class="harmonica__note-cell harmonica__cell--blow"
          :class="noteClass(h.blow)"
        ><span class="harmonica__note-label">{{ noteLabel(h.blow) }}</span></div>
      </div>

      <div class="harmonica__row">
        <div class="harmonica__row-label harmonica__row-label--draw" title="Draw">↑</div>
        <div
          v-for="h in holes"
          :key="'d' + h.hole"
          class="harmonica__note-cell harmonica__cell--draw"
          :class="noteClass(h.draw)"
        ><span class="harmonica__note-label">{{ noteLabel(h.draw) }}</span></div>
      </div>

      <template v-if="!isDiatonic">
        <div class="harmonica__row">
          <div class="harmonica__row-label harmonica__row-label--slide" title="Blow + slide">↓S</div>
          <div
            v-for="h in holes"
            :key="'bs' + h.hole"
            class="harmonica__note-cell harmonica__cell--slide"
            :class="noteClass(h.blowSlide)"
          ><span class="harmonica__note-label">{{ noteLabel(h.blowSlide) }}</span></div>
        </div>

        <div class="harmonica__row">
          <div class="harmonica__row-label harmonica__row-label--slide" title="Draw + slide">↑S</div>
          <div
            v-for="h in holes"
            :key="'ds' + h.hole"
            class="harmonica__note-cell harmonica__cell--slide"
            :class="noteClass(h.drawSlide)"
          ><span class="harmonica__note-label">{{ noteLabel(h.drawSlide) }}</span></div>
        </div>
      </template>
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
  max-width: 70%;
  overflow-x: auto;
  margin: 0 auto;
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

.harmonica__board {
  display: flex;
  flex-direction: column;
  align-items: stretch;
}

.harmonica__row {
  display: flex;
  align-items: center;
}

.harmonica__row-label {
  width: 32px;
  flex-shrink: 0;
  text-align: center;
  font-size: 12px;
  font-weight: 700;
  margin-right: 4px;
}

.harmonica__row-label--num {
  height: 22px;
}

.harmonica__row-label--blow { color: #ef4444; }
.harmonica__row-label--draw { color: #3b82f6; }
.harmonica__row-label--slide { color: #a78bfa; }

.harmonica__num-cell {
  width: 38px;
  height: 22px;
  margin: 1px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 11px;
  color: var(--text-secondary, #666);
  font-family: monospace;
}

.harmonica__note-cell {
  width: 38px;
  height: 30px;
  margin: 1px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--border-color, #333);
  border-radius: 4px;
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

.harmonica__legend {
  display: flex;
  justify-content: center;
  gap: 16px;
  margin-top: 14px;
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

@media (max-width: 768px) {
  .harmonica {
    max-width: 100%;
    padding: 12px;
  }

  .harmonica__note-cell {
    width: 30px;
    height: 26px;
    font-size: 10px;
  }

  .harmonica__num-cell {
    width: 30px;
    font-size: 10px;
  }

  .harmonica__row-label {
    width: 24px;
    font-size: 10px;
  }

  .harmonica__header {
    font-size: 12px;
  }

  .harmonica__legend {
    font-size: 10px;
    gap: 10px;
    flex-wrap: wrap;
  }
}
</style>

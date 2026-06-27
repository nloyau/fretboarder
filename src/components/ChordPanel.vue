<script setup>
import { computed } from 'vue'
import { useChordData } from '../composables/useChordData'
import { NOTES } from '../lib/music'

const {
  categories,
  getSuffixesByCategory,
  getDiatonicChords,
  keys,
} = useChordData()

const props = defineProps({
  selectedKey: { type: String, default: 'C' },
  selectedCategory: { type: String, default: 'simple' },
  selectedSuffix: { type: String, default: 'major' },
  currentVoicingIndex: { type: Number, default: 0 },
  totalVoicings: { type: Number, default: 0 },
  selectedDiatonicChordIndex: { type: Number, default: 0 },
})

const emit = defineEmits([
  'select-category',
  'select-key',
  'select-suffix',
  'select-diatonic-chord',
  'prev-voicing',
  'next-voicing',
])

const categoryLabels = {
  simple: 'Accords simples',
  diatonic: 'Variante gammes',
  seventh: 'Accords 7e',
  extended: 'Accords enrichis',
}

const categoryKeys = Object.keys(categoryLabels)

const suffixes = computed(() => {
  if (props.selectedCategory === 'diatonic') return []
  return getSuffixesByCategory(props.selectedCategory, props.selectedKey)
})

const diatonicChords = computed(() => {
  if (props.selectedCategory !== 'diatonic') return []
  return getDiatonicChords(props.selectedKey)
})

const voicingLabel = computed(() => {
  if (props.totalVoicings === 0) return ''
  return `${props.currentVoicingIndex + 1} / ${props.totalVoicings}`
})

const chordName = computed(() => {
  if (!props.selectedSuffix) return ''
  const suffixLabel = props.selectedSuffix === 'major' ? '' : props.selectedSuffix
  return `${props.selectedKey} ${suffixLabel}`
})

function isChordAvailable(suffix) {
  return true
}
</script>

<template>
  <div class="panel">
    <div class="panel__categories">
      <button
        v-for="cat in categoryKeys"
        :key="cat"
        class="panel__tab"
        :class="{ 'panel__tab--active': selectedCategory === cat }"
        @click="emit('select-category', cat)"
      >
        {{ categoryLabels[cat] }}
      </button>
    </div>

    <template v-if="selectedCategory !== 'diatonic'">
      <div class="panel__section">
        <div class="panel__label">Tonalité</div>
        <div class="panel__keys">
          <button
            v-for="note in keys"
            :key="note"
            class="panel__key"
            :class="{ 'panel__key--active': selectedKey === note }"
            @click="emit('select-key', note)"
          >
            {{ note }}
          </button>
        </div>
      </div>

      <div class="panel__section">
        <div class="panel__label">Type d'accord</div>
        <div class="panel__suffixes">
          <button
            v-for="suffix in suffixes"
            :key="suffix"
            class="panel__suffix"
            :class="{ 'panel__suffix--active': selectedSuffix === suffix }"
            @click="emit('select-suffix', suffix)"
          >
            {{ suffix }}
          </button>
        </div>
      </div>
    </template>

    <template v-else>
      <div class="panel__section">
        <div class="panel__label">Gamme</div>
        <div class="panel__keys">
          <button
            v-for="note in keys"
            :key="note"
            class="panel__key"
            :class="{ 'panel__key--active': selectedKey === note }"
            @click="emit('select-key', note)"
          >
            {{ note }}
          </button>
        </div>
      </div>

      <div class="panel__section">
        <div class="panel__label">Accords diatoniques</div>
        <div class="panel__diatonic">
          <button
            v-for="(chord, i) in diatonicChords"
            :key="i"
            class="panel__diatonic-chord"
            :class="{
              'panel__diatonic-chord--active': selectedDiatonicChordIndex === i,
              'panel__diatonic-chord--disabled': !chord.hasPositions,
            }"
            :disabled="!chord.hasPositions"
            @click="emit('select-diatonic-chord', chord)"
          >
            <span class="panel__diatonic-roman">{{ chord.roman }}</span>
            <span class="panel__diatonic-name">{{ chord.key }}{{ chord.suffix === 'major' ? '' : ' ' + chord.suffix }}</span>
          </button>
        </div>
      </div>
    </template>

    <div v-if="totalVoicings > 0" class="panel__voicing">
      <button
        class="panel__voicing-btn"
        :disabled="currentVoicingIndex <= 0"
        @click="emit('prev-voicing')"
      >
        ◀
      </button>
      <span class="panel__voicing-label">{{ chordName }} — {{ voicingLabel }}</span>
      <button
        class="panel__voicing-btn"
        :disabled="currentVoicingIndex >= totalVoicings - 1"
        @click="emit('next-voicing')"
      >
        ▶
      </button>
    </div>
  </div>
</template>

<style scoped>
.panel {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.panel__categories {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
}

.panel__tab {
  padding: 6px 14px;
  border: 1px solid #333;
  border-radius: 6px;
  background: #1e1e2a;
  color: #999;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.15s;
}

.panel__tab:hover {
  background: #2a2a3e;
  color: #ccc;
}

.panel__tab--active {
  background: #3b82f6;
  color: #fff;
  border-color: #3b82f6;
}

.panel__section {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.panel__label {
  font-size: 11px;
  color: #666;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.panel__keys {
  display: flex;
  gap: 3px;
  flex-wrap: wrap;
}

.panel__key {
  padding: 4px 8px;
  border: 1px solid #333;
  border-radius: 4px;
  background: transparent;
  color: #888;
  font-size: 11px;
  cursor: pointer;
  transition: all 0.15s;
  font-family: monospace;
}

.panel__key:hover {
  background: #2a2a3e;
  color: #ccc;
}

.panel__key--active {
  background: #3b82f6;
  color: #fff;
  border-color: #3b82f6;
}

.panel__suffixes {
  display: flex;
  gap: 3px;
  flex-wrap: wrap;
}

.panel__suffix {
  padding: 4px 10px;
  border: 1px solid #333;
  border-radius: 4px;
  background: transparent;
  color: #888;
  font-size: 11px;
  cursor: pointer;
  transition: all 0.15s;
  font-family: monospace;
}

.panel__suffix:hover {
  background: #2a2a3e;
  color: #ccc;
}

.panel__suffix--active {
  background: #6366f1;
  color: #fff;
  border-color: #6366f1;
}

.panel__diatonic {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
}

.panel__diatonic-chord {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  padding: 8px 12px;
  border: 1px solid #333;
  border-radius: 6px;
  background: #1e1e2a;
  color: #999;
  cursor: pointer;
  transition: all 0.15s;
  min-width: 56px;
}

.panel__diatonic-chord:hover {
  background: #2a2a3e;
  border-color: #555;
}

.panel__diatonic-chord--active {
  background: #6366f1;
  color: #fff;
  border-color: #6366f1;
}

.panel__diatonic-chord--disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

.panel__diatonic-roman {
  font-size: 13px;
  font-weight: 700;
}

.panel__diatonic-name {
  font-size: 9px;
  opacity: 0.85;
}

.panel__voicing {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 8px;
  border-radius: 6px;
  background: #1a1a28;
}

.panel__voicing-btn {
  padding: 4px 10px;
  border: 1px solid #444;
  border-radius: 4px;
  background: transparent;
  color: #aaa;
  cursor: pointer;
  font-size: 13px;
  transition: all 0.15s;
}

.panel__voicing-btn:hover:not(:disabled) {
  background: #2a2a3e;
  border-color: #666;
}

.panel__voicing-btn:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

.panel__voicing-label {
  font-size: 13px;
  color: #ccc;
  font-weight: 500;
}
</style>
